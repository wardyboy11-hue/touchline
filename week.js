/* r122: This week on the parent and player home.
   Questions and reasons go to both coaches together. A player message is also visible
   to that player's parent. It is never a private chat with one adult.
   Nothing here reads out a player's name. */
(function (G) {
  'use strict';
  function esc(s) { return G.esc ? G.esc(s) : String(s == null ? '' : s); }
  function role() { return (G.D && G.D.role) === 'player' ? 'player' : 'parent'; }
  function td() { try { return G.today ? G.today() : ''; } catch (e) { return ''; } }
  function X() { try { return G.X ? G.X() : { fixtures: [], news: [], lifts: [] }; } catch (e) { return { fixtures: [], news: [], lifts: [] }; } }
  function nextFx() {
    var t = td(), list = (X().fixtures || []).filter(function (m) { return m && !m.done && !m.pp && String(m.date) >= t; });
    list.sort(function (a, b) { return String(a.date + (a.ko || '')).localeCompare(String(b.date + (b.ko || ''))); });
    return list[0] || null;
  }
  function todayFx() { var m = nextFx(); return m && m.date === td() ? m : null; }
  function surfaceOf(m) {
    if (!m) return '';
    var s = String(m.surface || '');
    if (s === '3G' || s === 'grass' || s === 'astro') return s;
    var tp = m.vi && m.vi.tp ? String(m.vi.tp) : '';
    if (/3\s?g|4\s?g/i.test(tp)) return '3G';
    if (/astro/i.test(tp)) return 'astro';
    if (/grass/i.test(tp)) return 'grass';
    return '';
  }
  function boots(s) {
    if (s === '3G' || s === 'astro') return 'Bring moulded boots or astro shoes.';
    if (s === 'grass') return 'Bring studs.';
    return '';
  }
  function pitchSentence(m) {
    if (!m) return '';
    var s = surfaceOf(m), bits = [];
    if (s === '3G') bits.push('Pitch: 3G. ' + boots(s));
    else if (s === 'grass') bits.push('Pitch: grass. ' + boots(s));
    else if (s === 'astro') bits.push('Pitch: astro. ' + boots(s));
    var b = String(m.bring || '').trim();
    if (b) bits.push('Also bring: ' + b);
    return bits.join(' ');
  }
  G.wkPitchSentence = pitchSentence;
  G.wkSurface = surfaceOf;
  function meet(m) { try { return G.meetBy ? G.meetBy(m && m.ko) : ''; } catch (e) { return ''; } }
  function minsOf(hhmm) { var m = String(hhmm || '').match(/(\d{1,2}):(\d{2})/); if (!m) return null; return (+m[1]) * 60 + (+m[2]); }
  function hhmm(mins) { mins = ((mins % 1440) + 1440) % 1440; return String(Math.floor(mins / 60)).padStart(2, '0') + ':' + String(mins % 60).padStart(2, '0'); }
  function koMs(m) {
    if (!m || !m.date) return 0;
    var t = minsOf(m.ko); if (t == null) return 0;
    var p = String(m.date).split('-');
    return new Date(+p[0], +p[1] - 1, +p[2], Math.floor(t / 60), t % 60, 0).getTime();
  }
  function clockText(m) {
    var ko = koMs(m); if (!ko) return 'Kick off time is not set yet.';
    var left = ko - Date.now();
    if (left <= 0) return 'Kick off was at ' + (m.ko || '') + '.';
    var s = Math.floor(left / 1000), h = Math.floor(s / 3600), mi = Math.floor((s % 3600) / 60), sec = s % 60;
    var bit = (h ? h + 'h ' : '') + mi + 'm ' + String(sec).padStart(2, '0') + 's';
    return bit + ' to kick off';
  }
  function leaveText(m) {
    var mt = meet(m), base = minsOf(mt || m.ko);
    if (base == null) return 'Leave in good time. Traffic can be slow near kick off.';
    var go = mt ? base - 20 : base - 50;
    return 'Leave by ' + hhmm(go) + ' so you are there for ' + (mt || m.ko) + '. Allow extra time if the traffic is slow.';
  }
  function mapsUrl(m, apple) {
    var q = (m && (m.addr || m.venue)) || '';
    if (!q) return '';
    if (apple) return 'https://maps.apple.com/?daddr=' + encodeURIComponent(q);
    return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q);
  }
  function ls(k, v) {
    try { if (v === undefined) return localStorage.getItem(k) || ''; localStorage.setItem(k, v); } catch (e) {}
    return '';
  }
  function notes() { try { return JSON.parse(ls('fam.wk.notes') || '[]') || []; } catch (e) { return []; } }
  function notesSet(a) { ls('fam.wk.notes', JSON.stringify(a.slice(-30))); }
  function lifts() { try { return JSON.parse(ls('fam.wk.lift') || '{}') || {}; } catch (e) { return {}; } }
  function liftSet(id, v) { var o = lifts(); if (v) o[id] = v; else delete o[id]; ls('fam.wk.lift', JSON.stringify(o)); }
  var JOB = {
    GK: 'Keeper in our 352. You start the attacks. Play the first pass forward or wide, and talk to the back three.',
    RCB: 'Right centre back in the back three. Make the pitch big when we have the ball. Defend the right channel when we do not.',
    CB: 'Middle centre back. Keep the back three together. Cover the side that steps out.',
    LCB: 'Left centre back in the back three. Make the pitch big when we have the ball. Defend the left channel when we do not.',
    RWB: 'Right wing back. Give us the width. Get back as soon as we lose it.',
    LWB: 'Left wing back. Give us the width. Get back as soon as we lose it.',
    CDM: 'The number 6, in front of the back three. Keep the ball, then switch the play.',
    RCM: 'Right side of the two number 8s. Join the attack, then get back in front of the ball.',
    LCM: 'Left side of the two number 8s. Join the attack, then get back in front of the ball.',
    RST: 'Right striker. Stay high, link with the right wing back, and press when we lose it.',
    LST: 'Left striker. Stay high, link with the left wing back, and press when we lose it.'
  };
  function posKey(v) {
    v = String(v || '').toUpperCase().replace(/[^A-Z]/g, '');
    var map = { GK: 'GK', RB: 'RCB', CB: 'CB', LB: 'LCB', RWB: 'RWB', LWB: 'LWB', CDM: 'CDM', CM: 'RCM', CAM: 'LCM', RM: 'RWB', LM: 'LWB', RW: 'RST', LW: 'LST', ST: 'RST', RCB: 'RCB', LCB: 'LCB', RCM: 'RCM', LCM: 'LCM', RST: 'RST', LST: 'LST' };
    return map[v] || '';
  }
  function myJob() {
    try { if (G.RCD && G.RCD.pos) { var k = posKey(G.RCD.pos); if (JOB[k]) return { k: k, t: JOB[k], from: 'card' }; } } catch (e) {}
    try { if (G.SELF && G.SELF.pos && G.SELF.pos.length) { var k2 = posKey(G.SELF.pos[0]); if (JOB[k2]) return { k: k2, t: JOB[k2], from: 'you' }; } } catch (e2) {}
    return null;
  }
  function worry(t) { try { return G.VWORRY && G.VWORRY.test(t || ''); } catch (e) { return false; } }
  function pushNote(kind, text, ref) {
    var row = { kind: kind, text: text, ref: ref || '', at: Date.now(), status: 'sending' };
    var all = notes(); all.push(row); notesSet(all);
    return row;
  }
  function mark(row, status) {
    var all = notes();
    all.forEach(function (x) { if (x.at === row.at && x.text === row.text) x.status = status; });
    notesSet(all);
  }
  /* Both coaches get this. The player and that player's parent can see their own notes.
     Fallback if the new action is not on the script yet: the existing coaches' inbox, still to both coaches. */
  function notify(kind, text, ref) {
    text = String(text || '').trim().slice(0, 200);
    if (text.length < 2) return Promise.resolve();
    if (worry(text)) {
      G.WK = G.WK || {}; G.WK.worry = text; G.WK.kind = kind; G.WK.ref = ref;
      if (G.r) G.r();
      return Promise.resolve();
    }
    return send(kind, text, ref);
  }
  function send(kind, text, ref) {
    var row = pushNote(kind, text, ref);
    var pl = role() === 'player';
    function voice() {
      var p = pl ? { kind: 'q', text: text, named: true } : { kind: 'pq', text: text };
      return G.call('f.voice.add', p);
    }
    return G.call('f.weeknote', { kind: kind, text: text, ref: ref || '' }).then(function () { mark(row, 'sent'); }).catch(function (e) {
      var msg = String(e && e.message || e);
      if (!/unknown action/i.test(msg)) { mark(row, 'saved'); return; }
      return voice().then(function () { mark(row, 'sent'); }).catch(function () { mark(row, 'saved'); });
    }).then(function () { if (G.r) G.r(); });
  }
  G.wkWorrySend = function () {
    var t = G.WK && G.WK.worry; if (!t) return;
    var k = G.WK.kind, ref = G.WK.ref; G.WK.worry = '';
    send(k, t, ref);
  };
  G.wkWorryStop = function () { if (G.WK) G.WK.worry = ''; if (G.r) G.r(); };
  G.wkAttExtra = function (use, mine, mt, fx) {
    if (!use) return '';
    var h = '', pl = role() === 'player';
    if (mt && fx) {
      var kit = G.famKit ? String(G.famKit(fx)) : '';
      var pit = pitchSentence(fx);
      if (pit && kit.indexOf('Pitch:') < 0) h += '<p class="small" id="wk-pitch">' + esc(pit) + '</p>';
      else if (!pit && use && use.bring && kit.indexOf(String(use.bring)) < 0) h += '<p class="small" id="wk-pitch">' + esc(use.bring) + '</p>';
    }
    if (!mt && mine === 'Y' && !pl) {
      var lv = (G.D && G.D.lift && G.D.lift[use.id]) || lifts()[use.id] || '';
      h += '<div id="wk-lift" style="margin-top:10px"><p style="margin:0 0 6px;font-weight:800">Need a lift?</p><div class="ybig"><button type="button" class="btn' + (lv === 'Y' ? ' on-y' : '') + '" style="min-height:52px" onclick="wkLift(\'' + esc(use.id) + '\',\'Y\')">Yes</button><button type="button" class="btn' + (lv === 'N' ? ' on-n' : '') + '" style="min-height:52px" onclick="wkLift(\'' + esc(use.id) + '\',\'N\')">No</button></div><p class="small muted">Yes tells Tim and Deano. Other families only see a lift request, not your address.</p></div>';
    }
    if (mt) {
      h += '<div id="wk-ask" style="margin-top:10px"><label class="small" for="wkq_' + esc(use.id) + '">Add more, or ask a question. Optional.</label><textarea id="wkq_' + esc(use.id) + '" maxlength="200" placeholder="For example: we will be 10 minutes late, or where do we park?"></textarea><button type="button" class="btn block" style="margin-top:6px" onclick="wkAsk(\'' + esc(use.id) + '\')">Send to the coaches</button><p class="small muted">Tim and Deano both see it. It is not a private message to one coach.</p></div>';
    }
    return h;
  };
  G.wkFxMeta = function (fx) {
    if (!fx) return '';
    var mt = meet(fx);
    var h = '<p class="small" style="margin:4px 0">';
    if (fx.ko) h += 'Kick off <b>' + esc(fx.ko) + '</b>';
    if (mt) h += (fx.ko ? ' · ' : '') + 'Meet ' + esc(mt);
    if (fx.venue) h += '<br>Where: ' + esc(fx.venue);
    h += '<br>' + esc(G.famKit ? G.famKit(fx) : '');
    var pit = pitchSentence(fx);
    if (pit && (!G.famKit || String(G.famKit(fx)).indexOf('Pitch:') < 0)) h += '<br>' + esc(pit);
    return h + '</p>';
  };
  G.wkLift = function (id, yn) {
    liftSet(id, yn);
    if (G.D) { G.D.lift = G.D.lift || {}; G.D.lift[id] = yn; }
    var post = ((G.D && G.D.posts) || []).filter(function (p) { return p.id === id; })[0] || {};
    if (yn === 'N') {
      if (G.call) G.call('f.lift', { ref: id, refTitle: post.title || 'Training', refDate: post.date || td(), type: 'clear' }).catch(function () {});
      if (G.r) G.r();
      return;
    }
    if (G.call) G.call('f.lift', { ref: id, refTitle: post.title || 'Training', refDate: post.date || td(), type: 'need' }).catch(function () {});
    if (G.r) G.r();
  };
  G.wkAsk = function (id) {
    var el = document.getElementById('wkq_' + id);
    var v = el ? el.value.trim() : '';
    if (v.length < 2) return;
    notify('question', v, id).then(function () { if (el) el.value = ''; });
  };
  G.wkMsgSend = function () {
    var el = document.getElementById('wk-msg');
    var v = el ? el.value.trim() : '';
    if (v.length < 2) return;
    notify('message', v, (todayFx() || nextFx() || {}).id || '').then(function () { if (el) el.value = ''; });
  };
  function alertItems() {
    var out = [], x = X(), D = G.D || {};
    (x.news || []).forEach(function (n) { var t = n.t || n.title || ''; if (t) out.push(t); });
    (D.feed || []).forEach(function (f) { if (f && f.t) out.push(f.t + (f.note ? '. ' + f.note : '')); });
    if (x.welcome) out.push(x.welcome);
    (D.notes || []).forEach(function (n) { if (n && n.text) out.push('Sent to the coaches: ' + n.text); });
    notes().slice(-5).forEach(function (n) {
      if (!n.text) return;
      var line = (n.status === 'saved' ? 'Saved on this phone: ' : 'Sent to the coaches: ') + n.text;
      if (out.indexOf(line) < 0 && out.indexOf('Sent to the coaches: ' + n.text) < 0) out.push(line);
    });
    return out.slice(0, 8);
  }
  G.wkAlerts = function () {
    var items = alertItems();
    var off = '';
    try { if (G.notifCard && !G.notifOn()) off = G.notifCard(); } catch (e) {}
    var h = '<div class="card" id="wk-alerts"><h2 style="margin-top:0">Alerts</h2>';
    if (!items.length) h += '<p class="small muted">No alerts right now. When the coaches send one, it shows here and on your phone if alerts are on.</p>';
    else h += items.map(function (t) { return '<p style="margin:8px 0">• ' + esc(t) + '</p>'; }).join('');
    h += '</div>';
    return h + off;
  };
  function speakText() {
    var m = todayFx() || nextFx();
    var bits = ['Touchline. This week for the U15 Blues.'];
    var posts = (G.D && G.D.posts) || [];
    posts.forEach(function (p) {
      if (!p || p.date < td()) return;
      if (p.type === 'match') return;
      bits.push('Training ' + (G.nice ? G.nice(p.date) : p.date) + (p.time ? ' at ' + p.time : '') + '.');
    });
    if (m) {
      bits.push('Game ' + (m.ha === 'A' ? 'away at ' : 'at home against ') + (m.opp || 'the opposition') + '.');
      if (m.ko) bits.push('Kick off ' + m.ko + '.');
      if (m.venue) bits.push('The ground is ' + m.venue + '.');
      var pit = pitchSentence(m);
      if (pit) bits.push(pit);
      if (m.date === td()) bits.push(leaveText(m));
    }
    var n = alertItems().length;
    bits.push(n ? ('You have ' + n + (n === 1 ? ' alert' : ' alerts') + ' on the page. Open Touchline to read them.') : 'No alerts right now.');
    return bits.join(' ');
  }
  G.wkTalk = function () {
    var el = document.getElementById('wk-talk-note');
    if (!G.speechSynthesis || !G.SpeechSynthesisUtterance) {
      if (el) el.textContent = 'This phone cannot read the page aloud from the app. You can still tap Directions or Message the coaches.';
      return;
    }
    try { G.speechSynthesis.cancel(); } catch (e) {}
    var u = new G.SpeechSynthesisUtterance(speakText());
    u.lang = 'en-GB'; u.rate = 0.95;
    G.speechSynthesis.speak(u);
    if (el) el.textContent = 'Reading now. It does not say any player names. Tap again to read it once more.';
  };
  G.wkOpenMaps = function (apple) {
    var m = todayFx() || nextFx();
    var u = mapsUrl(m, apple);
    if (!u) { var n = document.getElementById('wk-talk-note'); if (n) n.textContent = 'No ground is saved for this game yet.'; return; }
    G.open(u, '_blank', 'noopener');
  };
  G.wkGameDay = function () {
    var m = todayFx(); if (!m) return '';
    var pl = role() === 'player';
    var ko = koMs(m), after = ko && Date.now() >= ko + 90 * 60000;
    var h = '<div class="card" id="wk-gameday" style="border-color:#FFB81C"><span class="tag" style="background:#FFB81C;color:#1b1200">Game day</span>';
    h += '<h2 style="margin:8px 0 4px">' + (m.ha === 'A' ? 'At ' : 'v ') + esc(m.opp || 'the opposition') + '</h2>';
    h += '<p class="tlh-big" id="wk-clock" style="font-size:28px;font-weight:800;margin:8px 0">' + esc(clockText(m)) + '</p>';
    h += '<p id="wk-leave">' + esc(leaveText(m)) + '</p>';
    h += '<p class="small"><b>Kit:</b> ' + esc(G.famKit ? G.famKit(m) : '') + '</p>';
    var pit = pitchSentence(m);
    if (pit && (!G.famKit || String(G.famKit(m)).indexOf('Pitch:') < 0)) h += '<p class="small" id="wk-pitch">' + esc(pit) + '</p>';
    if (m.venue) h += '<p class="small">Where: ' + esc(m.venue) + '</p>';
    var g = mapsUrl(m, false), a = mapsUrl(m, true);
    if (g || a) {
      h += '<div class="row wrap2" style="margin-top:8px">';
      if (g) h += '<button type="button" class="btn pri grow" id="wk-dir-g" onclick="wkOpenMaps(false)">Google Maps</button>';
      if (a) h += '<button type="button" class="btn grow" id="wk-dir-a" onclick="wkOpenMaps(true)">Apple Maps</button>';
      h += '</div>';
    }
    h += '<h3 id="wk-msg-h" style="margin:14px 0 6px">Message the coaches</h3>';
    h += '<p class="small muted">' + (pl ? 'Use this if the person driving you is running late, or you need the coaches. ' : '') + 'It goes to Tim and Deano together' + (pl ? ', and your parent can see it on your page' : '') + '. Not a private chat with one coach.</p>';
    h += '<textarea id="wk-msg" maxlength="200" placeholder="For example: we are in traffic, there by 10 past."></textarea>';
    h += '<button type="button" class="btn pri block" style="margin-top:8px" onclick="wkMsgSend()">Send to Tim and Deano</button>';
    h += '<button type="button" class="btn block" id="wk-talk" style="margin-top:8px" onclick="wkTalk()">Read alerts aloud</button>';
    h += '<p class="small muted" id="wk-talk-note">Tap to hear the game time, the kit, the pitch and how many alerts you have. It never says a player\'s name. A website cannot add itself to Siri, Google Assistant or the car screen. You can save a shortcut on your phone that opens this page.</p>';
    h += '</div>';
    if (after && G.motmHomeCard) h += G.motmHomeCard();
    if (pl && G.tlSpotifyCard) h += G.tlSpotifyCard();
    return h;
  };
  G.wkMotmHere = function () {
    try { var st = G.motmPhase && G.motmPhase(); return !!(st && st.phase === 'open' && st.award); } catch (e) { return false; }
  };
  G.wkPlayerBits = function () {
    if (role() !== 'player') return '';
    var h = '';
    try { if (G.rcPlayerCard) h += G.rcPlayerCard() || ''; } catch (e) {}
    var job = myJob();
    if (!h) {
      h += '<div class="card" id="wk-role"><h2 style="margin-top:0">Your role</h2>';
      if (job) h += '<p><b>' + esc(job.k) + ' in our 352.</b> ' + esc(job.t) + '</p>';
      else h += '<p>Your job in our 352 shows here when the coaches publish your role card, or after you pick your positions in Me.</p>';
      h += '<a class="btn block" href="shape/index.html?mode=squad&back=' + encodeURIComponent(location.pathname.split('/').pop() || 'family.html') + '">Watch our 352 in 3D</a>';
      h += '</div>';
    } else if (job) {
      h += '<div class="card" id="wk-role"><h2 style="margin-top:0">Your job in the 352</h2><p>' + esc(job.t) + '</p><a class="btn block" href="shape/index.html?mode=squad&back=' + encodeURIComponent(location.pathname.split('/').pop() || 'family.html') + '">Watch it in 3D</a></div>';
    }
    try { if (G.posCard) h += G.posCard() || ''; } catch (e2) {}
    h += '<div class="card" id="wk-session-links"><h2 style="margin-top:0">Session videos</h2><p class="small muted">Watch before training. Shirt numbers only.</p><div class="row wrap2"><a class="btn grow" href="coach/anim/12_352_in_transition.html?back=' + encodeURIComponent(location.pathname) + '">352 session</a><a class="btn grow" href="stretch/index.html?v=122&back=' + encodeURIComponent(location.pathname) + '">Stretch</a></div></div>';
    return h;
  };
  function boot() {
    if (typeof G.famKit === 'function' && !G.famKit._wk) {
      var fn = G.famKit;
      G.famKit = function (m) {
        var k = fn(m), p = pitchSentence(m);
        if (!p || String(k).indexOf('Pitch:') > -1) return k;
        return k + '. ' + p;
      };
      G.famKit._wk = 1;
    }
    if (typeof G.ansWhy === 'function' && !G.ansWhy._wk) {
      var aw = G.ansWhy;
      G.ansWhy = function (id) {
        var el = document.getElementById('rs_' + id);
        var v = el ? el.value.trim().slice(0, 200) : '';
        aw(id);
        if (v.length > 2) notify('why', v, id);
      };
      G.ansWhy._wk = 1;
    }
    var h = String(location.hash || '').replace(/^#\/?/, '').toLowerCase();
    if (h === 'directions') setTimeout(function () { G.wkOpenMaps(/iphone|ipad|ipod/i.test(navigator.userAgent || '')); }, 400);
    if (h === 'message' || h === 'talk') setTimeout(function () {
      var el = document.getElementById(h === 'talk' ? 'wk-talk' : 'wk-msg');
      if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' });
    }, 500);
    if (G.D && G.r) G.r();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);
  setInterval(function () {
    var el = document.getElementById('wk-clock');
    var m = todayFx();
    if (!el || !m) return;
    var t = clockText(m);
    if (el.textContent !== t) el.textContent = t;
  }, 1000);
  if (!document.getElementById('wk-css')) {
    var s = document.createElement('style'); s.id = 'wk-css';
    s.textContent = '#wk-gameday .btn,#wk-lift .btn,#wk-ask .btn{min-height:48px}#wk-clock{letter-spacing:0}';
    document.head.appendChild(s);
  }
})(window);
