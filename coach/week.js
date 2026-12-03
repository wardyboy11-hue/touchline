/* r122 coach This week. Team shares stay on the match, which only the two coaches sync.
   Fair minutes: keeper is counted on his own. Outfield players share the other 10 places.
   Works from the phone store if the signal drops at the ground. */
(function (G) {
  'use strict';
  /* Coach state lives inside the app script, not on window. TLWeekCtx is set there. */
  function C() { return (G.TLWeekCtx && G.TLWeekCtx()) || {}; }
  function esc(s) { var c = C(); return c.esc ? c.esc(s) : String(s == null ? '' : s); }
  function td() { var c = C(); return c.isoToday ? c.isoToday() : ''; }
  function dow(iso) { var p = String(iso || '').split('-'); return new Date(+p[0], +p[1] - 1, +p[2]).getDay(); }
  function friOn(iso) { var d = dow(iso); return d === 5 || d === 6 || d === 0; }
  function games() {
    var S = C().S || { matches: {} };
    return Object.keys(S.matches || {}).map(function (k) { return S.matches[k]; }).filter(function (m) { return m && !m.deleted && m.status !== 'done'; });
  }
  function nextGame() {
    var t = td();
    return games().filter(function (m) { return m.date >= t && !isTrain(m); }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); })[0] || null;
  }
  function isTrain(m) { return m && (m.comp === 'Training' || m.kind === 'train' || /train/i.test(m.opp || '')); }
  function todayGame() { var m = nextGame(); return m && m.date === td() && !m.pp ? m : null; }
  function pitchLine(m) {
    if (G.wkPitchSentence) return G.wkPitchSentence(m);
    var s = m && m.surface;
    if (s === '3G' || s === 'astro') return 'Pitch: ' + s + '. Moulded boots or astro shoes.';
    if (s === 'grass') return 'Pitch: grass. Studs.';
    return '';
  }
  function gk(p) {
    if (!p) return false;
    var a = C().effPos ? C().effPos(p) : (p.pos || []);
    if (typeof a === 'string') a = a.split(/[,\s]+/);
    return a.indexOf('GK') > -1;
  }
  function fairText(m) {
    var half = Number(m && m.half) || ((C().S && C().S.settings && C().S.settings.half) || 35);
    var total = half * 2;
    var people = (C().plist ? C().plist() : []).filter(function (p) { return !m || m.avail[p.id] !== false; });
    var g = people.filter(gk).length;
    var out = Math.max(1, people.length - g);
    var each = Math.round(total * 10 / out);
    return total + ' minutes, ' + half + ' each way. ' + (g ? (g === 1 ? 'The keeper is counted on his own for the full ' + total + ' minutes. ' : g + ' keepers share the ' + total + ' minutes between them. ') : '') + out + ' outfield ' + (out === 1 ? 'player shares' : 'players share') + ' the other 10 places, about ' + each + ' minutes each.';
  }
  function agreed(m) { return m && m.pickShare && m.pickShare.status === 'agreed' && m.pickShare.lineup; }
  function draft(m) { return (m.pickDraft && m.pickDraft.lineup) || (m.pickShare && m.pickShare.lineup) || {}; }
  function setDraft(m, lineup) { m.pickDraft = m.pickDraft || {}; m.pickDraft.lineup = lineup; }
  function subsOf(m, lineup) {
    return (C().plist ? C().plist() : []).filter(function (p) {
      if (m.avail[p.id] === false) return false;
      var on = false;
      Object.keys(lineup || {}).forEach(function (k) { if (lineup[k] === p.id) on = true; });
      return !on;
    });
  }
  function pitchOf(m, lineup) {
    var fake = { formation: m.formation || '352', lineup: lineup || {} };
    return (C().pitchHTML ? C().pitchHTML(fake, 'plan', 0) : '').replace(/data-act="slot"/g, 'data-act="wkSlot"');
  }
  function noteBox(id, val, placeholder) {
    return '<textarea id="' + id + '" maxlength="300" style="min-height:72px" placeholder="' + esc(placeholder || '') + '">' + esc(val || '') + '</textarea>';
  }
  function teamCard(m) {
    if (!m) return '<div class="card" id="wk-team"><h3 style="margin-top:0">Team</h3><p class="muted">No game in the diary yet. Add one in Match.</p></div>';
    var line = draft(m);
    var filled = Object.keys(line).length;
    var h = '<div class="card" id="wk-team"><h3 style="margin-top:0">Team for ' + esc(C().niceDate(m.date)) + '</h3>';
    h += '<p class="small">' + (m.ha === 'A' ? 'At ' : 'v ') + esc(m.opp || 'opponent') + (m.ko ? ' · kick off ' + esc(m.ko) : '') + '</p>';
    h += '<p class="small" id="wk-fair">' + esc(fairText(m)) + '</p>';
    h += '<p class="small"><b>Kit:</b> ' + esc(C().kitText(m)) + (pitchLine(m) ? '<br>' + esc(pitchLine(m)) : '') + '</p>';
    if (m.bring) h += '<p class="small">Also bring: ' + esc(m.bring) + '</p>';
    h += '<p class="small muted">Pick 11, then the subs. Tap a position, then a player. Share it with the other coach before it is used on the day.</p>';
    h += pitchOf(m, line);
    h += '<p class="small" style="margin-top:8px"><b>' + filled + ' of 11</b></p>';
    var bench = subsOf(m, line);
    h += '<h4 style="margin:10px 0 4px">Subs (' + bench.length + ')</h4><div class="chips">';
    h += (C().plist?C().plist():[]).filter(function (p) { return m.avail[p.id] !== false; }).map(function (p) {
      var on = false; Object.keys(line).forEach(function (k) { if (line[k] === p.id) on = true; });
      return '<button type="button" class="chip' + (on ? ' on' : '') + '" data-act="wkPut" data-id="' + esc(p.id) + '" data-mid="' + esc(m.id) + '">' + esc(p.num || '') + ' ' + esc(C().shortName(p)) + '</button>';
    }).join('') + '</div>';
    var sh = m.pickShare;
    if (sh && sh.status) {
      h += '<div class="card" id="wk-share" style="margin-top:10px"><p><b>' + esc(sh.by || 'Coach') + '</b> shared a team' + (sh.at ? ' · ' + esc(new Date(sh.at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) : '') + (sh.status === 'agreed' ? ' · <span class="tag good">Agreed</span>' : ' · waiting') + '</p>';
      if (sh.note) h += '<p class="small">' + esc(sh.note) + '</p>';
      if (sh.alt) {
        h += '<p><b>' + esc(sh.alt.by || 'The other coach') + ' suggests a different team.</b></p>';
        if (sh.alt.note) h += '<p class="small">' + esc(sh.alt.note) + '</p>';
        h += '<div class="row wrap2"><button type="button" class="btn grow" data-act="wkUseAlt" data-id="' + esc(m.id) + '">Look at that team</button><button type="button" class="btn pri grow" data-act="wkAgree" data-id="' + esc(m.id) + '" data-which="alt">Agree their team</button></div>';
      }
      h += '</div>';
    }
    h += '<label class="small" for="wk-note">Comment for the other coach</label>' + noteBox('wk-note', (m.pickDraft && m.pickDraft.note) || '', 'For example: swapped the right side so we have more height.');
    h += '<div class="row wrap2" style="margin-top:8px"><button type="button" class="btn pri grow" data-act="wkShare" data-id="' + esc(m.id) + '">Share with Tim and Deano</button>';
    if (sh && sh.status === 'shared') h += '<button type="button" class="btn grow" data-act="wkSuggest" data-id="' + esc(m.id) + '">Suggest a different team</button>';
    h += '<button type="button" class="btn pri grow" data-act="wkAgree" data-id="' + esc(m.id) + '" data-which="mine">Agree this team</button></div>';
    h += '<p class="small muted">Agreed teams are the ones used on the day. Until then, this is only between you two.</p></div>';
    return h;
  }
  function liftsNeed() {
    var rows = (C().view.hub && C().view.hub.lifts) || [];
    return rows.filter(function (r) { return r && (r.type === 'need' || r.type === 'wanted') && r.status !== 'cleared' && r.status !== 'closed'; });
  }
  function matchDay(m) {
    var needs = liftsNeed();
    var h = '<div class="card" id="wk-cmatch" style="border-color:#FFB81C"><span class="tag" style="background:#FFB81C;color:#1b1200">Match day</span>';
    h += '<h2 style="margin:8px 0 4px">' + (m.ha === 'A' ? 'At ' : 'v ') + esc(m.opp || 'opponent') + '</h2>';
    h += '<p class="small">' + esc(C().niceDate(m.date)) + (m.ko ? ' · kick off ' + esc(m.ko) : '') + (m.venue ? ' · ' + esc(m.venue) : '') + '</p>';
    h += '<p class="small"><b>Kit:</b> ' + esc(C().kitText(m)) + (pitchLine(m) ? '<br>' + esc(pitchLine(m)) : '') + (m.bring ? '<br>Also bring: ' + esc(m.bring) : '') + '</p>';
    h += '<div id="wk-lifts" style="margin-top:8px"><h3 style="margin:0 0 6px">Still need a lift</h3>';
    if (!needs.length) h += '<p class="small muted">Nobody has asked for a lift.</p>';
    else h += needs.map(function (r) { return '<p style="margin:4px 0"><b>' + esc(r.who || 'A family') + '</b>' + (r.area ? ' · ' + esc(r.area) : '') + '</p>'; }).join('');
    h += '</div>';
    var use = agreed(m) ? m.pickShare.lineup : m.lineup;
    var ready = agreed(m) || m.teamAgreed;
    h += '<div class="row wrap2" style="margin-top:8px"><button type="button" class="btn grow" data-act="tab" data-v="mday">FA squad PDF</button><button type="button" class="btn pri grow" data-act="openMatch" data-id="' + esc(m.id) + '">Open match squad</button></div>';
    if (!ready && m.pickShare && m.pickShare.status !== 'agreed') h += '<p class="small">This team is not agreed yet. You can still open the match.</p>';
    h += '<h3 style="margin:12px 0 6px">Team</h3>' + pitchOf(m, use || {});
    var bench = subsOf(m, use || {});
    h += '<h4>Subs</h4><p class="small">' + (bench.length ? bench.map(function (p) { return esc((p.num ? p.num + ' ' : '') + C().shortName(p)); }).join(', ') : 'None yet') + '</p>';
    h += '<p class="small muted">' + esc(fairText(m)) + ' During the game, a reminder shows at the planned times. Tap Yes to take it, or tap a player to change it. It keeps working if your signal drops.</p>';
    h += '</div>';
    return h;
  }
  G.wkCoachHome = function (day, nm) {
    day = day || td();
    nm = nm || nextGame();
    var live = todayGame() || (nm && nm.date === day && !nm.pp ? nm : null);
    if (live) return matchDay(live);
    var h = '<div class="card" id="wk-ctop"><span class="tag" style="background:#FFB81C;color:#1b1200">This week</span>';
    h += '<h2 style="margin:8px 0">This week</h2>';
    h += '<div class="row wrap2"><button type="button" class="btn pri grow" data-act="attAskTrain">Ask who is coming to training</button><button type="button" class="btn pri grow" data-act="attAskMatch" data-id="' + (nm ? esc(nm.id) : '') + '">Ask who is playing</button></div>';
    h += '<p class="small muted">Both go to every parent and player with alerts on. They also get a Yes or No on their This week page.</p></div>';
    h += '<div class="card" id="wk-attcards"><h3 style="margin-top:0">Attendance</h3><p class="small muted">Opens the list: who replied, yes or no, any reason, and if they need a lift.</p>';
    h += '<button type="button" class="btn block" data-act="tab" data-v="wkatt">Open attendance</button></div>';
    if (nm) {
      h += '<div class="card" id="wk-ginfo"><h3 style="margin-top:0">Game</h3><p><b>' + (nm.ha === 'A' ? 'At ' : 'v ') + esc(nm.opp || 'opponent') + '</b><br>' + esc(C().niceDate(nm.date)) + (nm.ko ? ' · kick off ' + esc(nm.ko) : '') + '</p>';
      h += '<p class="small"><b>Kit:</b> ' + esc(C().kitText(nm)) + (pitchLine(nm) ? '<br>' + esc(pitchLine(nm)) : '') + '</p></div>';
    }
    if (friOn(day) || (nm && friOn(nm.date) && dow(day) >= 5)) h += teamCard(nm);
    else if (nm && friOn(td()) === false && dow(day) !== 5) {
      /* Team picker from Friday. Show a short line on other days so it is easy to find. */
      if (dow(day) < 5 && dow(day) !== 0) h += '<div class="card"><p class="small muted">The team picker opens here from Friday. You can still build the side in Match before then.</p><button type="button" class="btn block" data-act="wkShowTeam">Open the team picker now</button></div>';
    }
    if (C().view && C().view.wkTeam) h += teamCard(nm);
    return h;
  };
  G.wkAttPage = function () {
    if (C().loadAnswers && (!C().view.answers || !C().view._wkAns)) { C().view._wkAns = 1; C().loadAnswers(true); }
    if (C().loadHub && !(C().view.hub && C().view.hub.lifts)) C().loadHub();
    var t = td(), posts = (C().S.settings.posts || []).filter(function (p) { return p && p.status === 'published' && p.date >= t; }).sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    var h = '<div class="row" style="margin:6px 0"><button type="button" class="btn sm" data-act="tab" data-v="today">Back</button><h2 class="grow" style="margin:0">Attendance</h2></div>';
    h += '<p class="small muted">Coaches only. Reasons and lift requests are not shown to other families.</p>';
    if (!posts.length) h += '<div class="card"><p>Nothing has been sent for a coming session or game. Use the buttons on This week.</p></div>';
    var lifts = (C().view.hub && C().view.hub.lifts) || [];
    posts.forEach(function (p) {
      h += '<div class="card" id="wk-att-' + esc(p.id) + '"><h3 style="margin-top:0">' + esc(p.title || (p.type === 'match' ? 'Game' : 'Training')) + '</h3>';
      h += '<p class="small">' + esc(C().niceDate(p.date)) + (p.time ? ' · ' + esc(p.time) : '') + '</p>';
      h += '<div class="list">';
      (C().plist?C().plist():[]).forEach(function (pl) {
        var row = C().ansRow ? C().ansRow(p.id, pl.id) : null;
        var ans = row ? row.answer : '';
        var why = row && row.reason ? row.reason : '';
        var lift = lifts.filter(function (l) { return l.pid === pl.id && (l.ref === p.id || l.refDate === p.date) && l.type === 'need' && l.status !== 'cleared'; })[0];
        var lab = ans === 'Y' ? 'Yes' : ans === 'N' ? 'No' : ans === 'M' ? 'Maybe' : 'Not yet';
        h += '<div class="it" style="cursor:default"><div class="grow"><b>' + esc((pl.num ? pl.num + ' ' : '') + C().shortName(pl)) + '</b><div class="small">' + lab + (why ? ' · ' + esc(why) : '') + (lift ? ' · <b>Needs a lift</b>' + (lift.area ? ' (' + esc(lift.area) + ')' : '') : '') + '</div></div></div>';
      });
      h += '</div></div>';
    });
    return h;
  };
  function boot() {
    if (!C().ACT || boot.done) return;
    boot.done = 1;
    Object.assign(C().ACT, {
      wkShowTeam: function () { C().view.wkTeam = 1; C().render(true); },
      wkSlot: function (d) { C().view.wkSlot = d.k; C().render(true); },
      wkPut: function (d) {
        var m = C().S.matches[d.mid]; if (!m) return;
        var line = Object.assign({}, draft(m));
        var was = '';
        Object.keys(line).forEach(function (k) { if (line[k] === d.id) { was = k; delete line[k]; } });
        var slot = C().view.wkSlot;
        if (slot) { line[slot] = d.id; C().view.wkSlot = ''; }
        else if (!was) {
          var slots = C().slotsOf({ formation: m.formation || '352' });
          for (var i = 0; i < slots.length; i++) if (!line[slots[i].k]) { line[slots[i].k] = d.id; break; }
        }
        setDraft(m, line);
        C().saveM(m); C().render(true);
      },
      wkShare: function (d) {
        var m = C().S.matches[d.id]; if (!m) return;
        var note = (document.getElementById('wk-note') || {}).value || '';
        m.pickShare = { by: (C().who && C().who()) || 'Coach', at: Date.now(), note: String(note).slice(0, 300), lineup: Object.assign({}, draft(m)), subs: subsOf(m, draft(m)).map(function (p) { return p.id; }), status: 'shared' };
        m.pickDraft = { lineup: m.pickShare.lineup, note: m.pickShare.note };
        C().saveM(m); C().sync(true); C().toast('Shared with Tim and Deano'); C().render(true);
      },
      wkSuggest: function (d) {
        var m = C().S.matches[d.id]; if (!m || !m.pickShare) return;
        var note = (document.getElementById('wk-note') || {}).value || '';
        m.pickShare.alt = { by: (C().who && C().who()) || 'Coach', at: Date.now(), note: String(note).slice(0, 300), lineup: Object.assign({}, draft(m)), subs: subsOf(m, draft(m)).map(function (p) { return p.id; }) };
        m.pickShare.status = 'shared';
        C().saveM(m); C().sync(true); C().toast('Suggestion sent'); C().render(true);
      },
      wkUseAlt: function (d) {
        var m = C().S.matches[d.id]; if (!m || !m.pickShare || !m.pickShare.alt) return;
        setDraft(m, Object.assign({}, m.pickShare.alt.lineup || {}));
        C().saveM(m); C().render(true);
      },
      wkAgree: function (d) {
        var m = C().S.matches[d.id]; if (!m) return;
        var which = d.which === 'alt' && m.pickShare && m.pickShare.alt ? m.pickShare.alt.lineup : draft(m);
        m.lineup = Object.assign({}, which || {});
        m.teamAgreed = 1;
        m.pickShare = m.pickShare || { by: (C().who && C().who()) || 'Coach', at: Date.now(), note: '' };
        m.pickShare.status = 'agreed';
        m.pickShare.lineup = Object.assign({}, m.lineup);
        m.pickShare.agreedAt = Date.now();
        m.pickShare.agreedBy = (C().who && C().who()) || 'Coach';
        C().saveM(m); C().sync(true); C().toast('Team agreed. This is the side for the day.'); C().render(true);
      }
    });
    if (C().render) C().render(true);
  }
  if (document.readyState === 'complete') boot();
  else G.addEventListener('load', boot);
  setTimeout(boot, 0);
})(window);
