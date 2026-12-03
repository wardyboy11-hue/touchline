/* r122: syntax, duplicate names, and a stubbed run of the new Apps Script actions.
   Apps Script services are faked in memory. No network and no live sheet. */
const fs = require('fs'), path = require('path'), vm = require('vm'), {execFileSync} = require('child_process');
const dir = path.resolve(__dirname, '../../backend/apps-script-live');
const files = ['Code.gs','concussion.gs','consent.gs','goals.gs','helpdesk.gs','library.gs','mydata.gs','plans.gs','r114_phase2.gs'].map(f => path.join(dir, f));
const src = files.map(f => fs.readFileSync(f, 'utf8')).join('\n;\n');
const tmp = path.join('/tmp', 'tl-live-apps-script.js');
fs.writeFileSync(tmp, src);
execFileSync(process.execPath, ['--check', tmp], {stdio: 'inherit'});
console.log('PASS syntax');

const names = {};
const dups = [];
files.forEach(f => {
  const text = fs.readFileSync(f, 'utf8');
  const re = /^function\s+([A-Za-z0-9_]+)/gm;
  let m;
  while ((m = re.exec(text))) {
    if (names[m[1]]) dups.push(m[1] + ' in ' + path.basename(f) + ' and ' + names[m[1]]);
    else names[m[1]] = path.basename(f);
  }
});
if (dups.length) { console.log('FAIL duplicate functions\n' + dups.join('\n')); process.exit(1); }
console.log('PASS no duplicate top level functions (' + Object.keys(names).length + ')');

class Range {
  constructor(sheet, r, c, nr, nc) { this.sheet = sheet; this.r = r; this.c = c; this.nr = nr; this.nc = nc; }
  getValue() { return this.sheet.cell(this.r, this.c); }
  setValue(v) { this.sheet.cell(this.r, this.c, v); return this; }
  setFontWeight() { return this; }
  setNumberFormat() { return this; }
  getValues() {
    const out = [];
    for (let i = 0; i < this.nr; i++) {
      const row = [];
      for (let j = 0; j < this.nc; j++) row.push(this.sheet.cell(this.r + i, this.c + j));
      out.push(row);
    }
    return out;
  }
  setValues(vals) {
    vals.forEach((row, i) => row.forEach((v, j) => this.sheet.cell(this.r + i, this.c + j, v)));
    return this;
  }
}
class Sheet {
  constructor(name) { this.name = name; this.rows = []; this.maxCol = 26; }
  cell(r, c, v) {
    if (v === undefined) return (this.rows[r - 1] && this.rows[r - 1][c - 1] != null) ? this.rows[r - 1][c - 1] : '';
    while (this.rows.length < r) this.rows.push([]);
    while (this.rows[r - 1].length < c) this.rows[r - 1].push('');
    this.rows[r - 1][c - 1] = v;
  }
  getLastRow() {
    for (let i = this.rows.length; i >= 1; i--) if ((this.rows[i - 1] || []).some(x => x !== '' && x != null)) return i;
    return 0;
  }
  getMaxColumns() { return this.maxCol; }
  getLastColumn() { return this.maxCol; }
  insertColumnsAfter(after, n) { this.maxCol += n; }
  setFrozenRows() {}
  getRange(r, c, nr, nc) { return new Range(this, r, c, nr == null ? 1 : nr, nc == null ? 1 : nc); }
  appendRow(vals) { const r = this.getLastRow() + 1; vals.forEach((v, i) => this.cell(r, i + 1, v)); }
  deleteRow(r) { this.rows.splice(r - 1, 1); }
}
const sheets = {};
const cache = {};
let uuidN = 0;
const alerts = [];
const sandbox = {
  console, ContentService: { createTextOutput: t => ({ setMimeType() { return t; } }), MimeType: { JSON: 'json', ICAL: 'ical' } },
  CacheService: { getScriptCache() { return { get: k => (k in cache ? cache[k] : null), put: (k, v) => { cache[k] = String(v); }, remove: k => { delete cache[k]; } }; } },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: k => ({ SSID: 'sheet' }[k] || ''), setProperty() {} }) },
  Utilities: { getUuid: () => 'uuid' + (++uuidN), formatDate: () => '2026-12-03', parseDate: s => new Date(s) },
  SpreadsheetApp: { openById: () => ({ getSheetByName: n => sheets[n] || null, insertSheet: n => (sheets[n] = new Sheet(n)) }) },
  UrlFetchApp: { fetch: () => { throw new Error('no network in the stub'); } },
  Logger: { log() {} },
  ScriptApp: { getProjectTriggers: () => [], newTrigger: () => ({ timeBased: () => ({ everyHours: () => ({ create() {} }) }) }) }
};
vm.createContext(sandbox);
vm.runInContext(src, sandbox, { filename: 'live.gs' });

function ok(name, cond, extra) {
  if (!cond) { console.log('FAIL ' + name, extra === undefined ? '' : extra); process.exitCode = 1; }
  else console.log('PASS ' + name);
}

const pub = sandbox.pubMatch_({ id: 'm1', ha: 'A', kit: 'A', kitColours: 'white shirts', surface: 'grass', bring: 'shin pads', opp: 'Westhoughton', date: '2026-12-05', ko: '10:30', events: [], status: 'plan' }, {});
ok('fixture keeps kit and adds pitch and bring', pub.kit === 'A' && pub.kitColours === 'white shirts' && pub.surface === 'grass' && pub.bring === 'shin pads' && pub.opp === 'Westhoughton');
ok('bad pitch is left blank', sandbox.pubMatch_({ ha: 'H', surface: 'mud', events: [] }, {}).surface === '');
ok('live kit fallback still used when kit is empty', sandbox.pubMatch_({ ha: 'A', events: [] }, {}).kit === 'A');

const note = sandbox.weekNoteAdd_('p7', 'parent', { name: 'Jo Kid', num: '7' }, { kind: 'question', text: 'Where do we park?', ref: 'mp1' });
ok('week note saved', note.ok === true && note.id);
const own = sandbox.weekNotesFor_('p7');
const other = sandbox.weekNotesFor_('p9');
ok('family sees only its own note', own.length === 1 && own[0].text === 'Where do we park?' && other.length === 0);
const all = sandbox.weekNotesAll_();
ok('both coaches list includes the note and not the other family text only', all.length === 1 && all[0].who.indexOf('Parent of Jo') === 0 && all[0].pid === 'p7');
sandbox.weekNoteAdd_('p9', 'player', { name: 'Sam', num: '9' }, { text: 'Running late', kind: 'message' });
ok('second family is separate', sandbox.weekNotesFor_('p7').length === 1 && sandbox.weekNotesFor_('p9').length === 1 && sandbox.weekNotesAll_().length === 2);
let threw = false;
try { sandbox.weekNoteAdd_('p7', 'parent', { name: 'Jo Kid', num: '7' }, { text: 'x' }); } catch (e) { threw = /few words/.test(e.message); }
ok('short note is refused', threw);

/* Seed a family code, a player and a published post, then run f.answer and f.home through fam_. */
const docs = sandbox.sheet_();
docs.appendRow(['player', 'p7', 1, 1, JSON.stringify({ name: 'Jo Kid', num: '7', active: true })]);
docs.appendRow(['settings', 'main', 1, 1, JSON.stringify({ posts: [{ id: 't1', status: 'published', date: '2026-12-02', type: 'training', title: 'Training' }] })]);
sandbox.tab_('Families', ['code', 'playerId', 'createdAt', 'role']).appendRow(['ABCDEF', 'p7', '1', 'parent']);
const ans = sandbox.fam_({ code: 'ABCDEF', action: 'f.answer', postId: 't1', answer: 'N', reason: 'Family party', note: 'Back next week' });
ok('answer still saves', ans.ok === true);
const rows = sandbox.answers_();
ok('reason, note and empty lift are stored', rows.length === 1 && rows[0].reason === 'Family party' && rows[0].note === 'Back next week' && rows[0].answer === 'N' && rows[0].lift === '');
let home;
try { home = sandbox.fam_({ code: 'ABCDEF', action: 'f.home' }); }
catch (e) { console.log('HOME THREW', e && e.stack || e); home = {}; }
ok('home still returns the live fields plus notes', home.role === 'parent' && home.rsn.t1 === 'Family party' && home.notes.length === 1 && home.notes[0].text === 'Where do we park?' && ['att','evAtt','evMine','squadNums','feed','x','head','mine','posts'].every(k => home[k] != null));
ok('attendance log still written', sandbox.tab_('Attendance', ['date']).getLastRow() >= 2);

const need = ['f.weeknote', 'f.weeknotes', 'f.answer', 'f.home', 'f.lift', 'f.voice.add', 'week.list', 'answers', 'lift.list', 'sync'];
const blob = src;
need.forEach(a => ok('action present ' + a, blob.indexOf("'" + a + "'") > -1 || blob.indexOf('"' + a + '"') > -1));

if (process.exitCode) process.exit(process.exitCode);
console.log('ALL PASSED');
