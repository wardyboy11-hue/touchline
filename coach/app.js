(function(){
'use strict';
var API=window.TL_API||'https://script.google.com/macros/s/AKfycby3YUAg5QncW-hb2tKDapu108F2RDlgEhFmluVsXPctKdlLP33ADPbVcJ8kEJSLmoij/exec';
var KEY='tl.state.v1',CKEY='tl.code';
var BADGE='../badge.webp'; /* r115: 8 KB instead of 30 KB. PDFs still use badge.png */

/* ---------- reference data ---------- */
window.TOPICS=window.TOPICS||[];var POS=['GK','RB','CB','LB','RWB','LWB','CDM','CM','CAM','RM','LM','RW','LW','ST'];
var LINE={GK:0,RB:1,CB:1,LB:1,RWB:1,LWB:1,CDM:2,CM:2,CAM:2,RM:2,LM:2,RW:3,LW:3,ST:3};
var ALIAS=[['RM','RW'],['LM','LW'],['RB','RWB'],['LB','LWB'],['CAM','CM'],['CDM','CM']];
function S_(k,pos,x,y){return {k:k,pos:pos,x:x,y:y};}
var FORMS={
 '4231':{n:'4231',s:[S_('GK','GK',50,91),S_('RB','RB',85,73),S_('RCB','CB',62,78),S_('LCB','CB',38,78),S_('LB','LB',15,73),S_('RDM','CDM',63,57),S_('LDM','CDM',37,57),S_('RAM','RW',83,35),S_('CAM','CAM',50,38),S_('LAM','LW',17,35),S_('ST','ST',50,14)]},
 '352':{n:'352',s:[S_('GK','GK',50,91),S_('RCB','CB',70,74),S_('CB','CB',50,76),S_('LCB','CB',30,74),S_('RWB','RWB',90,52),S_('LWB','LWB',10,52),S_('CDM','CDM',50,61),S_('RCM','CM',68,44),S_('LCM','CM',32,44),S_('RST','ST',62,15),S_('LST','ST',38,15)]},
 '442':{n:'442',s:[S_('GK','GK',50,91),S_('RB','RB',85,73),S_('RCB','CB',62,78),S_('LCB','CB',38,78),S_('LB','LB',15,73),S_('RM','RM',85,46),S_('RCM','CM',62,54),S_('LCM','CM',38,54),S_('LM','LM',15,46),S_('RST','ST',62,16),S_('LST','ST',38,16)]},
 '433':{n:'433',s:[S_('GK','GK',50,91),S_('RB','RB',85,73),S_('RCB','CB',62,78),S_('LCB','CB',38,78),S_('LB','LB',15,73),S_('CDM','CDM',50,60),S_('RCM','CM',68,44),S_('LCM','CM',32,44),S_('RW','RW',84,20),S_('ST','ST',50,13),S_('LW','LW',16,20)]},
 '4141':{n:'4141',s:[S_('GK','GK',50,91),S_('RB','RB',85,73),S_('RCB','CB',62,78),S_('LCB','CB',38,78),S_('LB','LB',15,73),S_('CDM','CDM',50,61),S_('RM','RM',85,40),S_('RCM','CM',62,43),S_('LCM','CM',38,43),S_('LM','LM',15,40),S_('ST','ST',50,14)]},
 '343':{n:'343',s:[S_('GK','GK',50,91),S_('RCB','CB',70,74),S_('CB','CB',50,76),S_('LCB','CB',30,74),S_('RWB','RWB',90,56),S_('LWB','LWB',10,56),S_('RCM','CM',62,50),S_('LCM','CM',38,50),S_('RW','RW',82,20),S_('ST','ST',50,13),S_('LW','LW',18,20)]}
};
var ROLE_DEF={
 GK:'Organise the back line early. Play out when it is on, clear it safely when it is not.',
 RB:'Hold the width. Cover the centre back when the ball is on the far side. Go forward when the midfielder behind you has dropped in.',
 LB:'Hold the width. Cover the centre back when the ball is on the far side. Go forward when the midfielder behind you has dropped in.',
 CB:'Talk before the ball arrives. Keep the line together and step as one.',
 RWB:'Own the whole wing. Get back as the fourth defender when we lose it.',
 LWB:'Own the whole wing. Get back as the fourth defender when we lose it.',
 CDM:'Sit in front of the back four. Screen and cover. Do not chase the ball.',
 CM:'Link the lines. Show for the ball on the half turn, then move.',
 CAM:'Find the pocket between their lines. Be the first press when we lose it.',
 RM:'Stay wide to stretch them. Track back to make the bank of four.',
 LM:'Stay wide to stretch them. Track back to make the bank of four.',
 RW:'Stay wide to stretch them. Track back to make the bank of four.',
 LW:'Stay wide to stretch them. Track back to make the bank of four.',
 ST:'Hold the ball up, press first, and attack the box when it goes wide.'
};

/* ---------- state ---------- */
function blank(){return {ideas:{},revs:{},gd:{},players:{},matches:{},settings:{id:'main',half:35,subEvery:17,roles:{},sched:{trainDay:2,trainStart:'20:00',trainEnd:'21:00',trainMins:60,matchDay:5,half:35,meetBefore:30,maxPersonal:2},updatedAt:0},dirty:{},lastSync:0};}
function load(){try{var s=JSON.parse(localStorage.getItem(KEY));if(s&&s.players){if(!s.ideas)s.ideas={};if(!s.revs)s.revs={};if(!s.gd)s.gd={};if(!s.settings||!s.settings.id)s.settings=blank().settings;if(!s.settings.sched)s.settings.sched=blank().settings.sched;if(s.settings.half==null)s.settings.half=35;return s;}}catch(e){}return blank();}
function lsGet(k){try{return localStorage.getItem(k)||'';}catch(e){return '';}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
var S=load(),CODE=lsGet(CKEY),syncing=false,online=true,lastMsg='',syncTimer=null;
var view={askq:'',askA:'',askBusy:false,answers:[],codes:null,log:null,tab:'today',mid:lsGet('tl.mid')||null,sheet:null,brief:null,hub:{ev:[],lifts:[],at:0},photos:(function(){try{return JSON.parse(localStorage.getItem('tl.photos'))||{};}catch(e){return {};}})(),phAt:0};
if(view.mid&&!(S.matches[view.mid]&&!S.matches[view.mid].deleted))view.mid=null;
function setMid(v){view.mid=v;lsSet('tl.mid',v||'');}
var sel={off:null,on:null,mode:'sub'};
function persist(){lsSet(KEY,JSON.stringify(S));}
function now(){return Date.now();}
function uid(){return Math.random().toString(36).slice(2,10);}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function $(s){return document.querySelector(s);}
function touch(kind,o){o.updatedAt=now();S.dirty[kind+':'+o.id]=1;persist();schedSync();}
function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.remove('on');},2200);}
/* r103 easy share */
/* r113: no floating Share this page bar on the coach app. It sat under the Ask button. Each card keeps its own Share button. */
function tlSharePageBar(){return '';}
function tlShareBind(){try{if(window.TLShare)TLShare.bind(document,function(){var g=grpOf(view.tab),names={today:'Today',match:'Match',train:'Training',pos:'Library',squad:'Team',hub:'Hub',more:'More'};return {title:'Touchline coach - '+(names[g]||view.tab),text:'Open the U15 Blues coach page',url:TLShare.pageUrl(routeNow())};});}catch(e){}}
function tlShareResOpts(r){var u=resOpenUrl(r)||'';var coachOnly=(r.s===0||r.s===7);/* Coaches Voice + The FA */var note='';if(coachOnly)note='Coach only.';if(!u){return {blocked:'This item has no shareable link'};}return {title:r.t,text:r.t+(coachOnly?'':' (U15 Blues resource)'),url:u,coachOnly:coachOnly,note:note};}
function tlOpenClipHash(){try{var h=String(location.hash||'');var m=h.match(/#clip\/([^/?#]+)/)||h.match(/[?#&]clip=([^&]+)/);if(!m)return;var id=decodeURIComponent(m[1]);setTimeout(function(){try{clipPlay(id,view.hub&&view.hub.cpt||'');}catch(e){}},400);}catch(e){}}

function plist(all){return Object.keys(S.players).map(function(k){return S.players[k];}).filter(function(p){return all||p.active!==false;}).sort(function(a,b){return (Number(a.num)||99)-(Number(b.num)||99);});}
function shortName(p){var parts=p.name.trim().split(/\s+/),f=parts[0];var dup=plist().filter(function(q){return q.name.trim().split(/\s+/)[0]===f;}).length>1;return dup&&parts.length>1?f+' '+parts[parts.length-1][0]+'.':f;}
function P(id){return S.players[id];}
function M(id){return S.matches[id];}

/* ---------- scoring suitability ---------- */
function fit(p,pos){var a=effPos(p),i=a.indexOf(pos);if(i===0)return 4;if(i>0)return 3;
 for(var j=0;j<ALIAS.length;j++){var g=ALIAS[j];if(g.indexOf(pos)>-1){for(var k=0;k<a.length;k++){if(g.indexOf(a[k])>-1)return 2;}}}
 for(var m=0;m<a.length;m++){if(LINE[a[m]]===LINE[pos]&&pos!=='GK'&&a[m]!=='GK')return 1;}return 0;}
function fitTag(f){return f>=3?'<span class="tag good">Natural</span>':f===2?'<span class="tag">Close fit</span>':f===1?'<span class="tag warn">Same line</span>':'<span class="tag bad">Not usual</span>';}

/* ---------- match helpers ---------- */

var VTURL='https://touchline.cipher-training.co.uk/Wigan_Junior_Latics_Visiting_Teams_Guide.pdf';
var VTTPL='Hi [NAME], Tim here from Wigan Junior Latics U15 Blues. Looking forward to seeing you [GAME]. Our visiting teams guide has maps, parking, toilets and refreshments: [LINK]. Any problems on the day, give me a ring. Thanks, Tim';
function vtHome(){var t=isoToday();return Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return m&&!m.deleted&&m.ha==='H'&&m.status==='plan'&&m.date>=t;}).sort(function(a,b){return a.date<b.date?-1:1;});}
function vtGame(id){var m=id&&M(id);if(!m)return 'at our place';return 'on '+niceDate(m.date)+(m.ko&&m.ko!=='TBA'?', kick off '+m.ko:', kick off time to be confirmed')+' at '+(m.addr||HOMEADDR);}
function vtFill(tpl,name,id){var m=id&&M(id),kit=m?kitText(m):'';var t=String(tpl||VTTPL).replace('[NAME]',(name||'').trim()||'there').replace('[GAME]',vtGame(id)).replace('[LINK]',VTURL);if(kit&&t.indexOf(kit)<0)t=t.replace(/Thanks, Tim\.?$/,'We will be in '+kit+'. Thanks, Tim.');if(kit&&t.indexOf(kit)<0)t+=' We will be in '+kit+'.';return t;}
function vtCard(){
 var hs=vtHome(),tpl=S.settings.vtTpl||VTTPL,ov=view.vt||(view.vt={name:'',id:hs[0]?hs[0].id:''});
 var o='<div class="card"><h3>Visiting teams guide</h3><p class="small muted">A branded PDF for visiting managers with clickable maps, parking, toilets and refreshments. Send it before a home game. The wording is saved here, so Tim and Deano both see it.</p>';
 o+='<div class="row wrap2"><a class="btn grow" href="'+VTURL+'" target="_blank" rel="noopener">Open the guide</a></div>';
 o+='<label>Manager\'s first name (optional)</label><input id="vtname" value="'+esc(ov.name)+'" placeholder="For example Steve">';
 o+='<label>Which home game</label><select id="vtgame"><option value="">General, no game</option>'+hs.map(function(m){return '<option value="'+m.id+'"'+(ov.id===m.id?' selected':'')+'>'+esc(niceDate(m.date)+' v '+(m.opp||'opponent'))+'</option>';}).join('')+'</select>';
 o+='<label>Our standard wording (keep [NAME], [GAME] and [LINK])</label><textarea id="vttpl" style="min-height:96px">'+esc(tpl)+'</textarea>';
 o+='<div class="row wrap2" style="margin-top:8px"><button class="btn grow" data-act="vtSave">Save the wording</button></div>';
 o+='<label>This is what will be sent</label><div class="card" id="vtprev" style="margin:4px 0 8px;white-space:pre-wrap;overflow-wrap:anywhere">'+esc(vtFill(tpl,ov.name,ov.id))+'</div>';
 o+='<div class="row wrap2"><button class="btn pri grow" data-act="vtWa">Share to WhatsApp</button><button class="btn grow" data-act="vtCopy">Copy</button></div><p class="small muted">WhatsApp opens with the message ready. Pick the manager or the league group and press send. It never sends on its own.</p></div>';
 var sh=S.settings.shared||[];
 o+='<div class="card"><h3>Shared into Touchline</h3><p class="small muted">On an Android phone, use Share in WhatsApp and pick Touchline. The message lands here for both of us. Messages from managers and the league are kept for 60 days.</p>';
 o+=sh.length?'<div class="list">'+sh.slice().reverse().map(function(x){return '<div class="it"><div class="grow"><div class="small muted">'+esc(new Date(x.at).toLocaleDateString('en-GB',{day:'numeric',month:'short'}))+(x.by?' · '+esc(x.by):'')+'</div><div style="white-space:pre-wrap">'+esc(x.text)+'</div></div><button class="btn sm bad" data-act="shDel" data-id="'+x.id+'">Remove</button></div>';}).join('')+'</div>':'<p class="small muted">Nothing shared yet.</p>';
 o+='<label>Or paste a message from a manager</label><textarea id="shpaste" style="min-height:70px" placeholder="Paste it here, then Save"></textarea><div class="row wrap2" style="margin-top:8px"><button class="btn grow" data-act="shAdd">Save to the list</button></div></div>';
 return o;
}
function shPush(t,by){t=String(t||'').trim().slice(0,1200);if(!t)return false;var a=S.settings.shared||(S.settings.shared=[]);a.push({id:uid(),at:Date.now(),text:t,by:by||''});S.settings.shared=a.filter(function(x){return x.at>Date.now()-60*86400000;}).slice(-60);touch('settings',S.settings);return true;}
function takeShare(){try{var q=new URLSearchParams(location.search);if(!(q.has('text')||q.has('url')||q.has('title')))return;var t=[q.get('title'),q.get('text'),q.get('url')].filter(Boolean).join('\n');if(shPush(t,'Shared from WhatsApp')){view.tab='hub';view.mid=null;toast('Saved in Comms, Hub');}history.replaceState(null,'',location.pathname);}catch(e){}}
document.addEventListener('input',function(e){var t=e.target;if(!t||!t.id||t.id.indexOf('vt')!==0)return;var ov=view.vt||(view.vt={});if(t.id==='vtname')ov.name=t.value;if(t.id==='vtgame')ov.id=t.value;var tp=$('#vttpl'),pv=$('#vtprev');if(pv)pv.textContent=vtFill(tp?tp.value:'',ov.name,ov.id);});
document.addEventListener('change',function(e){if(e.target&&e.target.id==='vtgame'){var ov=view.vt||(view.vt={});ov.id=e.target.value;var tp=$('#vttpl'),pv=$('#vtprev');if(pv)pv.textContent=vtFill(tp?tp.value:'',ov.name,ov.id);}});
function vtMsg(){var ov=view.vt||{},tp=$('#vttpl');return vtFill(tp?tp.value:S.settings.vtTpl,(($('#vtname')||{}).value)||ov.name,(($('#vtgame')||{}).value)||ov.id);}

// Referee phone numbers live only in the coach-only Contacts tab of the private sheet (group 'ref').
var REFSEED=[
 {name:'Jake Howard',role:'Referee secretary, BBDFL',phone:'',notes:'Not a referee. He is the referee secretary. Contact him about referee appointments and problems.'},
 {name:'Alex',role:'Referee, Bolton and Bury league',phone:'',notes:'Saved in phone as Alex Ref Bolton N Bury League.'},
 {name:'Chris Van Geffen',role:'Referee',phone:'',notes:''},
 {name:'Dan Lawson',role:'Referee',phone:'',notes:''},
 {name:'Dan (saved as Ref Dan)',role:'Referee',phone:'',notes:'Check whether this is the same Dan as Dan Lawson.'},
 {name:'Dave Long',role:'Referee',phone:'',notes:''},
 {name:'Joe',role:'Referee',phone:'',notes:''}];
function refsList(){var st=S.settings;if(!st.refsSeed){st.refs=(st.refs||[]).concat(REFSEED.map(function(r){return {id:uid(),name:r.name,role:r.role,phone:r.phone,email:'',notes:r.notes,at:Date.now()};}));st.refsSeed=1;touch('settings',st);}return st.refs||[];}
function telOf(p){var d=String(p||'').replace(/[^0-9+]/g,'');if(d.indexOf('+')===0)return d;if(d.indexOf('00')===0)return '+'+d.slice(2);if(d.charAt(0)==='0')return '+44'+d.slice(1);return d;}
function vRefs(){
 var L=refsList().slice().sort(function(a,b){var x=/secretary/i.test(a.role)?0:1,y=/secretary/i.test(b.role)?0:1;return x-y||String(a.name).localeCompare(String(b.name));});
 var ed=view.rfEdit&&L.filter(function(r){return r.id===view.rfEdit;})[0]||{};
 var h=intro('Referee contacts for you and Deano. Add more as we get to know them. Coaches only.')+'<h2 style="margin:6px 0">Referees</h2><p class="small muted">Coaches only. Phone numbers never show on the parents page or in the visiting teams guide. Check a referee is happy to be saved here before you add him.</p>';
 h+=L.length?'<div class="list">'+L.map(function(r){var t=telOf(r.phone);return '<div class="card" style="margin:8px 0"><div style="display:flex;align-items:center;gap:8px"><b class="grow" style="font-size:17px">'+esc(r.name)+'</b><span class="tag">'+esc(/secretary/i.test(r.role)?'Secretary':'Referee')+'</span></div><div class="small muted">'+esc(r.role||'')+'</div>'+(r.phone?'<div style="margin-top:4px">'+esc(r.phone)+'</div>':'')+(r.email?'<div class="small">'+esc(r.email)+'</div>':'')+(r.notes?'<div class="small muted" style="margin-top:4px;white-space:pre-wrap">'+esc(r.notes)+'</div>':'')+'<div class="row wrap2" style="margin-top:10px">'+(t?'<a class="btn grow" href="tel:'+esc(t)+'">Call</a><a class="btn grow" target="_blank" rel="noopener" href="https://wa.me/'+esc(t.replace('+',''))+'">WhatsApp</a>':'')+(r.email?'<a class="btn grow" href="mailto:'+esc(r.email)+'">Email</a>':'')+'</div><div class="row wrap2" style="margin-top:8px"><button class="btn sm grow" data-act="rfEdit" data-id="'+r.id+'">Edit</button><button class="btn sm bad grow" data-act="rfDel" data-id="'+r.id+'">Remove</button></div></div>';}).join('')+'</div>':'<p class="small muted">No referees saved yet.</p>';
 h+='<div class="card"><h3>'+(ed.id?'Edit referee':'Add a referee')+'</h3><label>Name</label><input id="rfn" value="'+esc(ed.name||'')+'" placeholder="For example Dave Long"><label>Role or league</label><input id="rfr" value="'+esc(ed.role||'Referee')+'" placeholder="Referee, BBDFL"><label>Phone</label><input id="rfp" inputmode="tel" value="'+esc(ed.phone||'')+'" placeholder="07..."><label>Email (optional)</label><input id="rfe" inputmode="email" value="'+esc(ed.email||'')+'"><label>Notes (optional)</label><textarea id="rfno" style="min-height:60px" placeholder="For example: good with the lads, usually does Saturday mornings">'+esc(ed.notes||'')+'</textarea><div class="row wrap2" style="margin-top:10px"><button class="btn pri grow" data-act="rfSave" data-id="'+(ed.id||'')+'">'+(ed.id?'Save changes':'Add referee')+'</button>'+(ed.id?'<button class="btn grow" data-act="rfCancel">Cancel</button>':'')+'</div></div>';
 return h;
}
var HOMEADDR='Orrell St James ARLFC, Bankes Avenue, Orrell, Wigan WN5 8HU',TRAINADDR="St Peter's Catholic High School, Howards Lane, Orrell WN5 8NU";
function newMatch(){var s=S.settings;return {id:uid(),opp:'',date:isoToday(),ko:'10:30',ha:'H',kit:'H',kitColours:'',surface:'',bring:'',venue:'',addr:HOMEADDR,comp:'League',formation:'352',half:s.half||35,avail:{},lineup:{},status:'plan',period:1,clock:{acc:0,running:false,t0:0},stints:{},events:[],ratings:{},notes:'',lastWin:0,updatedAt:0};}
function isoToday(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
/* UK dates: shared helper. Display only; stored dates stay yyyy-mm-dd. */
function ukD(s,o){if(!s)return '';var m=/^(\d{4})-(\d\d)-(\d\d)/.exec(String(s)),d=m?new Date(Date.UTC(+m[1],+m[2]-1,+m[3],12)):new Date(s);if(isNaN(d))return String(s);return d.toLocaleDateString('en-GB',Object.assign({timeZone:'Europe/London'},o||{day:'numeric',month:'short',year:'numeric'}));}
function ukHints(){document.querySelectorAll('input[type=date]').forEach(function(i){var n=i.nextElementSibling;if(!n||!n.classList||!n.classList.contains('ukd')){n=document.createElement('div');n.className='ukd small muted';n.style.cssText='margin-top:2px;font-size:12px;opacity:.75';i.insertAdjacentElement('afterend',n);}var t=i.value?ukD(i.value,{weekday:'short',day:'numeric',month:'short',year:'numeric'}):'';if(n.textContent!==t)n.textContent=t;});}
(function(){var q=0;function k(){if(q)return;q=1;setTimeout(function(){q=0;try{ukHints();}catch(e){}},30);}document.addEventListener('input',function(e){if(e.target&&e.target.type==='date')k();},true);document.addEventListener('change',function(e){if(e.target&&e.target.type==='date')k();},true);if(window.MutationObserver)new MutationObserver(function(ms){for(var i=0;i<ms.length;i++)if(ms[i].addedNodes.length){k();return;}}).observe(document.documentElement,{childList:true,subtree:true});})();
function niceDate(s){if(!s)return '';var p=s.split('-');var d=new Date(+p[0],+p[1]-1,+p[2]);return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});}
function msec(m){var c=m.clock;return Math.floor(c.acc+(c.running?(now()-c.t0)/1000:0));}
function fmt(sec){var mm=Math.floor(sec/60),ss=sec%60;return String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0');}
function slotsOf(m){return FORMS[m.formation].s;}
function slotOfPlayer(m,pid){for(var k in m.lineup){if(m.lineup[k]===pid)return k;}return null;}
function mins(m,pid,t){var a=m.stints[pid]||[],sum=0;for(var i=0;i<a.length;i++){sum+=((a[i].out==null?t:a[i].out)-a[i].in);}return sum;}
function everOn(m,pid){return (m.stints[pid]||[]).length>0;}
function availPlayers(m){return plist().filter(function(p){return m.avail[p.id]!==false&&!ccRec(p.id);});}
function benchOf(m){return availPlayers(m).filter(function(p){return !slotOfPlayer(m,p.id);});}
function score(m){var f=0,a=0;m.events.forEach(function(e){if(e.type==='goal')f++;else if(e.type==='ga')a++;});return [f,a];}
function slotInfo(m,k){var s=slotsOf(m).filter(function(x){return x.k===k;})[0];return s;}
function addEv(m,e){e.id=uid();e.t=msec(m);m.events.push(e);}
function startM(m){m.status='live';m.period=1;m.clock={acc:0,running:true,t0:now()};
 m.stints={};for(var k in m.lineup){var pid=m.lineup[k];(m.stints[pid]=m.stints[pid]||[]).push({in:0,out:null,slot:k});}
 m.events.push({id:uid(),t:0,type:'ko'});}
function pause(m){if(m.clock.running){m.clock.acc+=(now()-m.clock.t0)/1000;m.clock.running=false;}}
function resume(m){if(!m.clock.running){m.clock.t0=now();m.clock.running=true;}}
function doSub(m,offId,onId){var t=msec(m),slot=slotOfPlayer(m,offId);var a=m.stints[offId];var st=a[a.length-1];st.out=t;(m.stints[onId]=m.stints[onId]||[]).push({in:t,out:null,slot:slot});m.lineup[slot]=onId;m.events.push({id:uid(),t:t,type:'sub',pid:onId,aid:offId,slot:slot});}
function doSwap(m,k1,k2){var t=msec(m),p1=m.lineup[k1],p2=m.lineup[k2];[[p1,k2],[p2,k1]].forEach(function(x){var a=m.stints[x[0]];var st=a[a.length-1];st.out=t;a.push({in:t,out:null,slot:x[1]});});m.lineup[k1]=p2;m.lineup[k2]=p1;m.events.push({id:uid(),t:t,type:'swap',pid:p1,aid:p2,slot:k2});}
function finish(m){var t=msec(m);pause(m);for(var pid in m.stints){var a=m.stints[pid];var st=a[a.length-1];if(st&&st.out==null)st.out=t;}m.status='done';m.events.push({id:uid(),t:t,type:'ft'});}

/* ---------- sync ---------- */
function call(action,p){
 var body=JSON.stringify(Object.assign({code:CODE,action:action},p||{}));
 return fetch(API,{method:'POST',body:body,headers:{'Content-Type':'text/plain;charset=utf-8'},redirect:'follow'}).then(function(r){return r.json();}).then(function(j){if(!j.ok)throw new Error(j.error||'Failed');return j.data;});
}
function schedSync(){clearTimeout(syncTimer);syncTimer=setTimeout(function(){sync();},4000);}
function docFor(key){var p=key.split(':'),o=p[0]==='player'?S.players[p[1]]:p[0]==='match'?S.matches[p[1]]:p[0]==='idea'?S.ideas[p[1]]:p[0]==='rev'?S.revs[p[1]]:p[0]==='gd'?S.gd[p[1]]:S.settings;return o?{kind:p[0],id:p[1],updatedAt:o.updatedAt,json:JSON.stringify(o)}:null;}
function applySettings(o){
 var keep=S.settings&&S.settings.access;
 S.settings=o||blank().settings;
 if(keep&&!(S.settings.access&&String(S.settings.access).trim()))S.settings.access=keep;
}
function sync(manual){
 if(!CODE||syncing)return Promise.resolve();
 if(API.indexOf('__'+'API__')>-1){return Promise.resolve();}
 syncing=true;paintStatus();
 var keys=Object.keys(S.dirty),stamps={};
 var docs=keys.map(function(k){var d=docFor(k);if(d)stamps[k]=d.updatedAt;return d;}).filter(Boolean);
 return call('sync',{docs:docs,since:S.lastSync}).then(function(d){
  var got=0;
  d.docs.forEach(function(r){var o;try{o=JSON.parse(r.json);}catch(e){return;}var key=r.kind+':'+r.id;var cur=r.kind==='player'?S.players[r.id]:r.kind==='match'?S.matches[r.id]:r.kind==='idea'?S.ideas[r.id]:r.kind==='rev'?S.revs[r.id]:r.kind==='gd'?S.gd[r.id]:S.settings;
   if(cur&&cur.updatedAt>=r.updatedAt)return;
   got++;
   if(r.kind==='player')S.players[r.id]=o;else if(r.kind==='match')S.matches[r.id]=o;else if(r.kind==='idea')S.ideas[r.id]=o;else if(r.kind==='rev')S.revs[r.id]=o;else if(r.kind==='gd')S.gd[r.id]=o;else applySettings(o);});
  if(!S.revAck)S.revAck={};d.docs.forEach(function(r){if(r.kind==='rev')S.revAck[r.id]=1;});
  keys.forEach(function(k){var cur=docFor(k);if(!cur||cur.updatedAt===stamps[k])delete S.dirty[k];});
  try{rvMigrate();}catch(e){}
  S.lastSync=d.serverTime;online=true;lastMsg='Saved '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});persist();syncing=false;paintStatus();if(manual)toast('Saved');if(manual||got)render(true);try{libReqLoad();}catch(e){}
 }).catch(function(e){syncing=false;if(/code/i.test(e.message)&&/work|wrong|not/i.test(e.message)){emClear();ccClear();view.gl=null;CODE='';lsSet(CKEY,'');lastMsg='';render();toast('That code did not work');return;}online=false;lastMsg='Saved on this phone';paintStatus();if(manual)toast('No signal. Saved on this phone.');});
}
function paintStatus(){var el=$('#st');if(!el)return;var n=Object.keys(S.dirty).length;var txt=syncing?'Saving':(!online?'Offline, saved on this phone':(n?n+' not saved yet. Tap to try again':lastMsg||'Saved'));el.textContent=txt;var ok=!syncing&&online&&!n;el.className='pill '+(syncing?'':(ok?'ok':'warn'));/* r113: tidy header. Nothing shows when everything is saved. */el.hidden=ok&&!/fail|could not|error/i.test(String(lastMsg||''));el.setAttribute('aria-live','polite');}

/* ---------- views ---------- */
function header(){return '<header><img src="'+BADGE+'" alt=""><h1>Touchline</h1><span class="sp"></span><button class="pill" id="st" data-act="sync"></button></header>';}
var GRP={today:['today','wkatt'],match:['match'],team:['squad','mday','ct','fa','em','conc','goals','priv','lab','stats','admin'],train:['sb','plan','run','pos','sess','rev','fit','pod','res','fav','anim','lib','rl','ig','x','att','board','cdev','roles'],comms:['hub','refs','opp','lg','ask'],more:['more','guides','shop']};
var GNAME={squad:'Squad',mday:'FA squad list',ct:'Contacts',fa:'Team sheet',em:'Emergency',conc:'Head injury',goals:'Goals',priv:'Privacy',lab:'Builder',stats:'Stats',admin:'Welfare',sb:'Build',rev:'Reflect',fit:'Fitness',pod:'Listen',plan:'Plan',sess:'Sessions',lib:'Library',rl:'Library',res:'Resources',anim:'Animations',ig:'Instagram',x:'X posts',att:'Attendance',board:'Board',cdev:'Develop',run:'Tonight',hub:'Hub',refs:'Referees',opp:'Opposition',lg:'League',ask:'Ask',more:'More',guides:'Guides',roles:'Roles grid',shop:'Club shop'};
var TM={plan:{n:'Plan',l:[['sb','Build'],['plan','This week'],['att','Attendance'],['rev','Reflect']]},run:{n:'Run',l:[['run','Tonight'],['sess','Session'],['anim','Animations'],['board','Board'],['fit','Fitness']]},lib:{n:'Library',l:[['pos','Positions'],['sess','Sessions'],['rl','Library'],['res','Resources'],['fav','Favourites'],['ig','Instagram'],['x','X posts'],['pod','Listen'],['lib','Clips'],['cdev','Develop'],['roles','Roles grid']]}};
function gBadge(){try{return !!(window.GUI&&GUI.badge());}catch(e){return false;}}
function modeOf(t){var m=view.tm;if(m&&TM[m]&&TM[m].l.some(function(x){return x[0]===t;}))return m;if(t==='sess')return 'lib';var k=['plan','run','lib'];for(var i=0;i<3;i++)if(TM[k[i]].l.some(function(x){return x[0]===t;}))return k[i];return 'plan';}
function trainLanding(){var td=isoToday(),e=addDays(td,6);var has=sessAll().some(function(x){return x.date>=td&&x.date<=e;});return has?{m:'run',t:'run'}:{m:'plan',t:'sb'};}
function grpOf(t){for(var g in GRP)if(GRP[g].indexOf(t)>-1)return g;return 'today';}
function ico(n){var P={home:'<path d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 9h18M8 3v4M16 3v4"/>',ball:'<circle cx="12" cy="12" r="9"/><path d="M12 7l4 3-1.5 5h-5L8 10z"/>',img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M21 16l-5-5-8 9"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5 7-5s7 1.5 7 5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c3 0 5 1.5 5 4"/>',clip:'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5M8 7h7"/>',more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',bag:'<path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',mic:'<path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3z"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'};return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(P[n]||'')+'</svg>';}
function tabs(){var T=[['today','This week','clock'],['match','Matchday','ball'],['train','Train','clip'],['pos','Library','book'],['squad','Team','users']];var cg=grpOf(view.tab),lm=cg==='train'&&modeOf(view.tab)==='lib';return '<nav class="tabs tl-nav" aria-label="Main">'+T.map(function(t){var on=!view.mid&&(t[0]==='train'?cg==='train'&&!lm:t[0]==='pos'?lm:grpOf(t[0])===cg);return '<button aria-label="'+t[1]+'"'+(on?' aria-current="page"':'')+' class="'+(on?'on':'')+'" data-act="tab" data-v="'+t[0]+'"'+(t[0]==='pos'?' data-m="lib"':'')+'>'+ico(t[2])+'<span>'+t[1]+'</span></button>';}).join('')+'</nav>';}
var HOW={"today": ["Your match day and week at a glance: next game, checklist, alerts, load watch, and anything parents or players have asked.", "Open it first thing. Work down the cards: do the checklist, send the quick messages, clear any Done buttons.", "It stops things getting missed. One screen, so you and Deano see the same thing."], "match": ["Fixtures, availability, lineups and the live match clock.", "Tap New match to add a game. Open a game, set who is available, build the lineup, then go live. Add the result afterwards.", "Fair minutes for every lad, and a record to pick from later. Nothing goes to parents until you post it."], "squad": ["The squad list with photos, positions and notes. Coaches only.", "Tap a lad to add his photo, positions, objectives and notes. Keep notes factual.", "One place for who plays where. Players and parents never see your notes."], "lab": ["The team builder. Drag players onto the pitch and see how well neighbours fit.", "Pick a formation, drag lads in. Green fits, amber is a stretch, red needs a rethink. Save the lineup for a match.", "Lets you test a side before Saturday and spot gaps in shape."], "stats": ["Minutes, goals and assists across the season.", "Open it to check who needs more minutes before you pick the next side.", "Development minutes beat a fixed best eleven. This shows who is behind."], "admin": ["Welfare: knocks and niggles, and renewals such as safeguarding and first aid dates.", "Add a knock for a lad and his photo and name show on Today. Check the renewal dates each month.", "So nobody is pushed through pain, and nothing lapses."], "sb": ["The six week block builder. Plan the theme, then fill each week with practices.", "Pick the block theme, open a week, choose practices from Resources or type your own, set who leads. Week six leads into the next block.", "Keeps sessions joined up instead of one off nights."], "plan": ["This week: plan Wednesday and post it to parents and players.", "Pick a focus, write the brief, then Post. Shirt numbers only.", "Gets the right message out once, in one place."], "run": ["Tonight: the run card to coach from on the grass.", "Open the session, read who leads what, use the coaching points and questions. Post the weekly card when you are happy.", "One screen for the night so Deano can lead his practice with confidence."], "sess": ["Saved sessions you can reopen, edit and print.", "Tap one to open it. Use the PDF button for a printable copy with a QR code.", "Reuse what worked and keep a record."], "rev": ["Reflect: review the night while it is fresh.", "Answer the few questions, note who stood out, and write one sentence for Saturday.", "Selection comes from evidence, not a gut feeling on Thursday."], "fit": ["The fitness planner for sessions and individuals.", "Pick the options, build the plan, and make the PDF. Cut jumping and sprinting for anyone with growth pain.", "Keeps load sensible for lads growing at different speeds."], "pod": ["Listen: audio to catch up on while you drive.", "Tap an episode to play.", "Learning time without sitting at a screen."], "res": ["The practice library: Coaches Voice, Football DNA, Elliot Hord, Instagram and X.", "Search, filter by source, topic or age, star the ones you like, then use them in the builder. Instagram and X open the original post.", "One search instead of five folders."], "anim": ["Animations of practices that you can play on the phone.", "Pick one and watch it. Use it to show Deano or the lads what a practice looks like.", "Seeing it beats explaining it."], "lib": ["Clips: match and training highlights.", "Upload, tag and approve clips. Only approved ones show to parents and players.", "Safeguarding first, and good clips for learning."], "ig": ["Instagram accounts and posts worth following.", "Browse by topic and tap through to the post.", "Fresh ideas from other coaches."], "x": ["X accounts and posts worth following.", "Browse by topic and tap through to the post.", "Fresh ideas from other coaches."], "att": ["Attendance for training.", "Tick who was there. It takes under a minute.", "It is evidence for selection and for load, never a ranking."], "board": ["The tactics board for drawing moves and setups.", "Pick Move to drag players and the ball. Use the drawing tools for runs and zones. Lock the board when you want to scroll past it. Frames let you animate, and you can save a picture.", "Show the lads the picture, not just words."], "hub": ["What parents and players see on their Home page.", "Write the welcome message, approve events and pictures, check lifts and contacts, send phone alerts.", "You control what goes out. Nothing publishes until you say so."], "refs": ["Referee contacts. Coaches only.", "Add a ref after a game so you know who you had.", "Handy for the next fixture and for any report."], "ask": ["A coaching helper for a term, a drill or a diagram.", "Type your question. Keep names and private details out of it.", "Quick answers without leaving the app."], "more": ["Settings, parent and player codes, votes and role cards.", "Use it to set up codes, open or close voting, and change settings.", "The admin that keeps the rest running."], "shop": ["Club shop: winter coats, hats and training kit from Serious Sport, plus the Empire Kits players kit.", "Tap a coat or item to open it on the shop site in a new tab. Prices were checked on 05/11/2026.", "Keeps the touchline warm and the Blues looking the part."]};
var INTRO_T='';
function howCard(){return '<!--HOWSLOT-->';}
function howCard0(){var x=HOW[view.tab];if(!x)return '';return '<details class="card" style="margin:0 0 10px"><summary style="cursor:pointer;font-weight:700">How this page works</summary><p class="small"><b>What it does.</b> '+esc(x[0])+'</p><p class="small"><b>How to use it.</b> '+esc(x[1])+'</p><p class="small"><b>Why it matters.</b> '+esc(x[2])+'</p></details>';}
function subnav(){return subnav0()+howCard();}
function subnav0(){var g=grpOf(view.tab),L=GRP[g];if(g==='train'){var m=modeOf(view.tab);return (m==='lib'?'':'<div class="seg" style="margin:6px 0 6px">'+['plan','run'].map(function(k){return '<button class="'+(m===k?'on':'')+'" data-act="tmode" data-v="'+k+'">'+TM[k].n+(k==='lib'&&RQN?' <span class="dot">'+RQN+'</span>':'')+(k==='plan'&&gBadge()?' <span class="dot">1</span>':'')+'</button>';}).join('')+'</div>')+'<div class="seg sub" style="margin:'+(m==='lib'?'6px':'0')+' 0 10px">'+TM[m].l.map(function(x){return '<button class="'+(view.tab===x[0]?'on':'')+'" data-act="tab" data-v="'+x[0]+'" data-m="'+m+'">'+x[1]+(x[0]==='rl'&&RQN?' <span class="dot">'+RQN+'</span>':'')+(x[0]==='plan'&&gBadge()?' <span class="dot">1</span>':'')+'</button>';}).join('')+'</div>';}if(L.length<2)return '';return '<div class="seg" style="margin:6px 0 10px">'+L.map(function(t){return '<button class="'+(view.tab===t?'on':'')+'" data-act="tab" data-v="'+t+'">'+GNAME[t]+'</button>';}).join('')+'</div>';}
var RQ=null,lastAct=0;
['pointerdown','keydown','change','click'].forEach(function(t){document.addEventListener(t,function(e){var x=e.target;if(t==='keydown'?e.key==='Enter':!(t!=='change'&&x&&x.matches&&x.matches('input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]),textarea,[contenteditable]')))lastAct=Date.now();},true);});
function typingIn(){var a=document.activeElement,r=$('#root');if(!a||!r||!r.contains(a))return false;return a.isContentEditable||a.tagName==='TEXTAREA'||a.tagName==='SELECT'||(a.tagName==='INPUT'&&!/^(button|submit|checkbox|radio|range|file|color|reset)$/i.test(a.type||''));}
function fKey(el){var d=[];for(var i=0;i<el.attributes.length;i++){var n=el.attributes[i].name;if(n==='id'||n==='name'||n==='placeholder'||/^data-/.test(n))d.push(n+'='+el.attributes[i].value);}return el.tagName+'|'+d.join('|');}
function snapDrafts(){var r=$('#root'),out={list:[],focus:null};if(!r)return out;var seen={};r.querySelectorAll('input,textarea,select').forEach(function(el){if(/^(button|submit|checkbox|radio|file|hidden|password)$/i.test(el.type||''))return;var k=fKey(el);seen[k]=(seen[k]||0)+1;k+='#'+seen[k];var dirty=el.tagName==='SELECT'?false:el.value!==el.defaultValue;if(dirty)out.list.push([k,el.value]);if(el===document.activeElement){out.focus=k;try{out.ss=el.selectionStart;out.se=el.selectionEnd;}catch(e){}}});return out;}
function putDrafts(sn){if(!sn||(!sn.list.length&&!sn.focus))return;var r=$('#root'),map={},seen={};sn.list.forEach(function(x){map[x[0]]=x[1];});r.querySelectorAll('input,textarea,select').forEach(function(el){if(/^(button|submit|checkbox|radio|file|hidden|password)$/i.test(el.type||''))return;var k=fKey(el);seen[k]=(seen[k]||0)+1;k+='#'+seen[k];if(k in map&&el.value===el.defaultValue)el.value=map[k];if(k===sn.focus){try{el.focus({preventScroll:true});if(sn.ss!=null)el.setSelectionRange(sn.ss,sn.se);}catch(e){}}});}
document.addEventListener('focusout',function(){if(RQ)setTimeout(function(){if(RQ&&!typingIn()){var k=RQ.k;RQ=null;var SN=snapDrafts();try{render0(k);}finally{try{putDrafts(SN);}catch(e){}}}},250);},true);
function render(keepScroll){
 /* Background refreshes (sync every 20s, online, saves) used to replace #root while Tim was typing: text vanished and the page jumped.
    If a box is focused and the user did not just act, wait until they leave the box. Drafts are always carried over. */
 if(typingIn()&&Date.now()-lastAct>400){RQ={k:true};paintStatus();return;}
 RQ=null;var SN=Date.now()-lastAct>400?snapDrafts():null;try{render0(keepScroll);}finally{try{putDrafts(SN);}catch(e){}}
}
function render0(keepScroll){try{render1(keepScroll);}catch(e){try{console.error(e);}catch(x){}var r=$('#root');r.innerHTML=topBar()+errCard(e)+tlSharePageBar()+tabs();try{paintStatus();tlShareBind();}catch(x){}}try{routeAfter(keepScroll);}catch(e){}}
function render1(keepScroll){try{ccSync();}catch(e){}
 /* r94: never scrollIntoView the active subnav chip on background refreshes. That used
    block:nearest and yanked the whole page on a PC whenever sync/loadHub re-rendered.
    Only nudge the .seg strip sideways when the user changed page. */
 if(!keepScroll)setTimeout(function(){try{document.querySelectorAll('.seg').forEach(function(p){var b=p.querySelector('button.on');if(!b)return;var left=b.offsetLeft-(p.clientWidth-b.offsetWidth)/2;p.scrollLeft=Math.max(0,left);});}catch(e){}},0);
 try{document.body.classList.toggle('ps',localStorage.getItem('tl.ps')==='1');}catch(e){}
 var r=$('#root'),y=window.scrollY;
 try{document.querySelector('.wrap')&&document.querySelector('.wrap').classList.add('tl-share-pad');}catch(e){}
 if(!CODE){r.innerHTML=vLogin();return;}
 loadPhotos();
 var body;INTRO_T='';
 if(view.mid&&M(view.mid)){var m=M(view.mid);body=ppdTop(m)+(m.status==='plan'?vPlan(m):(m.status==='done'?vDone(m):vLive(m)));}
 else body=view.tab==='today'?vToday():view.tab==='wkatt'?(typeof wkAttPage==='function'?wkAttPage():vAtt()):subnav()+(view.tab==='squad'?vSquad():view.tab==='ct'?vCt():view.tab==='mday'?vMday():view.tab==='fa'?vFATab():view.tab==='em'?vEm():view.tab==='conc'?vConc():view.tab==='goals'?vGoals():view.tab==='priv'?vPriv():view.tab==='lab'?vLab():view.tab==='sb'?vSb():view.tab==='rev'?vRev():view.tab==='fit'?vFit():view.tab==='pod'?vPod():view.tab==='plan'?vSession():view.tab==='run'?vRun():view.tab==='sess'?vSessLib():view.tab==='rl'?vRL():view.tab==='pos'?(window.vPos?window.vPos():'<p class="muted">Loading</p>'):view.tab==='lib'?vLib():view.tab==='res'||view.tab==='fav'?vRes():view.tab==='anim'?vAnim():view.tab==='ig'?vIg():view.tab==='x'?vX():view.tab==='hub'?vHub():view.tab==='refs'?vRefs():view.tab==='opp'?vOpp():view.tab==='lg'?vLg():view.tab==='ask'?vAsk():view.tab==='cdev'?(cdvGet()?CDV.vCdev():'<div class="card"><p class="small muted">Loading</p></div>'):view.tab==='stats'?vStats():view.tab==='more'?vMore():view.tab==='admin'?vAdmin():view.tab==='att'?vAtt():view.tab==='board'?vBoard():view.tab==='guides'?vGuides():view.tab==='roles'?vRoles():view.tab==='shop'?vShop():vMatches());
 try{body=helpFold(body);}catch(e){}
 /* r113: no floating Ask on coach Today (phone and laptop). The header Ask stays and still opens the helper. */
 try{document.body.classList.toggle('tlc-today',!view.mid&&view.tab==='today');document.body.classList.toggle('tlc-md',view.tab==='match'||!!view.mid);}catch(e){} /* r114: no floating Ask on Today or Matchday; the header Ask still opens it */
 r.innerHTML=topBar()+body+((!view.mid&&(view.tab==='today'||view.tab==='hub'))?SPONC():'')+tabHelp()+tlSharePageBar()+tabs();paintStatus();try{tlShareBind();tlOpenClipHash();}catch(e){};if(!view.mid&&view.tab==='board')bInit();if(!view.mid&&view.tab==='lab')labAfter();else labS.ent=0;if(!view.mid&&(view.tab==='sess'||view.tab==='run')){anStop();anInit();}if(!view.mid&&view.tab==='sess')planInit();if(keepScroll)window.scrollTo(0,y);
}
function vLogin(){return '<div class="login"><img src="'+BADGE+'" alt="Wigan Junior Latics"><h1 style="margin:14px 0 4px">Touchline</h1><p class="muted">Coaches only. Enter your code.</p><p class="small muted">Parent or player? Put your code in here and we will open your page.</p><div class="card"><input id="code" type="password" autocomplete="off" placeholder="Coach code" style="text-align:center"><button class="btn pri block" style="margin-top:12px" data-act="login">Open</button><p class="small muted" id="lerr"></p></div>'+SPONC()+'</div>';}
function SPONC(){return '<div class="spn"><span>Proudly sponsored by</span><img src="mfs.webp" alt="MFS Limited"></div>';}

function vMatches(){
 var ms=Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted;});
 var live=ms.filter(function(m){return m.status==='live'||m.status==='ht';});
 var srt=function(a,b){return (a.date||'9')<(b.date||'9')?-1:(a.date||'9')>(b.date||'9')?1:String(a.ko||'').localeCompare(String(b.ko||''));};
 var up=ms.filter(function(m){return m.status==='plan'&&!m.pp;}).sort(srt),rl=ms.filter(function(m){return m.status==='plan'&&m.pp;}).sort(srt);
 var done=ms.filter(function(m){return m.status==='done';}).sort(function(a,b){return a.date<b.date?1:-1;});
 var h=ppdTop(ppdMatch())+intro('Plan matches, run them live with the clock and subs, and add results. Tap a match to open it.')+'<div class="row" style="margin:6px 0"><h2 class="grow" style="margin:0">Matches</h2><button class="btn" data-act="newResult">Add result</button><button class="btn pri" data-act="newMatch">New match</button></div>';
 function item(m){var sc=score(m);return '<div class="it" data-act="openMatch" data-id="'+m.id+'"><div class="grow"><b>'+(m.ha==='A'?'at ':'')+esc(m.opp||'Opponent TBC')+'</b><div class="small muted">'+niceDate(m.date)+' · '+esc(m.ko)+' · '+esc(m.comp)+'</div></div>'+(m.status==='plan'?(m.pp?'<span class="tag tagpp">Postponed</span>':'<span class="tag">'+FORMS[m.formation].n+'</span>'):'<b>'+sc[0]+'-'+sc[1]+'</b>')+'</div>';}
 if(live.length)h+='<div class="card"><h3>Live now</h3><div class="list">'+live.map(item).join('')+'</div></div>';
 if(view.fc&&S.matches[view.fc.id])h+=vFixChange();
 h+='<div class="card"><h3>Coming up</h3><div class="list">'+(up.length?up.map(item).join(''):'<p class="muted">Nothing planned. Tap New match.</p>')+'</div></div>';
 if(rl.length)h+='<div class="card"><h3>Unscheduled / to relist ('+rl.length+')</h3><p class="small muted">Postponed games. Tap Relist when you have the new date.</p><div class="list">'+rl.map(function(m){return '<div class="it"><div class="grow"><b>'+(m.ha==='A'?'at ':'v ')+esc(m.opp||'Opponent TBC')+'</b><div class="small muted">Was '+esc(fcUk(m.date))+(m.ppnote?' · '+esc(m.ppnote):'')+'</div></div><button class="btn sm pri" data-act="fcOpen" data-relist="1" data-id="'+m.id+'">Relist</button></div>';}).join('')+'</div></div>';
 if(done.length)h+='<div class="card"><h3>Results</h3><div class="list">'+done.map(item).join('')+'</div></div>';
 h+=vXmasCard()+vFcHist();
 return h;
}

function pitchHTML(m,mode,t){
 var h='<div class="pitch"><svg viewBox="0 0 100 124" preserveAspectRatio="none"><rect x="2" y="2" width="96" height="120"/><line x1="2" y1="62" x2="98" y2="62"/><circle cx="50" cy="62" r="11"/><rect x="24" y="2" width="52" height="20"/><rect x="38" y="2" width="24" height="8"/><rect x="24" y="102" width="52" height="20"/><rect x="38" y="114" width="24" height="8"/></svg>';
 slotsOf(m).forEach(function(s){
  var pid=m.lineup[s.k],p=pid?P(pid):null,cls='slot'+(p?'':' empty');
  if(mode==='live'){
   if(sel.off&&sel.off===pid)cls+=' sel';
   if(sel.on&&P(sel.on)){var f=fit(P(sel.on),s.pos);if(f>=3)cls+=' hl';else if(f>=1)cls+=' hl2';}
  }
  h+='<button class="'+cls+'" style="left:'+s.x+'%;top:'+(s.y*0.97+1)+'%" data-act="'+(mode==='live'?'pslot':'slot')+'" data-k="'+s.k+'"><span class="num">'+(p?esc(p.num||''):s.pos)+'</span><span class="nm">'+(p?esc(shortName(p)):s.k)+'</span>'+(mode==='live'&&p?'<span class="mn" data-mins="'+pid+'">'+Math.floor(mins(m,pid,t)/60)+"'</span>":'')+'</button>';
 });
 return h+'</div>';
}
function formSel(m){return '<label>Formation</label><select data-f="formation">'+Object.keys(FORMS).map(function(k){return '<option value="'+k+'"'+(m.formation===k?' selected':'')+'>'+FORMS[k].n+'</option>';}).join('')+'</select>';}

function vPlan(m){
 var avail=plist(),inCount=availPlayers(m).length,filled=Object.keys(m.lineup).length,mapLink=m.addr?'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(m.addr):'';
 var h='<div class="row" style="margin:6px 0"><button class="btn sm" data-act="back">Back</button><h2 class="grow" style="margin:0;text-align:center">Plan match</h2><button class="btn sm bad" data-act="delMatch">Delete</button></div>';
 h+=spine(m)+faSeg();if(view.mtab==='fa')return h+vFA(m);
 var isMd=m.date===isoToday()&&!m.pp,h0=h;if(isMd)h='';
 h+='<div class="card"><label style="margin-top:0">Opponent</label><input data-f="opp" value="'+esc(m.opp)+'" placeholder="Team name">';
 h+='<div class="row"><div class="grow"><label>Date</label><input type="date" data-f="date" value="'+esc(m.date)+'"></div><div class="grow"><label>Kick off</label><input type="time" data-f="ko" value="'+esc(m.ko==='TBA'?'':m.ko)+'"><label class="small" style="display:flex;align-items:center;gap:8px;margin-top:6px"><input type="checkbox" data-f="kotba" style="width:24px;height:24px;min-height:24px"'+(m.ko==='TBA'?' checked':'')+'> TBA</label></div></div>';
 h+='<div class="row"><div class="grow"><label>Home or away</label><select data-f="ha"><option value="H"'+(m.ha==='H'?' selected':'')+'>Home</option><option value="A"'+(m.ha==='A'?' selected':'')+'>Away</option></select></div><div class="grow"><label>Type</label><select data-f="comp">'+['League','Cup','Friendly'].map(function(c){return '<option'+(m.comp===c?' selected':'')+'>'+c+'</option>';}).join('')+'</select></div></div>';
 var kk=kitKey(m);
 h+='<div class="row"><div class="grow"><label>Playing kit</label><select data-f="kit"><option value="H"'+(kk==='H'?' selected':'')+'>Home</option><option value="A"'+(kk==='A'?' selected':'')+'>Away</option><option value="T"'+(kk==='T'?' selected':'')+'>Third / other</option></select></div></div>';
 h+='<label>Kit colours'+(kk==='H'?' (optional)':'')+'</label><input data-f="kitColours" value="'+esc(m.kitColours||'')+'" maxlength="80" placeholder="'+(kk==='H'?'dark blue and white stripes, black shorts':(kk==='A'?'Type the away colours, for example white shirts, black shorts':'Type the colours for this kit'))+'">';
 h+='<div class="row"><div class="grow"><label>Pitch</label><select data-f="surface"><option value=""'+(!m.surface?' selected':'')+'>Not set</option><option value="3G"'+(m.surface==='3G'?' selected':'')+'>3G</option><option value="grass"'+(m.surface==='grass'?' selected':'')+'>Grass</option><option value="astro"'+(m.surface==='astro'?' selected':'')+'>Astro</option></select></div></div>';
 h+='<label>What to bring (optional)</label><input data-f="bring" value="'+esc(m.bring||'')+'" maxlength="120" placeholder="For example: shin pads and a full bottle">';
 h+='<p class="small muted">Parents and players see the kit, the pitch and what to bring on This week and on match day. 3G and astro means moulded boots or astro shoes. Grass means studs. Home default is dark blue and white stripes with black shorts.</p>';
 h+='<label>Venue address or postcode</label><input data-f="addr" value="'+esc(m.addr)+'" placeholder="Used for the Google Maps link">';
 if(m.ha==='H')h+='<div class="row wrap2" style="margin-top:8px"><button class="btn grow" data-act="vtFromMatch" data-id="'+m.id+'">Send the visiting teams guide</button></div>';
 if(mapLink)h+='<p><a class="btn sm pur" href="'+mapLink+'" target="_blank" rel="noopener">Open in Google Maps</a></p>';
 h+='<div class="row"><div class="grow"><label>Half length (minutes)</label><input type="number" min="10" max="45" data-f="half" value="'+esc(m.half)+'"></div><div class="grow">'+formSel(m)+'</div></div></div>';
 h+=viCard(m);h+=scoutCard(m);h+='<div class="card"><h3>Fixture change</h3><p class="small muted">Moved, postponed, new time, venue or opposition. Can move later games back a week, skipping Christmas, and tells families once.</p><button class="btn pri" data-act="fcOpen" data-id="'+m.id+'">Fixture change</button></div>';h+='<div class="card"><h3>Postponed?</h3><div class="row"><div class="grow"><select data-f="pp"><option value=""'+(m.pp?'':' selected')+'>On as planned</option><option value="1"'+(m.pp?' selected':'')+'>Postponed</option></select></div></div><label>Note for parents and players</label><input data-f="ppnote" value="'+esc(m.ppnote||'')+'" placeholder="For example: pitch waterlogged, new date to follow"></div>';
 var AV0=h;h=pickNoteCard(m.date)+'<div class="card" id="md-avail"><h3>Who is available ('+inCount+' of '+avail.length+')</h3><div class="chips">'+avail.map(function(p){var on=m.avail[p.id]!==false&&!ccRec(p.id);return '<button class="chip'+(on?' on':'')+'" data-act="avail" data-id="'+p.id+'"'+(ccRec(p.id)?' style="opacity:.55"':'')+'>'+esc(p.num||'')+' '+esc(shortName(p))+(ccRec(p.id)?' (not available)':'')+'</button>';}).join('')+'</div></div>';
 var AV=h;h=AV0;if(!isMd)h+=AV;
 var mp=m.postId?posts().filter(function(x){return x.id===m.postId;})[0]:null;
 h+='<div class="card"><h3>Ask the parents</h3>'+(mp&&mp.status==='published'?'<p class="small" style="color:var(--good)">Posted. Parents can answer now.</p><div class="row wrap2"><button class="btn grow" data-act="matchAns">Pull in answers</button><button class="btn grow" data-act="matchUnpost">Take it down</button></div>'+ansCard(m.postId):'<p class="small muted">Posts the date, kick off and place, with a Yes, No or Maybe button for each parent.</p><button class="btn pri block" data-act="matchPost">Post this match to parents</button>')+'</div>';
 var LU0=h;h='';
 h+='<div class="card" id="md-lineup"><h3>Line up ('+filled+' of 11)</h3><div class="row wrap2" style="margin-bottom:10px"><button class="btn grow" data-act="suggest">Suggest a starting 11</button><button class="btn grow" data-act="printXI">Print team sheet</button></div>'+pitchHTML(m,'plan',0)+'<p class="small muted">Tap a position to choose a player. The list puts the best fits first.</p></div>';
 var bench=benchOf(m);
 h+='<div class="card"><h3>Subs ('+bench.length+')</h3><div class="chips">'+(bench.length?bench.map(function(p){return '<span class="chip">'+esc(p.num||'')+' '+esc(shortName(p))+'</span>';}).join(''):'<span class="muted small">None</span>')+'</div></div>';
 var LU=h;h=LU0;if(!isMd)h+=LU;
 h+='<div class="card"><h3>Roles for '+FORMS[m.formation].n+'</h3>'+slotsOf(m).map(function(s){return '<p class="small"><b>'+s.k+'</b> '+esc(role(s.pos))+'</p>';}).join('')+'</div>';
 h+=rcCard(m);
 if(isMd)return h0+mdSteps(m,filled,inCount)+AV+LU+'<button class="btn pri block" data-act="start" id="md-start">Start match</button><details class="card md-more" style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Match details, parents, roles and role cards</summary>'+h+'</details>';
 h+='<button class="btn pri block" data-act="start">Start match</button>';
 return h;
}

function faSeg(){var t=view.mtab||'plan';return '<div class="seg" style="margin:6px 0 10px"><button class="'+(t==='plan'?'on':'')+'" data-act="mtab" data-v="plan">Plan</button><button class="'+(t==='fa'?'on':'')+'" data-act="mtab" data-v="fa">FA squad list</button></div>';}
function faRows(m){return availPlayers(m).map(function(p){return {n:p.num||'',name:p.name,fan:p.fan||''};});}
function faMatch(){var td=isoToday(),all=Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&!m.pp;});
 var pick=view.fam&&S.matches[view.fam]&&!S.matches[view.fam].deleted?S.matches[view.fam]:null;
 if(pick)return pick;
 var t=all.filter(function(m){return m.date===td;})[0];return t||nextMatchFor()||all.sort(function(a,b){return a.date<b.date?1:-1;})[0]||null;}
/* ---------- emergency card (welfare P0): coach device only, cached for flight mode, cleared on sign out ---------- */
function emGet(){try{return JSON.parse(localStorage.getItem('tl.em'))||null;}catch(e){return null;}}
function emClear(){try{localStorage.removeItem('tl.em');}catch(e){}}
function emLoad(force){if(!CODE||view.emBusy||(view.emTried&&!force))return;view.emTried=true;if(navigator.onLine===false||API.indexOf('__'+'API__')>-1)return;view.emBusy=true;
 call('consent.list').then(function(d){view.emBusy=false;view.emErr='';if(!CODE)return;try{localStorage.setItem('tl.em',JSON.stringify({at:Date.now(),season:d.season,rows:d.rows}));}catch(e){}if(view.tab==='em'||view.tab==='sb')render(true);}).catch(function(e){view.emBusy=false;view.emErr=/unknown/i.test(e.message)?'The consent part of the backend is not switched on yet.':e.message;if(view.tab==='em')render(true);});}
function emPhoto(v){return v==='yes'?'Photos: yes':v==='team'?'Photos: team only':v==='no'?'NO PHOTOS':'';}
function vEm(){emLoad();var c=emGet(),rows={};((c&&c.rows)||[]).forEach(function(r){rows[r.pid]=r;});
 var h='<div class="card"><h3 style="margin-top:0">Emergency card <span class="small muted">coaches only</span></h3>';
 if(!c)h+='<p class="small">Not saved on this phone yet. Open this page once with signal and it saves itself, then it works in flight mode.</p>'+(view.emErr?'<p class="small" style="color:#ff8a8a">'+esc(view.emErr)+'</p>':'');
 else h+='<p class="small muted">Saved on this phone '+esc(new Date(c.at).toLocaleString('en-GB',{weekday:'short',hour:'2-digit',minute:'2-digit'}))+' for season '+esc(c.season)+'. Works with no signal. Cleared when you sign out. Do not screenshot or share.</p>'+(view.emErr?'<p class="small" style="color:#ff8a8a">'+esc(view.emErr)+'</p>':'');
 h+='<button class="btn sm" data-act="emRefresh">'+(view.emBusy?'Updating':'Update now')+'</button></div>';
 if(!c)return h;
 var miss=[];
 h+='<div class="card"><div class="list">'+plist().map(function(p){var r=rows[p.id];if(!r){miss.push(p);return '';}
  var ph=function(x){return x.n?'<div><b>'+esc(x.n)+'</b>'+(x.r?' ('+esc(x.r)+')':'')+' <a href="tel:'+esc(x.p.replace(/[^0-9+]/g,''))+'" style="font-weight:700">'+esc(x.p)+'</a></div>':'';};
  return '<div class="it" style="cursor:default;flex-wrap:wrap"><div class="grow"><b>'+esc((p.num?p.num+'  ':'')+p.name)+'</b>'+ph(r.c1)+ph(r.c2)+(r.med?'<div class="small" style="margin-top:4px"><b>Parent note:</b> '+esc(r.med)+'</div>':'')+'<div class="small '+(r.photo==='no'?'':'muted')+'" style="'+(r.photo==='no'?'color:#FFB81C;font-weight:700':'')+'">'+esc(emPhoto(r.photo))+'</div></div></div>';}).join('')+'</div></div>';
 if(miss.length)h+='<div class="card"><h3 style="margin-top:0">No card yet</h3><p class="small muted">Chase these parents before you travel.</p><div class="chips">'+miss.map(function(p){return '<span class="chip">'+esc(p.num||'')+' '+esc(shortName(p))+'</span>';}).join('')+'</div></div>';
 return h;}
function mdChips(id){emLoad();var sel=(view.mdsel&&view.mdsel[id])||[],c=emGet(),no={};((c&&c.rows)||[]).forEach(function(r){if(r.photo==='no')no[r.pid]=1;});
 return plist().filter(function(p){return p.num;}).map(function(p){return '<button class="chip'+(sel.indexOf(String(p.num))>-1?' on':'')+'" data-act="mdShirt" data-id="'+id+'" data-n="'+esc(p.num)+'">'+esc(p.num)+(no[p.id]?' (no photos)':'')+'</button>';}).join('');}
/* ---------- heading counter (welfare P1): FA guidance for under 14s to under 18s, one heading session a week, 10 headers a player. Counts only. ---------- */
var HEAD_STEPS=[0,5,10,15];
function headAll(){return S.settings.heading||(S.settings.heading={});}
function headOf(sid){return headAll()[sid]||{date:'',d:{}};}
function headTotal(sid){var t=0,o=headOf(sid).d;Object.keys(o||{}).forEach(function(k){t+=Number(o[k])||0;});return t;}
function wkKey(iso){var p=iso.split('-'),d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2])),n=d.getUTCDay()||7;d.setUTCDate(d.getUTCDate()+4-n);var y=d.getUTCFullYear(),w=Math.ceil(((d-Date.UTC(y,0,1))/86400000+1)/7);return y+'-W'+String(w).padStart(2,'0');}
function headWarn(sid,date){var out=[];if(headTotal(sid)>10)out.push('That is '+headTotal(sid)+' headers a player. The FA says no more than 10 a session for under 14s to under 18s.');
 if(headTotal(sid)>0){var all=headAll(),wk=wkKey(date),others=Object.keys(all).filter(function(k){return k!==sid&&all[k].date&&wkKey(all[k].date)===wk&&headTotal(k)>0;});if(others.length)out.push('This is the second heading session in the week of '+niceDate(date)+'. The FA says one session a week at most.');}
 return out;}
function headBar(sid,date,slots){var tot=headTotal(sid),w=headWarn(sid,date);
 return '<div class="card"><h3 style="margin-top:0">Heading <span class="small muted">counts only</span></h3><p class="small muted">FA guidance for under 14s to under 18s: heading is a low priority, one session a week at most and no more than 10 headers a player. Tap a practice to count its headers per player. Leave it at none if there are no headers.</p><div class="chips">'+slots.map(function(sl){var n=Number(headOf(sid).d[sl])||0;return '<button class="chip'+(n?' on':'')+'" data-act="headSet" data-sid="'+esc(sid)+'" data-date="'+esc(date)+'" data-slot="'+esc(sl)+'">'+esc(sl)+': '+(n?n+' headers':'none')+'</button>';}).join('')+'</div><p class="small" style="margin-top:8px"><b>Total: '+tot+' headers a player.</b></p>'+w.map(function(x){return '<div class="banner" style="margin-top:6px"><span class="grow">'+esc(x)+'</span></div>';}).join('')+'</div>';}
/* ---------- personal goals on the Four Corners (welfare P1) ---------- */
var GLCN={tec:'Technical and tactical',phy:'Physical',psy:'Psychological',soc:'Social'};
function glLoadC(force){if(!CODE||view.glBusy||(view.glTried&&!force))return;view.glTried=true;if(navigator.onLine===false||API.indexOf('__'+'API__')>-1)return;view.glBusy=true;
 call('goals.list').then(function(d){view.glBusy=false;view.glErr='';if(!CODE)return;view.gl=d;if(view.tab==='goals')render(true);}).catch(function(e){view.glBusy=false;view.glErr=/unknown/i.test(e.message)?'The goals part of the backend is not switched on yet.':e.message;if(view.tab==='goals')render(true);});}
function glGoal(id){return ((view.gl&&view.gl.rows)||[]).filter(function(x){return x.id===id;})[0];}
function vGoals(){glLoadC();var d=view.gl,h='<div class="card"><h3 style="margin-top:0">Player goals <span class="small muted">coaches only</span></h3><p class="small muted">One or two a half term, on the Four Corners, in the lads\' own words. Agree them, change the words or say no kindly. Agreed goals show in their Work on card. No scores, no comparing.</p><button class="btn sm" data-act="glRefresh">'+(view.glBusy?'Updating':'Refresh')+'</button>'+(view.glErr?'<p class="small" style="color:#ff8a8a">'+esc(view.glErr)+'</p>':'')+'</div>';
 if(!d)return h+'<div class="card"><p class="small muted">Nothing loaded yet. Open this page with signal.</p></div>';
 var nm=function(r){var p=P(r.pid);return p?(p.num?p.num+'  ':'')+p.name:'Player';};
 var pend=d.rows.filter(function(r){return r.status==='proposed'||r.status==='review';}),ag=d.rows.filter(function(r){return r.status==='agreed';});
 h+='<div class="card"><h3 style="margin-top:0">Waiting for you ('+pend.length+')</h3>'+(pend.length?pend.map(function(r){return '<div class="it" style="cursor:default;flex-wrap:wrap"><div class="grow small"><b>'+esc(nm(r))+'</b> <span class="muted">'+esc(GLCN[r.corner]||'')+(r.status==='review'?' &middot; read this one carefully':'')+'</span><div style="font-size:16px;margin-top:2px">'+esc(r.txt)+'</div></div><button class="btn sm pri" data-act="glAgree" data-id="'+r.id+'">Agree</button><button class="btn sm" data-act="glEdit" data-id="'+r.id+'">Change or decline</button></div>';}).join(''):'<p class="small muted">Nothing waiting.</p>')+'</div>';
 h+='<div class="card"><h3 style="margin-top:0">Agreed this season</h3>'+(ag.length?ag.map(function(r){return '<div class="it" style="cursor:default"><div class="grow small"><b>'+esc(nm(r))+'</b> <span class="muted">'+esc(r.ht)+' &middot; '+esc(GLCN[r.corner]||'')+'</span><div>'+esc(r.txt)+'</div>'+(r.review?'<div class="muted">Player says: '+(r.review==='done'?'done':r.review==='working'?'still working on it':'parked')+'</div>':'')+'</div></div>';}).join(''):'<p class="small muted">None yet.</p>')+'</div>';
 return h;}
/* ---------- privacy (welfare P3): Respect code sign off and parent data requests ---------- */
function pvLoad(force){if(!CODE||view.pvBusy||(view.pvTried&&!force))return;view.pvTried=true;if(navigator.onLine===false||API.indexOf('__'+'API__')>-1)return;view.pvBusy=true;
 Promise.all([call('respect.list'),call('datareq.list')]).then(function(a){view.pvBusy=false;view.pvErr='';if(!CODE)return;view.pv={resp:a[0],req:a[1].rows||[]};if(view.tab==='priv'||view.tab==='today')render(true);}).catch(function(e){view.pvBusy=false;view.pvErr=/unknown/i.test(e.message)?'The privacy part of the backend is not switched on yet.':e.message;if(view.tab==='priv')render(true);});}
function pvOpen(){var r=(view.pv&&view.pv.req)||[];return r.filter(function(x){return x.status==='open';});}
function privToday(){pvLoad();if(!view.pv)return '';var o=((view.pv.resp&&view.pv.resp.outstanding)||[]).length,q=pvOpen().length;if(!o&&!q)return '';
 return '<div class="card"><h3 style="margin-top:0">Privacy</h3>'+(q?'<p class="small" style="color:#FFB81C"><b>'+q+' data request'+(q>1?'s':'')+' from parents waiting.</b></p>':'')+(o?'<p class="small">'+o+' parent'+(o>1?'s have':' has')+' not signed the Respect code yet.</p>':'')+'<button class="btn sm" data-act="tab" data-v="priv">Open</button></div>';}
function vPriv(){pvLoad();var d=view.pv,h='<div class="card"><h3 style="margin-top:0">Privacy <span class="small muted">coaches only</span></h3><p class="small muted">The Respect code sign off, and parents asking for their child\'s app data to be deleted. Nothing is deleted until you tap Erase.</p><button class="btn sm" data-act="pvRefresh">'+(view.pvBusy?'Updating':'Refresh')+'</button>'+(view.pvErr?'<p class="small" style="color:#ff8a8a">'+esc(view.pvErr)+'</p>':'')+'</div>';
 if(!d)return h+'<div class="card"><p class="small muted">Nothing loaded yet. Open this page with signal.</p></div>';
 var nm=function(pid,num){var p=P(pid);return p?(p.num?p.num+'  ':'')+p.name:'Shirt '+num;},open=pvOpen(),done=d.req.filter(function(x){return x.status!=='open';}).slice(-5).reverse();
 h+='<div class="card"><h3 style="margin-top:0">Data requests ('+open.length+')</h3>'+(open.length?open.map(function(x){return '<div class="it" style="cursor:default;flex-wrap:wrap"><div class="grow small"><b>'+esc(nm(x.pid,x.num))+'</b><div class="muted">Asked '+esc(new Date(x.at).toLocaleDateString('en-GB'))+'. Speak to the parent first. Erasing removes their consent card, goals, answers, marks, photo, library items and Respect sign off. It does not take him out of the squad.</div></div><button class="btn sm bad" data-act="pvErase" data-id="'+x.id+'">Erase</button><button class="btn sm" data-act="pvClose" data-id="'+x.id+'">Close without erasing</button></div>';}).join(''):'<p class="small muted">None waiting.</p>')+(done.length?'<h4 style="margin:10px 0 4px">Recent</h4>'+done.map(function(x){return '<p class="small muted">'+esc(nm(x.pid,x.num))+': '+esc(x.status)+', '+esc(x.note)+'</p>';}).join(''):'')+'</div>';
 var out=d.resp.outstanding;
 h+='<div class="card"><h3 style="margin-top:0">Respect code, '+esc(d.resp.season)+'</h3><p class="small muted">Parents only are chased. Players can sign if they want to, nobody nags them.</p><p class="small"><b>Still to sign ('+out.length+')</b></p><div class="chips">'+(out.length?out.map(function(o){var p=S.players[o.pid];return '<span class="chip">'+esc(o.num||'')+' '+esc(p?shortName(p):'')+'</span>';}).join(''):'<span class="small muted">Everyone has signed.</span>')+'</div>'+(d.resp.signed.length?'<details style="margin-top:10px"><summary class="small">Signed ('+d.resp.signed.filter(function(x){return x.who==='parent';}).length+' parents, '+d.resp.signed.filter(function(x){return x.who==='player';}).length+' players)</summary>'+d.resp.signed.map(function(x){return '<p class="small muted">'+esc(nm(x.pid,''))+' &middot; '+esc(x.who)+' &middot; '+esc(x.name)+' &middot; '+esc(ukD(x.date))+'</p>';}).join('')+'</details>':'')+'</div>';
 return h;}
/* ---------- suspected head injury and graduated return to play (welfare P1) ----------
   Coach phone keeps a copy so the block works with no signal. Parents confirm stages in the family app.
   Follows the UK concussion guidelines for grassroots sport. A log and checklist, never a clearance. */
var CCS=['Rest for 24 to 48 hours. Easy 10 to 15 minute slots, walking and reading, little screen time.','Normal daily activities. Gradually more thinking and light movement, like short walks.','Build tolerance. Study in 20 to 30 minute blocks and light exercise, 10 to 15 minutes of walking or cycling.','Back to school and training with no contact. Sport that avoids any risk to the head.','Full school and normal training, with possible head contact. Day 15 at the earliest, after 14 days symptom free.','Back to matches. Day 21 at the earliest.'];
var _cc={raw:null,v:null};
function ccGet(){try{var raw=localStorage.getItem('tl.conc');if(raw===_cc.raw&&_cc.v)return _cc.v;_cc.raw=raw;_cc.v=JSON.parse(raw)||{rows:[],gone:[]};return _cc.v;}catch(e){return {rows:[],gone:[]};}}
function ccSet(o){try{localStorage.setItem('tl.conc',JSON.stringify(o));}catch(e){}}
function ccClear(){_cc.raw=null;_cc.v=null;try{localStorage.removeItem('tl.conc');}catch(e){}}
function ccRec(pid){var r=ccGet().rows.filter(function(x){return x.pid===pid&&!x.closed;})[0];return r||null;}
function ccDay(r){var a=r.inj.split('-'),b=isoToday().split('-');return Math.round((Date.UTC(+b[0],+b[1]-1,+b[2])-Date.UTC(+a[0],+a[1]-1,+a[2]))/86400000);}
function ccDone(r){var n=0;while(r.st&&r.st[n+1])n++;return n;}
function ccSweep(){var c=ccGet();Object.keys(S.matches).forEach(function(k){var m=S.matches[k];if(m.deleted||m.status==='done')return;var ch=false;c.rows.forEach(function(r){if(r.closed)return;if(m.avail[r.pid]!==false){m.avail[r.pid]=false;ch=true;}var sl=slotOfPlayer(m,r.pid);if(sl){if(m.status!=='plan'){var a=m.stints&&m.stints[r.pid],st=a&&a[a.length-1];if(st&&st.out==null)st.out=msec(m);}delete m.lineup[sl];ch=true;}});if(ch)saveM(m);});}
function ccSync(force){if(!CODE||API.indexOf('__'+'API__')>-1)return;if(!force&&view.ccAt&&now()-view.ccAt<60000)return;if(view.ccBusy)return;if(navigator.onLine===false)return;view.ccAt=now();view.ccBusy=true;
 var c=ccGet(),push=c.rows.filter(function(r){return !r.sent;}),gone=c.gone||[];
 var seq=Promise.resolve();
 push.forEach(function(r){seq=seq.then(function(){return call('conc.upsert',{id:r.id,pid:r.pid,inj:r.inj,st:r.st,closed:r.closed||''}).then(function(){r.sent=1;});});});
 gone.slice().forEach(function(id){seq=seq.then(function(){return call('conc.void',{id:id}).then(function(){c.gone=(c.gone||[]).filter(function(x){return x!==id;});}).catch(function(){c.gone=(c.gone||[]).filter(function(x){return x!==id;});});});});
 seq.then(function(){return call('conc.list');}).then(function(d){if(!CODE){view.ccBusy=false;return;}var loc={};c.rows.forEach(function(r){loc[r.id]=r;});var out=[];
  d.rows.forEach(function(s){var l=loc[s.id];if(l){for(var k in s.st){if(!l.st[k])l.st[k]=s.st[k];}if(!l.closed&&s.closed)l.closed=s.closed;l.sent=1;delete loc[s.id];out.push(l);}else out.push({id:s.id,pid:s.pid,num:s.num,inj:s.inj,st:s.st||{},closed:s.closed||'',sent:1});});
  Object.keys(loc).forEach(function(id){if(!loc[id].sent)out.push(loc[id]);});
  c.rows=out;ccSet(c);view.ccBusy=false;view.ccErr='';ccSweep();if(view.tab==='conc'||view.tab==='squad'||view.mid)render(true);})
 .catch(function(e){if(CODE)ccSet(c);view.ccBusy=false;view.ccErr=/unknown/i.test(e.message)?'Head injury records are not switched on in the Google Sheet yet. Records are kept on this phone.':e.message;});}
function ccBtn(m){return '<div class="card" style="border-color:#c0392b"><button class="btn bad block" data-act="ccOpen" data-m="'+(m?'1':'')+'">Suspected head injury</button></div>';}
function ccSheet(m,pid){var inM=m?plist().filter(function(p){return slotOfPlayer(m,p.id);}):plist();
 if(!pid){openSheet('<h2>Suspected head injury</h2><p class="small">If in doubt, sit them out. Who is it?</p><div class="chips">'+inM.map(function(p){return '<button class="chip" data-act="ccPick" data-id="'+p.id+'" data-m="'+(m?'1':'')+'">'+esc(p.num||'')+' '+esc(shortName(p))+'</button>';}).join('')+'</div><button class="btn block" style="margin-top:10px" data-act="cancelSel">Cancel</button>');return;}
 var p=P(pid);openSheet('<h2>Shirt '+esc(p.num||'')+' off now</h2><p class="small">They stay off, whatever they say. They cannot be picked again until the return plan is complete and it is day 21 at the earliest.</p><p class="small"><b>Call NHS 111 within 24 hours.</b> Call 999 for red flags: drowsiness or cannot be woken, repeated vomiting, a seizure, confusion, worsening headache, clear fluid from the nose or ears, weakness, or anything that worries you.</p><p class="small muted">Tell the parent now. Give them nothing to take and do not let them go home alone.</p><button class="btn bad block" data-act="ccGo" data-id="'+pid+'" data-m="'+(m?'1':'')+'">Confirm and log it</button><button class="btn block" style="margin-top:8px" data-act="cancelSel">Cancel</button>');}
function ccStart(pid,live){var c=ccGet(),p=P(pid);if(!p||ccRec(pid))return;c.rows.push({id:'c'+uid()+uid(),pid:pid,num:p.num||'',inj:isoToday(),st:{},closed:'',sent:0});ccSet(c);ccSweep();ccSync(true);}
function vConc(){ccSync();var c=ccGet(),open=c.rows.filter(function(r){return !r.closed;}).sort(function(a,b){return a.inj<b.inj?1:-1;});
 var h='<div class="card" style="border-color:#c0392b"><h3 style="margin-top:0">If in doubt, sit them out</h3><p class="small">Off the pitch straight away. NHS 111 within 24 hours. 999 for red flags. No one plays again until the plan below is done and it is day 21 at the earliest. Children and teenagers can take longer. This is a log and a checklist, not medical advice.</p><button class="btn bad block" data-act="ccOpen" data-m="">Log a suspected head injury</button>'+(view.ccErr?'<p class="small" style="color:#ff8a8a">'+esc(view.ccErr)+'</p>':'')+'</div>';
 h+=open.length?open.map(function(r){var d=ccDay(r),n=ccDone(r),e=addDays(r.inj,21);
  return '<div class="card"><h3 style="margin-top:0">Shirt '+esc(r.num||'')+' <span class="small muted">'+esc(niceDate(r.inj))+', day '+d+'</span></h3><p class="small">Earliest match: '+esc(niceDate(e))+'. Not selectable until the parent has confirmed all six stages.</p>'+
  CCS.map(function(t,i){var k=i+1;return '<div class="it" style="cursor:default"><div class="grow small"><b>Stage '+k+'</b> '+esc(t)+'</div><span class="small '+(r.st[k]?'':'muted')+'">'+(r.st[k]?'Parent confirmed '+esc(niceDate(r.st[k])):(k===n+1?'Next':'Waiting'))+'</span></div>';}).join('')+
  (n===0?'<button class="btn sm bad" style="margin-top:8px" data-act="ccVoid" data-id="'+r.id+'">Entered by mistake</button>':'')+'</div>';}).join(''):'<div class="card"><p class="small muted">No open head injury plans.</p></div>';
 return h;}
function fairCfg(){var f=S.settings.fair||{};return {pct:Math.min(90,Math.max(10,+f.pct||50)),games:Math.min(10,Math.max(1,+f.games||4))};}
function fairRows(m){var c=fairCfg(),td=isoToday();
 var done=Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(x){return !x.deleted&&!x.pp&&x.status==='done'&&x.id!==m.id;}).sort(function(a,b){return a.date<b.date?1:-1;}).slice(0,c.games);
 return availPlayers(m).map(function(p){var got=0,tot=0,n=0;done.forEach(function(x){if(x.avail&&x.avail[p.id]===false)return;var t=msec(x);if(t<60)return;n++;tot+=t;got+=mins(x,p.id,t);});
  return {p:p,n:n,pct:tot?Math.round(got/tot*100):null};}).filter(function(r){return r.n>0&&r.pct<c.pct;}).sort(function(a,b){return a.pct-b.pct;});}
function vFair(m){var c=fairCfg(),R=fairRows(m);
 var h='<div class="card"><h3 style="margin-top:0">Minutes watch <span class="small muted">coaches only</span></h3><p class="small muted">Shirts under '+c.pct+'% of match time over the last '+c.games+' finished games, counting only games they were available for. A prompt for you at pick time, not a rule.</p>';
 h+=R.length?'<div class="chips">'+R.map(function(r){return '<span class="chip on" style="border-color:#FFB81C">'+esc(r.p.num||'')+' '+esc(shortName(r.p))+' '+r.pct+'%</span>';}).join('')+'</div>':'<p class="small">Nobody is under the line. Good.</p>';
 h+='<div class="row wrap2" style="margin-top:8px"><button class="btn sm" data-act="fairSet" data-k="pct" data-d="-5">Line lower</button><button class="btn sm" data-act="fairSet" data-k="pct" data-d="5">Line higher</button><button class="btn sm" data-act="fairSet" data-k="games" data-d="-1">Fewer games</button><button class="btn sm" data-act="fairSet" data-k="games" data-d="1">More games</button></div></div>';return h;}
function vFATab(){var m=faMatch();if(!m)return '<div class="card"><h3 style="margin-top:0">Team sheet</h3><p class="muted">No match in the app yet. Add one from the Match tab.</p></div>';
 var td=isoToday(),up=Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(x){return !x.deleted&&!x.pp&&x.date>=td;}).sort(function(a,b){return a.date<b.date?-1:1;}).slice(0,4);
 var h=up.length>1?'<div class="chips" style="margin:6px 0">'+up.map(function(x){return '<button class="chip'+(x.id===m.id?' on':'')+'" data-act="faPick" data-id="'+x.id+'">'+esc(niceDate(x.date))+' '+esc(x.opp||'')+'</button>';}).join('')+'</div>':'';
 var pdf=FAP[m.id]!==undefined?FAP[m.id]:null;faLoad(m.id);
 var box='<div class="card"><h3 style="margin-top:0">Matchday team sheet (PDF)</h3><div id="fapdfbox">'+(pdf?faBox(pdf):faAdd(false))+'</div></div>';
 if(pdf)return h+box+vFair(m);
 return h+box+vFair(m)+vFA(m);}
/* The FA matchday PDF is kept on this phone only (browser storage), never sent to the sheet, and is cleared on sign out. */
var FAP={},FAID=null;
function faDb(){return new Promise(function(ok,bad){try{var r=indexedDB.open('tl.pdf',1);r.onupgradeneeded=function(){r.result.createObjectStore('f');};r.onsuccess=function(){ok(r.result);};r.onerror=function(){bad(r.error);};}catch(e){bad(e);}});}
function faGet(k){return faDb().then(function(d){return new Promise(function(ok){var q=d.transaction('f').objectStore('f').get(k);q.onsuccess=function(){ok(q.result||null);};q.onerror=function(){ok(null);};});}).catch(function(){return null;});}
function faPut(k,b){return faDb().then(function(d){return new Promise(function(ok,bad){var t=d.transaction('f','readwrite');t.objectStore('f').put(b,k);t.oncomplete=function(){ok();};t.onerror=function(){bad(t.error);};});});}
function faDel(k){return faDb().then(function(d){return new Promise(function(ok){var t=d.transaction('f','readwrite');t.objectStore('f').delete(k);t.oncomplete=function(){ok();};t.onerror=function(){ok();};});}).catch(function(){});}
function faUrl(b){return URL.createObjectURL(b);}
function faAdd(err){return '<p class="small muted">On match day: open the FA Full Time matchday team sheet, download the PDF, then pick it here from your Files or Downloads. It stays on this phone only, and it is removed when you sign out.</p>'+(err?'<p class="small" style="color:#ff8a8a">'+esc(err)+'</p>':'')+'<label class="btn pri block" style="text-align:center">Add the PDF<input type="file" id="fapdf" accept="application/pdf,.pdf" style="display:none"></label>';}
function faBox(url){return '<iframe title="FA team sheet" src="'+url+'" style="width:100%;height:78vh;border:0;border-radius:10px;background:#fff"></iframe><a class="btn pri block" style="margin-top:8px" target="_blank" rel="noopener" href="'+url+'">Open full screen</a><div class="row wrap2" style="margin-top:8px"><label class="btn grow" style="text-align:center">Replace<input type="file" id="fapdf" accept="application/pdf,.pdf" style="display:none"></label><button class="btn grow" data-act="faRemove">Remove</button></div><p class="small muted" style="margin-top:8px">Coaches only. This is the official sheet from the FA. Show it to the referee and the other manager.</p>';}
function faLoad(id){FAID=id;if(FAP[id]!==undefined)return;FAP[id]=null;faGet('m:'+id).then(function(b){if(b){FAP[id]=faUrl(b);if(FAID===id&&view.tab==='fa'&&!view.mid)render(true);}});}
document.addEventListener('change',function(e){var t=e.target;if(!t||t.id!=='fapdf')return;var f=t.files&&t.files[0],m=faMatch(),box=document.getElementById('fapdfbox');if(!f||!m)return;
 if(!(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name))){if(box)box.innerHTML=faAdd('That is not a PDF. Pick the team sheet PDF.');return;}
 if(f.size>15*1024*1024){if(box)box.innerHTML=faAdd('That file is too big.');return;}
 faPut('m:'+m.id,f).then(function(){if(FAP[m.id])URL.revokeObjectURL(FAP[m.id]);FAP[m.id]=faUrl(f);view.faApp=false;render(true);toast('Team sheet added');}).catch(function(){if(box)box.innerHTML=faAdd('Could not save it on this phone. Try again.');});});
function vFA(m){return sqPdfCard(m);}

/* ---------- role cards (P0): coach writes a short brief per shirt, players read it once published ---------- */
var RC_OUT={GK:'Be the sweeper. Read the ball over the top and come out early.',CB:'Stay goal side, delay, win the first contact. Never step together with the next centre back.',LB:'Show them outside. Drop to the line with the back three.',RB:'Show them outside. Drop to the line with the back three.',LWB:'Drop onto the line. Show them outside. Do not dive in.',RWB:'Drop onto the line. Show them outside. Do not dive in.',CDM:'Screen in front of the back line. Pick up the runner from deep.',CM:'Stay tight. Press the first pass out. Keep the shape short.',CAM:'Press the first pass. Stay close to the nearest midfielder.',RM:'Track back to make the bank. Show them wide.',LM:'Track back to make the bank. Show them wide.',RW:'Squeeze the full back. Cut the pass back inside.',LW:'Squeeze the full back. Cut the pass back inside.',ST:'Press the middle centre back. Screen the pass into midfield.'};
var RC_CUE={GK:'First pass forward or wide. Never a lazy one across the box.',CB:'Talk before it arrives. Head up, play through the first line.',LB:'Wait for the ball to be ready, then go.',RB:'Wait for the ball to be ready, then go.',LWB:'High and wide. Early delivery.',RWB:'High and wide. Early delivery.',CDM:'Receive on the half turn. Set the tempo.',CM:'Show on the half turn, then move.',CAM:'Find the pocket between their lines.',RM:'Stay wide. Arrive late in the box.',LM:'Stay wide. Arrive late in the box.',RW:'Run in behind. Far post when it comes in.',LW:'Run in behind. Far post when it comes in.',ST:'Pin the centre backs. Spin on the second pass.'};
function rcDef(pos){return {pos:pos,inp:ROLE_DEF[pos]||'',out:RC_OUT[pos]||'Get back behind the ball and stay compact.',cue:RC_CUE[pos]||'Head up. Decide early.',trig:'Press when it goes back or goes wide. Nobody presses alone.'};}
function rcCards(m){var out={};slotsOf(m).forEach(function(s){var pid=m.lineup[s.k],p=pid&&P(pid);if(!p||!p.num)return;var old=(m.rc&&m.rc.cards&&m.rc.cards[String(p.num)])||null;out[String(p.num)]=old&&old.pos===s.pos?old:rcDef(s.pos);});return out;}
function rcCard(m){var cs=rcCards(m),ks=Object.keys(cs),pub=!!(m.rc&&m.rc.pub);
 var h='<div class="card" style="border-color:#4ADE80"><h3 style="margin-top:0">Role cards for the players</h3><p class="small muted">One short brief per shirt. Players see only their own, by number, once you publish. Edit anything first.</p>';
 if(!ks.length)return h+'<p class="small">Pick your starting 11 first, then the cards appear here.</p></div>';
 if(pub)h+='<p class="small" style="color:var(--good)">Published. Players can see their card now.</p>';
 h+=slotsOf(m).map(function(s){var pid=m.lineup[s.k],p=pid&&P(pid);if(!p||!p.num)return '';var c=cs[String(p.num)];
  return '<details class="card" style="margin:8px 0"><summary style="cursor:pointer;font-weight:700">'+esc(p.num)+' '+esc(shortName(p))+' &middot; '+esc(s.k)+'</summary>'+[['inp','With the ball'],['out','Without the ball'],['cue','One cue'],['trig','Press trigger']].map(function(f){return '<label>'+f[1]+'</label><textarea rows="2" data-rc="'+esc(p.num)+'|'+f[0]+'">'+esc(c[f[0]])+'</textarea>';}).join('')+'</details>';}).join('');
 h+='<div class="row wrap2"><button class="btn grow" data-act="rcFill">Reset to our defaults</button><button class="btn pri grow" data-act="rcPub">'+(pub?'Update and keep published':'Publish to players')+'</button>'+(pub?'<button class="btn grow" data-act="rcDown">Take down</button>':'')+'</div><p class="small muted" id="rcst"></p></div>';return h;}
function rcRead(m){var cs=rcCards(m);document.querySelectorAll('[data-rc]').forEach(function(t){var p=t.dataset.rc.split('|');if(cs[p[0]])cs[p[0]][p[1]]=t.value.trim().slice(0,200);});return cs;}
document.addEventListener('change',function(e){var t=e.target,m=cur();if(m&&t.dataset&&t.dataset.rc){m.rc=m.rc||{pub:false,cards:{}};m.rc.cards=rcRead(m);saveM(m);}});

/* ---------- P1: full time marks to needs to Plan ---------- */
var FMK=[['tec','Technical'],['phy','Physical'],['psy','Psychological'],['soc','Social'],['eff','Effort']];
var FMTIP={tec:'Receive and turn under pressure. Small sides, more space or a bounce player for the lads who need it.',phy:'Short sharp transitions with full recovery. Check maturation before adding sprints.',psy:'Competitive game with a consequence, then a reset routine after a mistake.',soc:'A rule that only works if they talk, and a captain who changes each practice.',eff:'Score the recoveries and the counter press, not just the goals.'};
var FMD=(function(){try{return JSON.parse(localStorage.getItem('tl.fm'))||{};}catch(e){return {};}})();
function loadFm(force){if(!CODE)return;if(!force&&FMD.at&&now()-FMD.at<60000)return;FMD.at=now();call('fm.list').then(function(d){FMD.rows=(d&&d.rows)||[];try{localStorage.setItem('tl.fm',JSON.stringify(FMD));}catch(e){}if(view.tab==='sb'||view.tab==='plan'||view.mid)render(true);}).catch(function(){});}
function fmDone(){return Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return m&&!m.deleted&&m.status==='done';}).sort(function(a,b){return a.date<b.date?1:-1;}).slice(0,3);}
function fmAvg(){var ms=fmDone(),ids={};ms.forEach(function(m){ids[m.id]=1;});var A={};FMK.forEach(function(k){A[k[0]]={c:[],s:[]};});
 ms.forEach(function(m){var cm=m.cm||{};for(var pid in cm){for(var w in cm[pid]){FMK.forEach(function(k){var v=+cm[pid][w][k[0]];if(v)A[k[0]].c.push(v);});}}});
 (FMD.rows||[]).forEach(function(r){if(!ids[r.mid])return;FMK.forEach(function(k){var v=+r.m[k[0]];if(v)A[k[0]].s.push(v);});});
 var av=function(a){return a.length?a.reduce(function(x,y){return x+y;},0)/a.length:null;};
 return FMK.map(function(k){var c=av(A[k[0]].c),s=av(A[k[0]].s),all=A[k[0]].c.concat(A[k[0]].s);return {k:k[0],n:k[1],c:c,s:s,v:av(all),cnt:all.length};}).filter(function(x){return x.cnt>0;}).sort(function(a,b){return a.v-b.v;});}
function fmPlayer(p){var ms=fmDone(),ids={},a={};ms.forEach(function(m){ids[m.id]=1;var c=(m.cm||{})[p.id];if(c)for(var w in c)FMK.forEach(function(k){if(+c[w][k[0]])(a[k[0]]=a[k[0]]||[]).push(+c[w][k[0]]);});});
 (FMD.rows||[]).forEach(function(r){if(r.pid===p.id&&ids[r.mid])FMK.forEach(function(k){if(+r.m[k[0]])(a[k[0]]=a[k[0]]||[]).push(+r.m[k[0]]);});});
 var out=[];for(var k in a){out.push({k:k,v:a[k].reduce(function(x,y){return x+y;},0)/a[k].length});}return out.sort(function(x,y){return x.v-y.v;});}
function fmBrief(){var l=fmAvg().filter(function(x){return x.v<3.6;}).slice(0,2);if(!l.length)return '';return 'Match marks (last three games, four corners, squad level only): lowest are '+l.map(function(x){return x.n+' '+x.v.toFixed(1);}).join(' and ')+'. Build the practices to stretch these without singling anyone out.';}
function fmNeeds(){loadFm();var l=fmAvg(),pl=planDraft(),ms=fmDone();
 var h='<div class="card" style="border-color:#4ADE80"><h3 style="margin-top:0">Needs from match marks</h3><p class="small muted">Player self marks plus yours and Deano\'s, last three games. Coaches only. Nothing goes to families until you confirm.</p>';
 if(!l.length)return h+'<p class="small muted">No marks yet. After full time, players mark themselves in the app and you mark them on the Full time page.</p><button class="btn block" data-act="fmPull">Pull in player marks</button></div>';
 h+='<div class="list">'+l.map(function(x){return '<div class="it"><div class="grow small"><b>'+esc(x.n)+'</b> '+x.v.toFixed(1)+' of 5<br><span class="muted">'+(x.s!=null?'players '+x.s.toFixed(1):'')+(x.s!=null&&x.c!=null?', ':'')+(x.c!=null?'coaches '+x.c.toFixed(1):'')+'</span>'+(x.v<3.6?'<br>'+esc(FMTIP[x.k]):'')+'</div></div>';}).join('')+'</div>';
 h+='<label class="small" style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" data-act="fmTog" '+(pl.useMarks===false?'':'checked')+'> Include in the session brief</label>';
 h+='<div class="row wrap2" style="margin-top:8px"><button class="btn grow" data-act="fmPull">Refresh player marks</button><button class="btn pri grow" data-act="fmConfirm">Confirm work ons for players</button></div>'+((S.settings.workonAt)?'<p class="small muted">Last confirmed '+new Date(S.settings.workonAt).toLocaleDateString('en-GB')+'. Players see up to three work ons, no scores.</p>':'')+'</div>';return h;}
function fmCoachCard(m){var who0=who()||'Coach',ps=plist(true).filter(function(p){return m.stints&&m.stints[p.id]&&m.stints[p.id].length;}),cm=m.cm||{};
 var h='<div class="card"><h3 style="margin-top:0">Coach marks ('+esc(who0)+')</h3><p class="small muted">Technical, Physical, Psychological, Social, Effort, 1 to 5. Private to you and Deano. Takes two minutes. Leave blank if you did not see enough.</p>';
 h+=ps.map(function(p){var c=(cm[p.id]||{})[who0]||{};return '<details class="card" style="margin:6px 0"><summary style="cursor:pointer;font-weight:700">'+esc(p.num||'')+' '+esc(shortName(p))+'</summary><div class="row" style="flex-wrap:wrap">'+FMK.map(function(k){return '<div style="flex:1 1 90px"><label class="small">'+k[1]+'</label><select data-fmk="'+p.id+'|'+k[0]+'"><option value="">-</option>'+[1,2,3,4,5].map(function(n){return '<option'+(+c[k[0]]===n?' selected':'')+'>'+n+'</option>';}).join('')+'</select></div>';}).join('')+'</div></details>';}).join('');
 return h+'</div>';}
document.addEventListener('change',function(e){var t=e.target,m=cur();if(!m||!t.dataset||!t.dataset.fmk)return;var q=t.dataset.fmk.split('|'),w=who()||'Coach';m.cm=m.cm||{};var o=(m.cm[q[0]]=m.cm[q[0]]||{});o=(o[w]=o[w]||{});if(t.value)o[q[1]]=+t.value;else delete o[q[1]];saveM(m);});

/* ---------- P2: profile photo approval queue (fail closed) ---------- */
var PQ={rows:[],at:0};
function pqLoad(force){if(!CODE)return;if(!force&&now()-PQ.at<30000)return;PQ.at=now();call('photo.q.list').then(function(d){PQ.rows=(d&&d.rows)||[];render(true);}).catch(function(){});}
function pqCard(){pqLoad();if(!PQ.rows.length)return '';return '<div class="card" style="border-color:#FFB81C"><h3 style="margin-top:0">Photos to approve ('+PQ.rows.length+')</h3><p class="small muted">Family uploads wait here. Nothing shows until you approve it. Reject anything that is not a clear, suitable picture of the player in kit or casual clothes.</p>'+PQ.rows.map(function(r){return '<div class="it" style="cursor:default;flex-wrap:wrap"><img src="'+esc(r.dataUrl)+'" alt="" style="width:84px;height:84px;object-fit:cover;border-radius:10px"><div class="grow small"><b>'+esc(r.num?'#'+r.num+' ':'')+esc(r.name)+'</b></div><button class="btn sm pri" data-act="pqOk" data-id="'+esc(r.id)+'">Approve</button><button class="btn sm bad" data-act="pqNo" data-id="'+esc(r.id)+'">Reject</button></div>';}).join('')+'</div>';}
function role(pos){return (S.settings.roles&&S.settings.roles[pos])||ROLE_DEF[pos]||'';}

function mdStrip(m){var d=chkState(),h='<div class="mdstk"><button class="btn block" data-act="mdSheet">'+(view.mdsh?'Close alerts and checklist':'Alerts and checklist')+'</button></div>';if(!view.mdsh)return h;return h+'<div class="card"><h3 style="margin-top:0">Match day alerts</h3><div class="row wrap2"><button class="btn sm pri" data-act="mdPush" data-k="ko" data-id="'+m.id+'">Kick off reminder</button><button class="btn sm pri" data-act="mdPush" data-k="team" data-id="'+m.id+'">Team is up</button><button class="btn sm" data-act="mdPush" data-k="late" data-id="'+m.id+'">Running late</button><button class="btn sm" data-act="mdPush" data-k="change" data-id="'+m.id+'">Time or pitch change</button><button class="btn sm" data-act="mdPush" data-k="cancel" data-id="'+m.id+'">Postponed</button><button class="btn sm" data-act="mdPush" data-k="ft" data-id="'+m.id+'">Full time</button></div><p id="mdst" class="small muted" role="status"></p><h3>Checklist</h3>'+CHK.map(function(t,i){return '<label class="chk" style="display:flex;gap:10px;align-items:center;min-height:44px"><input type="checkbox" style="width:24px;height:24px;min-height:24px" data-chk="'+i+'"'+(d['k'+i]?' checked':'')+'> '+esc(t)+'</label>';}).join('')+'</div>';}
function vLive(m){
 var t=msec(m),sc=score(m),total=m.half*60*2,target=m.half*60;
 var h=(window.tlCoachMatchday?tlCoachMatchday():'')+mdStrip(m)+'<div class="card"><div class="score"><div><div class="small muted">'+(m.ha==='H'?'Latics':esc(m.opp||'Opp'))+'</div><div class="big">'+(m.ha==='H'?sc[0]:sc[1])+'</div></div><div style="text-align:center"><div class="clock" id="clk">'+fmt(t)+'</div><div class="small muted">'+(m.status==='ht'?'Half time':(m.period===1?'First half':'Second half'))+'</div></div><div style="text-align:right"><div class="small muted">'+(m.ha==='H'?esc(m.opp||'Opp'):'Latics')+'</div><div class="big">'+(m.ha==='H'?sc[1]:sc[0])+'</div></div></div>';
 h+='<div class="row wrap2" style="margin-top:10px">';
 if(m.status==='ht')h+='<button class="btn pri grow" data-act="second">Start second half</button>';
 else{h+=(m.clock.running?'<button class="btn grow" data-act="pause">Pause clock</button>':'<button class="btn pri grow" data-act="resume">Resume clock</button>');
  if(m.period===1)h+='<button class="btn grow" data-act="ht">Half time</button>';
  h+='<button class="btn bad grow" data-act="full">Full time</button>';}
 h+='</div></div>';
 h+=mdLive(m,t);
 h+=ccBtn(m);h+='<div class="seg" style="margin:10px 0"><button class="'+(sel.mode==='sub'?'on':'')+'" data-act="mode" data-v="sub">Substitution</button><button class="'+(sel.mode==='swap'?'on':'')+'" data-act="mode" data-v="swap">Swap positions</button></div>';
 h+='<p class="small muted" style="margin:0 0 8px">'+(sel.mode==='sub'?'Tap who is coming off and who is coming on. Green rings show good fits.':'Tap two players on the pitch to swap their positions.')+'</p>';
 h+=pitchHTML(m,'live',t);
 var bench=benchOf(m).sort(function(a,b){return mins(m,a.id,t)-mins(m,b.id,t);});
 h+='<div class="card"><h3>Bench</h3><div class="bench">'+bench.map(function(p){var mm=mins(m,p.id,t),been=everOn(m,p.id);var pc=Math.min(100,Math.round(mm/target*100));return '<button class="bp'+(sel.on===p.id?' sel':'')+(been?' off':'')+'" data-act="bench" data-id="'+p.id+'"><div class="t"><span class="num">'+esc(p.num||'')+'</span>'+esc(shortName(p))+'</div><div class="small muted"><span data-mins="'+p.id+'">'+Math.floor(mm/60)+"'</span> played"+(been?' · been on':'')+'</div><div class="bar"><i class="'+(pc<50?'low':'')+'" style="width:'+pc+'%"></i></div></button>';}).join('')+(bench.length?'':'<p class="muted">Nobody on the bench.</p>')+'</div></div>';
 var onP=Object.keys(m.lineup).map(function(k){return P(m.lineup[k]);}).filter(Boolean);
 h+='<div class="card"><h3>Playing time against half the match</h3>'+onP.concat(bench).sort(function(a,b){return mins(m,a.id,t)-mins(m,b.id,t);}).map(function(p){var mm=mins(m,p.id,t),pc=Math.min(100,Math.round(mm/target*100));return '<div class="row small" style="margin:4px 0"><span style="width:84px">'+esc(shortName(p))+'</span><div class="bar grow"><i class="'+(pc<50?'low':'')+'" data-bar="'+p.id+'" style="width:'+pc+'%"></i></div><span style="width:34px;text-align:right" data-mins="'+p.id+'">'+Math.floor(mm/60)+"'</span></div>";}).join('')+'</div>';
 h+='<div class="row wrap2"><button class="btn pri grow" data-act="goal">Goal</button><button class="btn grow" data-act="ga">Goal against</button><button class="btn grow" data-act="card">Card</button><button class="btn grow" data-act="note">Note</button></div>';
 h+='<div class="card"><h3>Match log</h3>'+(m.events.length?m.events.slice().reverse().slice(0,8).map(function(e){return '<div class="ev"><span class="tm">'+Math.floor(e.t/60)+"'"+'</span><span>'+evText(m,e)+'</span></div>';}).join(''):'<p class="muted">Nothing yet.</p>')+(m.events.length>1?'<p><button class="btn sm" data-act="undo">Undo last</button></p>':'')+'</div>';
 return h;
}
/* ---------- r114 Matchday: pick team, start match, clock with half time, sub options. Coach phone only, works offline. ---------- */
function mdToday(){var td=isoToday();return Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return m&&!m.deleted&&!m.pp&&m.date===td&&m.status!=='done';}).sort(function(a,b){return String(a.ko||'').localeCompare(String(b.ko||''));})[0]||null;}
function mdRating(pid){var r=[];Object.keys(S.matches).forEach(function(k){var m=S.matches[k];if(m&&!m.deleted&&m.ratings&&m.ratings[pid])r.push(Number(m.ratings[pid]));});return r.length?r.reduce(function(a,b){return a+b;},0)/r.length:0;}
function mdCtx(m,t){var on=slotsOf(m).filter(function(s){return m.lineup[s.k];}).map(function(s){return {slot:s.k,pos:s.pos,pid:m.lineup[s.k]};});
 return {half:Number(m.half)||35,t:t,period:m.period||1,status:m.status,onPitch:on,bench:benchOf(m).map(function(p){return p.id;}),mins:function(id){return mins(m,id,t);},fit:fit,pos:effPos,P:P,short:shortName,q:m.mdq||{},score:score(m),squad:availPlayers(m).length,rating:mdRating};}
function mdKey(m,t){if(!window.TLSubs)return '';var half=Number(m.half)||35,o=TLSubs.open(half,t,m.status,m.period||1,m.subw||{}).map(function(w){return w.id;}).join(',');return o+'|'+(m.status==='live'&&m.period===1&&t>=half*60?'ht':'')+(m.status==='live'&&m.period===2&&t>=half*120?'ft':'');}
function mdSteps(m,filled,inCount){var ok=filled===11;
 return '<div class="card md-steps" id="md-steps"><div class="small muted" style="font-weight:700;letter-spacing:.4px">MATCHDAY</div><h2 style="margin:4px 0 2px">'+(m.ha==='A'?'at ':'v ')+esc(m.opp||'Opponent TBC')+'</h2><div class="small muted">Kick off '+esc(m.ko||'TBC')+' · '+(Number(m.half)||35)*2+' minutes, '+(Number(m.half)||35)+' each way</div>'+'<p class="small" id="wk-kitline"><b>Kit:</b> '+esc(kitText(m))+(m.surface?' · Pitch: '+esc(m.surface==='3G'?'3G':m.surface):'')+(m.bring?' · '+esc(m.bring):'')+'</p>'+
  '<ol class="md-ol"><li class="'+(ok?'done':'on')+'"><b>Pick team</b> <span class="small muted">'+filled+' of 11 picked, '+inCount+' available</span></li><li class="'+(ok?'on':'')+'"><b>Start match</b> <span class="small muted">clock, half time and sub options</span></li></ol>'+
  '<div class="row wrap2"><button class="btn grow" data-act="suggest">Suggest a starting 11</button><button class="btn grow'+(ok?' pri':'')+'" data-act="start">Start match</button></div></div>';}
function mdLive(m,t){if(m.status!=='live'&&m.status!=='ht')return '';var half=Number(m.half)||35,h='';view.mdKey=mdKey(m,t);view.mdOpts=view.mdOpts||{};
 if(m.status==='live'&&m.period===1&&t>=half*60)h+='<div class="banner" id="md-htb"><span class="grow"><b>'+half+' minutes played.</b> Half time when the referee blows.</span><button class="btn sm pri" data-act="ht">Half time</button></div>';
 if(m.status==='live'&&m.period===2&&t>=half*120)h+='<div class="banner" id="md-ftb"><span class="grow"><b>'+half*2+' minutes played.</b> Full time when the referee blows.</span><button class="btn sm bad" data-act="full">Full time</button></div>';
 var q=m.mdq||{},kn=Object.keys(q.p||{}).filter(function(id){return q.p[id].v==='knock'&&slotOfPlayer(m,id);});
 if(kn.length)h+='<div class="banner" style="background:#5a1a2a;border-color:#a33;color:#ffd4dc"><span class="grow"><b>Knock:</b> '+kn.map(function(id){return esc(shortName(P(id)));}).join(', ')+'. Take him off and check him. Any knock to the head: use Head injury. If in doubt, sit them out.</span></div>';
 if(!window.TLSubs)return h;
 var ws=TLSubs.open(half,t,m.status,m.period||1,m.subw||{});
 ws.forEach(function(w){var r=TLSubs.plan(mdCtx(m,t));view.mdOpts[w.id]=r.opts;
  h+='<div class="card md-sub" id="md-sub-'+w.id+'"><div class="small muted" style="font-weight:700;letter-spacing:.4px">SUB OPTIONS</div><h3 style="margin:4px 0">Changes for '+w.label+'</h3><p class="small muted">'+(w.ht?'Make these at the half time whistle.':(w.fromHT?'Ready for '+w.label+'. Have a word with the subs at half time so they are warm.':'Planned change at '+w.label+'. Tell the subs now so they can warm up.'))+' Outfield fair share is about '+r.fair+" minutes each. The keeper is counted on his own. At least half the game is "+r.floor+"'. You decide. Tap Yes, or tap a player to bring off and a sub to bring on. Nothing changes until you tap.</p>";
  if(!r.opts.length)h+='<p class="small">No change fits the rules right now: nobody on the bench has nominated a position where it keeps the level the same or better.</p>';
  r.opts.forEach(function(o,i){var L='ABC'.charAt(i);
   h+='<div class="md-opt" data-key="'+o.key+'"><div class="row" style="align-items:center"><b class="grow">Option '+L+': '+esc(o.title)+'</b><span class="tag">'+(o.ch.length?o.ch.length+(o.ch.length===1?' change':' changes'):'No change')+'</span></div>'+
    (o.ch.length?'<div class="md-ch">'+o.ch.map(function(x){var a=P(x.off),b=P(x.on);return '<div class="small"><span class="tag bad">Off</span> '+esc((a.num?'#'+a.num+' ':'')+shortName(a))+' <span class="muted">'+Math.floor(mins(m,x.off,t)/60)+"'</span> <span class=\"tag good\">On</span> "+esc((b.num?'#'+b.num+' ':'')+shortName(b))+' <span class="muted">'+Math.floor(mins(m,x.on,t)/60)+"'</span> at <b>"+esc(x.slot)+'</b></div>';}).join('')+'</div>':'')+
    '<p class="small" style="margin:6px 0">'+o.why.map(esc).join(' ')+'</p>'+(o.ch.length?(o.key==='fair'?'<button class="btn pri block" id="wk-sub-yes" data-act="mdYes" data-w="'+w.id+'" data-i="'+i+'">Yes</button>':'<button class="btn sm pri" data-act="mdUse" data-w="'+w.id+'" data-i="'+i+'">Use option '+L+'</button>'):'')+'</div>';});
  if(r.stuck.length)h+='<p class="small muted">'+r.stuck.map(function(x){return esc(x.why);}).join(' ')+'</p>';
  h+='<div class="row wrap2" style="margin-top:6px"><button class="btn sm grow" data-act="mdSkip" data-w="'+w.id+'">No changes this time</button><button class="btn sm grow" data-act="mdQ">Quick check first</button></div></div>';});
 if(!ws.length&&m.status==='live'){var nx=TLSubs.next(half,t,m.status,m.period||1,m.subw||{});if(nx)h+='<p class="small muted" id="md-next" style="margin:8px 2px">Next planned change: <b>'+nx.label+'</b>. Options show from '+(nx.fromHT?'the half time whistle':nx.from+"'")+'.</p>';}
 h+=mdQCard(m,ws.length>0);
 return h;}
function mdQCard(m,hot){var q=m.mdq||{},pp=q.p||{},oo=q.o||{},F=TLSubs.FORM,O=TLSubs.OPP,open=view.mdqOpen!=null?view.mdqOpen:hot;
 var on=slotsOf(m).filter(function(s){return m.lineup[s.k];});
 return '<details class="card md-q" id="md-q"'+(open?' open':'')+'><summary style="cursor:pointer;font-weight:700" data-act="mdQToggle">Quick check: how is it going?</summary><p class="small muted">Tap what you see. The sub options use it. Coaches only, never shown to players or parents. Tap again to clear.</p>'+
  '<h4 style="margin:10px 0 4px">Our players</h4>'+on.map(function(s){var pid=m.lineup[s.k],p=P(pid),v=(pp[pid]||{}).v||'';return '<div class="md-qr"><span class="md-qn"><b>'+esc(s.k)+'</b> '+esc(shortName(p))+'</span><span class="chips">'+Object.keys(F).map(function(k){return '<button class="chip'+(v===k?' on':'')+'" data-act="mdqP" data-id="'+pid+'" data-v="'+k+'">'+F[k].n+'</button>';}).join('')+'</span></div>';}).join('')+
  '<h4 style="margin:12px 0 4px">Their team</h4><div class="chips">'+Object.keys(O).map(function(k){return '<button class="chip'+(oo[k]?' on':'')+'" data-act="mdqO" data-v="'+k+'">'+O[k].n+'</button>';}).join('')+'</div></details>';}
function mdDo(m,ch,wid){var done=0;ch.forEach(function(x){if(slotOfPlayer(m,x.off)===x.slot&&!slotOfPlayer(m,x.on)&&m.avail[x.on]!==false){doSub(m,x.off,x.on);done++;}});(m.subw=m.subw||{})[wid]='done';saveM(m);return done;}
/* ---------- r114: comments from players and parents. Coaches only. Remove hides it from the sender too; Delete erases it. ---------- */
function cmtLoad(force){if(!CODE||view.cmtBusy||API.indexOf('__'+'API__')>-1)return;if(!force&&view.cmtAt&&now()-view.cmtAt<60000)return;view.cmtBusy=1;view.cmtAt=now();
 call('cmt.list').then(function(d){view.cmtBusy=0;var was=JSON.stringify(cmtRows())+view.cmtNa;view.cmtNa=false;view.cmts=(d&&d.rows)||[];lsSet('tl.cmts',JSON.stringify(view.cmts));if(was!==JSON.stringify(view.cmts)+false)cmtPatch();}).catch(function(e){view.cmtBusy=0;if(/unknown/i.test(e.message)&&!view.cmtNa){view.cmtNa=true;cmtPatch();}});}
/* Swap only the comments card, so a background load never redraws the page under the coach (share boxes, typing). */
function cmtPatch(){var c=document.getElementById('cmt-card'),m=view.mid&&S.matches[view.mid];if(c&&m){var t=document.createElement('div');t.innerHTML=cmtCard(m);if(t.firstChild)c.replaceWith(t.firstChild);}}
function cmtRows(){if(!view.cmts){try{view.cmts=JSON.parse(lsGet('tl.cmts')||'[]')||[];}catch(e){view.cmts=[];}}return view.cmts;}
function cmtOppKey(s){return String(s||'').toLowerCase().replace(/\b(fc|afc|jfc|u\d+|under \d+|juniors?|blues?|reds?|whites?)\b/g,'').replace(/[^a-z]/g,'');}
function cmtRow(r){var rm=r.status==='removed';return '<div class="it" style="cursor:default;flex-wrap:wrap'+(rm?';opacity:.6':'')+'"><div class="grow small"><span class="tag">'+(r.kind==='opp'?'Opposition':'Game')+'</span> '+(rm?'<span class="tag bad">Removed</span> ':'')+'<b>'+esc(r.who||'')+'</b> <span class="muted">'+esc(r.at?new Date(r.at).toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'')+'</span><div style="margin-top:4px;white-space:pre-wrap">'+esc(r.text)+'</div></div><div class="row" style="width:100%;margin-top:6px;gap:6px">'+(rm?'<button class="btn sm" data-act="cmtSet" data-id="'+esc(r.id)+'" data-st="new">Put back</button>':'<button class="btn sm" data-act="cmtSet" data-id="'+esc(r.id)+'" data-st="removed">Remove</button>')+'<button class="btn sm bad" data-act="cmtDel" data-id="'+esc(r.id)+'">Delete</button></div></div>';}
function cmtCard(m){cmtLoad();var rows=cmtRows().filter(function(r){return r.mid===m.id;});
 var h='<div class="card" id="cmt-card"><h3 style="margin-top:0">Comments from players and parents <span class="small muted">coaches only</span></h3><p class="small muted">From the After the game card on their Home. Only you and Deano see these. Nobody else, and no replies go back. Remove hides one, Delete erases it.</p>';
 if(view.cmtNa)return h+'<p class="small">Comments need the backend update (see the steps in the PR). Families can still write them. They wait on their phones and send once it is switched on.</p></div>';
 return h+(rows.length?'<div class="list">'+rows.map(cmtRow).join('')+'</div>':'<p class="small muted">None yet.</p>')+'</div>';}
function cmtOppHtml(m){var k=cmtOppKey(m.opp);if(!k)return '';var rows=cmtRows().filter(function(r){return r.kind==='opp'&&cmtOppKey(r.opp)===k&&r.status!=='removed';});if(!rows.length)return '';
 return '<h4 style="margin:12px 0 4px">From players and parents ('+rows.length+')</h4><p class="small muted">Coaches only. Never shown to families.</p><div class="list">'+rows.map(cmtRow).join('')+'</div>';}
/* ---------- r114: coaches edit media and clip titles. Until the backend update is in, the new title waits on this phone and is tried again. ---------- */
function ttlQ(){try{return JSON.parse(lsGet('tl.titleq')||'{}')||{};}catch(e){return {};}}
function ttlQSet(o){lsSet('tl.titleq',JSON.stringify(o));}
function ttlShow(k,id,t){var q=ttlQ()[k+':'+id];return q?q:t;}
function ttlWait(k,id){return ttlQ()[k+':'+id]?' <span class="tag warn">Saved on this phone, waiting for the update</span>':'';}
function ttlSend(k,id,t){return call(k==='clip'?'clip.title':'media.title',{id:id,title:t});}
function ttlFlush(){var q=ttlQ(),ks=Object.keys(q);if(!ks.length||view.ttlBusy)return;view.ttlBusy=1;var left=ks.length;ks.forEach(function(key){var p=key.split(':');ttlSend(p[0],p.slice(1).join(':'),q[key]).then(function(){var o=ttlQ();delete o[key];ttlQSet(o);}).catch(function(){}).then(function(){if(--left===0){view.ttlBusy=0;}});});}
/* ---------- r114: quick share pack. Shares inside Touchline (the player profile feed) by default. Nothing goes to WhatsApp, email or the club website. ---------- */
function packItems(){var out=[],nm=nextMatch();
 (view.hub.clips||[]).filter(function(c){return c.status==='live'&&c.kind==='drill';}).slice(0,8).forEach(function(c){out.push({g:'Training films',k:'clip:'+c.id,t:ttlShow('clip',c.id,c.title),u:window.TLShare?TLShare.clipDeepLink(c.id,'parents'):'',kind:'clip'});});
 if(nm&&nm.rc&&nm.rc.pub)out.push({g:'Role cards',k:'rc:'+nm.id,t:'Role cards v '+(nm.opp||'Saturday'),u:'',kind:'note',note:'Your role card for '+(nm.opp||'Saturday')+' is on your page. Read it before the game.'});
 (S.settings.short||[]).map(resByKey).filter(function(r){return r&&r.v&&/^https:\/\//.test(r.v);}).slice(0,8).forEach(function(r){out.push({g:'Helpful videos',k:'res:'+resKey(r),t:r.t,u:r.v,kind:'link'});});
 var seen={};Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&(m.scout||[]).length;}).sort(function(a,b){return a.date<b.date?1:-1;}).forEach(function(m){var k=oppKey(m);if(!k||seen[k])return;seen[k]=1;if(Object.keys(seen).length>6)return;
  out.push({g:'Old scouting reports',k:'sc:'+m.id,t:'What we know about '+(m.opp||'them'),u:'',kind:'note',scout:1,note:(m.scout||[]).slice(0,6).map(function(n){return (SCT[n.tag]||'Note')+': '+n.txt;}).join('\n')});});
 return out;}
function packCard(){var it=packItems(),sel=view.pack=view.pack||{},n=Object.keys(sel).filter(function(k){return sel[k];}).length,gs=['Training films','Role cards','Helpful videos','Old scouting reports'];
 var h='<div class="card" id="pack-card"><h3 style="margin-top:0">Quick share pack</h3><p class="small muted">Tick what the players need and send it to their profiles inside Touchline. Parents see it on the same page. Nothing goes outside the app.</p>';
 gs.forEach(function(g){var L=it.filter(function(x){return x.g===g;});h+='<h4 style="margin:10px 0 4px">'+g+'</h4>'+(L.length?'<div class="chips">'+L.map(function(x){return '<button class="chip'+(sel[x.k]?' on':'')+'" data-act="packTog" data-k="'+esc(x.k)+'">'+esc(x.t)+'</button>';}).join('')+'</div>':'<p class="small muted">'+({'Training films':'Publish a training clip in Highlights and it shows here.','Role cards':'Publish role cards for the next game and a reminder shows here.','Helpful videos':'Star a video in Resources and it shows here.','Old scouting reports':'Add scouting notes after a game and they show here.'})[g]+'</p>');});
 h+='<p class="small muted">Scouting reports go only as your own notes, and you check every line before it goes. Notes from parents and players about the opposition are never included.</p>';
 return h+'<button class="btn pri block" data-act="packGo"'+(n?'':' disabled')+'>Send '+(n?n+' ':'')+'to player profiles</button></div>';}
function evText(m,e){var n=function(id){return id&&P(id)?esc(shortName(P(id))):'';};
 switch(e.type){case 'ko':return 'Kick off';case 'ft':return 'Full time';case 'ht':return 'Half time';case 'second':return 'Second half starts';
 case 'goal':return '<b>Goal</b> '+(e.pid?n(e.pid):'(own goal)')+(e.aid?' · assist '+n(e.aid):'');
 case 'ga':return '<b>Goal against</b>'+(e.text?' · '+esc(e.text):'');
 case 'sub':return 'Sub: '+n(e.pid)+' on for '+n(e.aid);
 case 'swap':return 'Swap: '+n(e.pid)+' and '+n(e.aid);
 case 'card':return esc(e.text||'Card')+' '+n(e.pid);
 case 'note':return 'Note'+(e.pid?' ('+n(e.pid)+')':'')+': '+esc(e.text||'');}
 return e.type;}


function vt(){var v=S.settings.vote||(S.settings.vote={motm:{open:false},poty:{open:false}});if(!v.motm)v.motm={open:false};if(!v.poty)v.poty={open:false};return v;}
var VGROUPS=[['parent','Parents'],['player','Players'],['coach','Coaches']];
function groupOf(v){return String(v.voter||'').split(':')[0];}
function tally(kind,key,grp){var c={};(view.votes||[]).forEach(function(v){if(v.kind!==kind||v.key!==key||groupOf(v)!==grp)return;String(v.cand).split(',').forEach(function(id,i){c[id]=(c[id]||0)+(kind==='motm'?1:3-i);});});return Object.keys(c).map(function(id){return {id:id,n:c[id]};}).sort(function(a,b){return b.n-a.n;});}
function ballots(kind,key,grp){return (view.votes||[]).filter(function(v){return v.kind===kind&&v.key===key&&groupOf(v)===grp;}).length;}
function tallyHTML(kind,key){key=kind==='poty'?(vt().poty.season||''):key;if(!view.votes)return '<p class="small muted">Tap Load votes to see the points. Coaches only.</p>';
 var groups=kind==='motm'?VGROUPS.filter(function(g){return g[0]!=='player';}):VGROUPS;
 return groups.map(function(g){var t=tally(kind,key,g[0]);return '<h4 style="margin:12px 0 4px">'+g[1]+' ('+ballots(kind,key,g[0])+' votes in)</h4>'+(t.length?'<table>'+t.map(function(x){return '<tr><td>'+esc(P(x.id)?shortName(P(x.id)):x.id)+'</td><td>'+x.n+(kind==='motm'?(x.n===1?' vote':' votes'):' pts')+'</td></tr>';}).join('')+'</table>':'<p class="small muted">None yet.</p>');}).join('');}
function coachBallot(kind,key){key=kind==='poty'?(vt().poty.season||'season'):key;var mine=((view.votes||[]).filter(function(v){return v.kind===kind&&v.key===key&&v.voter==='coach';})[0]||{}).cand||'';var m=String(mine).split(',');var opts=plist(true).filter(function(p){return p.active!==false;});
 return '<h4 style="margin:12px 0 4px">Coaches vote (you and Deano agree it)</h4>'+(kind==='motm'?[0]:[0,1,2]).map(function(i){return '<select class="cb" style="margin-bottom:6px"><option value="">'+(kind==='motm'?'Man of the match':['1st, 3 points','2nd, 2 points','3rd, 1 point'][i])+'</option>'+opts.map(function(p){return '<option value="'+p.id+'"'+(m[i]===p.id?' selected':'')+'>'+esc(shortName(p))+'</option>';}).join('')+'</select>';}).join('')+'<button class="btn block" data-act="saveCoachVote" data-kind="'+kind+'" data-key="'+esc(key)+'">Save coaches vote</button>';}
function vt(){var v=S.settings.vote||(S.settings.vote={motm:{open:false},poty:{open:false}});if(!v.motm)v.motm={open:false};if(!v.poty)v.poty={open:false};return v;}
function voteCard(kind,title,key,label){var v=vt()[kind],open=v.open&&(kind==='poty'||v.matchId===key);
 var who=kind==='motm'?'Parents and coaches vote.':'Parents, players and coaches vote.';
 return '<div class="card"><h3>'+title+'</h3><p class="small muted">'+who+' '+(kind==='motm'?'Everyone picks one player. Parents see the name and the shirt number.':'Everyone picks a top three: 3 points for first, 2 for second, 1 for third.')+' Parents and players see a holding message until you open it. Right now it is '+(open?'<b>OPEN</b>':'closed')+'.</p><div class="row wrap2"><button class="btn '+(open?'bad':'pri')+' grow" data-act="voteToggle" data-k="'+kind+'" data-key="'+esc(key)+'" data-label="'+esc(label)+'">'+(open?'Close voting':'Open voting')+'</button><button class="btn grow" data-act="loadVotes">Load votes</button></div>'+tallyHTML(kind,key)+(view.votes?coachBallot(kind,key):'')+'</div>'+(kind==='motm'&&window.TLMotm?TLMotm.matchHtml(key):'');}
function summaryText(m){var sc=score(m),us=m.ha==='H'?sc[0]:sc[1],them=m.ha==='H'?sc[1]:sc[0];
 var res=us>them?'WIN':us<them?'DEFEAT':'DRAW';var g={},a={};m.events.forEach(function(e){if(e.type==='goal'){if(e.pid&&P(e.pid))g[e.pid]=(g[e.pid]||0)+1;if(e.aid&&P(e.aid))a[e.aid]=(a[e.aid]||0)+1;}});
 var gs=Object.keys(g).map(function(id){return shortName(P(id))+(g[id]>1?' ('+g[id]+')':'');}),as=Object.keys(a).map(function(id){return shortName(P(id))+(a[id]>1?' ('+a[id]+')':'');});
 var t='Full time: Wigan Junior Latics U15 Blues '+us+'-'+them+' '+(m.opp||'opposition')+' ('+res+')\n'+niceDate(m.date)+', '+(m.comp||'League')+'\n';
 if(gs.length)t+='\nGoals: '+gs.join(', ');if(as.length)t+='\nAssists: '+as.join(', ');
 t+='\n\nThanks to everyone who came and supported. Well done lads.';
 if(m.notes)t+='\n\nFrom the touchline: '+m.notes;
 t+='\n\nMan of the match voting opens in the team app soon.\nTim and Deano';return t;}
function vDone(m){
 var sc=score(m),t=msec(m),played=plist(true).filter(function(p){return m.stints[p.id]&&m.stints[p.id].length;});
 var h='<div class="row" style="margin:6px 0"><button class="btn sm" data-act="back">Back</button><h2 class="grow" style="margin:0;text-align:center">Full time</h2><span></span></div>';
 h+='<div class="card" style="text-align:center"><div class="small muted">'+niceDate(m.date)+' · '+esc(m.comp)+'</div><div style="font-size:30px;font-weight:800;margin:6px 0">Latics '+sc[0]+'-'+sc[1]+' '+esc(m.opp)+'</div></div>';
 h+='<div class="card"><h3>Players</h3><table><tr><th>Player</th><th>Min</th><th>G</th><th>A</th><th>Rating</th></tr>'+played.map(function(p){var g=m.events.filter(function(e){return e.type==='goal'&&e.pid===p.id;}).length,a=m.events.filter(function(e){return e.type==='goal'&&e.aid===p.id;}).length;return '<tr><td>'+esc(p.num||'')+' '+esc(shortName(p))+'</td><td>'+Math.round(mins(m,p.id,t)/60)+'</td><td>'+(g||'')+'</td><td>'+(a||'')+'</td><td><select data-rate="'+p.id+'" style="min-height:36px;width:64px;padding:4px"><option value="">-</option>'+[1,2,3,4,5,6,7,8,9,10].map(function(n){return '<option'+(m.ratings[p.id]==n?' selected':'')+'>'+n+'</option>';}).join('')+'</select></td></tr>';}).join('')+'</table><p class="small muted">Ratings are for coaches only.</p></div>'+cmtCard(m);
 h+=fmCoachCard(m);h+='<div class="card"><h3>Match summary for WhatsApp</h3><textarea id="sumTxt" style="min-height:190px">'+esc(summaryText(m))+'</textarea><button class="btn pri block" style="margin-top:8px" data-act="copySummary">Copy for WhatsApp</button><p class="small muted">Edit it first if you like. Goals and assists come from the match log.</p></div>'+voteCard('motm','Man of the match vote',m.id,'v '+(m.opp||'opposition')+', '+niceDate(m.date));
 h+='<div class="card"><h3>Man of the match (shown to parents and players)</h3><select data-f="motm"><option value="">Not set</option>'+plist(true).map(function(p){return '<option value="'+p.id+'"'+(m.motm===p.id?' selected':'')+'>'+esc(shortName(p))+'</option>';}).join('')+'</select><p class="small muted">Use this for results you add by hand. Votes still work as normal.</p></div>';
 h+=scoutCard(m);h+='<div class="card"><h3>Match notes</h3><textarea data-f="notes" placeholder="What worked, what to carry into Wednesday">'+esc(m.notes)+'</textarea></div>';
 h+='<div class="card"><h3>Match log</h3>'+m.events.map(function(e){return '<div class="ev"><span class="tm">'+Math.floor(e.t/60)+"'"+'</span><span>'+evText(m,e)+'</span></div>';}).join('')+'</div>';
 h+='<button class="btn bad block" data-act="delMatch">Delete this match</button>';
 return h;
}

function vSquad(){
 var all=plist(true);
 var h=intro('Your squad with pictures. Tap a player to add a picture, positions, notes, objectives, FAN number and honours.')+'<div class="row" style="margin:6px 0"><h2 class="grow" style="margin:0">Squad</h2><button class="btn pri" data-act="newPlayer">Add player</button></div><div class="card"><div class="list">';
 h+=all.map(function(p){return '<div class="it" data-act="editPlayer" data-id="'+p.id+'" style="'+(p.active===false?'opacity:.5':'')+'">'+av(p)+'<div class="grow"><b>'+esc(p.num?p.num+'  ':'')+esc(p.name)+(p.cap?' ('+p.cap+')':'')+'</b><div class="small muted">'+((p.pos||[]).join(', ')||'No positions yet')+(p.active===false?' · archived':'')+'</div></div></div>';}).join('')||'<p class="muted">No players yet.</p>';
 return h+'</div></div>';
}
function statsFor(){
 var out={};plist(true).forEach(function(p){out[p.id]={p:p,app:0,start:0,mins:0,g:0,a:0,r:[],mom:0};});
 Object.keys(S.matches).forEach(function(k){var m=S.matches[k];if(m.status==='plan'||m.deleted)return;var t=m.status==='done'?msec(m):msec(m);
  Object.keys(m.stints).forEach(function(pid){var o=out[pid];if(!o)return;var mm=mins(m,pid,t);if(mm>0)o.app++;if(m.stints[pid][0]&&m.stints[pid][0].in===0)o.start++;o.mins+=mm;});
  if(m.motm&&out[m.motm])out[m.motm].mom++;
  m.events.forEach(function(e){if(e.type==='goal'){if(e.pid&&out[e.pid])out[e.pid].g++;if(e.aid&&out[e.aid])out[e.aid].a++;}});
  Object.keys(m.ratings||{}).forEach(function(pid){if(out[pid]&&m.ratings[pid])out[pid].r.push(Number(m.ratings[pid]));});});
 return Object.keys(out).map(function(k){return out[k];});
}
function vStats(){
 if(!view.answers&&!view.ansBusy){view.ansBusy=1;loadAnswers(true).then(function(){render(true);});}var AS=attStats();
 var rows=statsFor().filter(function(r){return r.p.active!==false||r.app>0;}).sort(function(a,b){return b.mins-a.mins;});
 var h=intro('Minutes, goals, assists and ratings. Coaches only. Never shown to parents or players.')+'<h2 style="margin:6px 0">Season</h2><div class="card"><table><tr><th>Player</th><th>App</th><th>Start</th><th>Min</th><th>G</th><th>A</th><th>MOM</th><th>Avg</th><th>Trn</th><th>Trn %</th><th>Said yes</th></tr>'+rows.map(function(r){var t=AS[r.p.id]||{n:0,of:0,my:0,mn:0};var avg=r.r.length?(r.r.reduce(function(a,b){return a+b;},0)/r.r.length).toFixed(1):'';return '<tr><td>'+esc(r.p.num||'')+' '+esc(shortName(r.p))+'</td><td>'+r.app+'</td><td>'+r.start+'</td><td>'+Math.round(r.mins/60)+'</td><td>'+(r.g||'')+'</td><td>'+(r.a||'')+'</td><td>'+(r.mom||'')+'</td><td>'+avg+'</td><td>'+(t.of?t.n:'')+'</td><td>'+(t.of?Math.round(t.n/t.of*100)+'%':'')+'</td><td>'+(t.my||t.mn?t.my+' of '+(t.my+t.mn):'')+'</td></tr>';}).join('')+'</table><p class="small muted">App is match appearances. Trn is training sessions ticked in Attendance, out of the sessions recorded. Said yes is how often the family answered Yes to Playing?. Minutes and ratings are for coaches. Nothing here is shared with players or parents yet.</p></div>';
 return h;
}
var FQSTOP='the an and for you your how can what do does did is are to of on in it my me we with this that when where why who from at be get have has will'.split(' ');
function fqStem(w){return w.replace(/(ing|ed|es|s)$/,'');}
function fqTok(s){return String(s).toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(function(w){return w.length>1&&FQSTOP.indexOf(w)<0;}).map(fqStem);}
function fqFind(list,q,n){var qt=fqTok(q);if(!qt.length)return [];var out=[];list.forEach(function(f){var qs=fqTok(f.q),ks=fqTok(f.k||''),as=fqTok(f.a),sc=0;qt.forEach(function(w){if(qs.indexOf(w)>-1||ks.indexOf(w)>-1)sc+=3;else if(as.indexOf(w)>-1)sc+=1;});if(sc>=3)out.push([sc,f]);});out.sort(function(a,b){return b[0]-a[0];});return out.slice(0,n||3).map(function(x){return x[1];});}
function fqHtml(f){return '<details style="margin:6px 0;border-top:1px solid var(--line);padding-top:6px"><summary style="cursor:pointer;font-weight:700;padding:6px 0">'+esc(f.q)+'</summary><p class="small" style="margin:4px 0 8px;white-space:pre-line">'+esc(f.a)+'</p></details>';}
function fqResults(list,q){var m=fqFind(list,q,3);if(!q.trim())return '';if(!m.length)return '<p class="small muted">No match yet. Try a different word, or ask a coach.</p>';return m.map(function(f){return '<div class="card" style="margin:8px 0;border-color:#FFB81C"><b>'+esc(f.q)+'</b><p class="small" style="margin:6px 0 0;white-space:pre-line">'+esc(f.a)+'</p></div>';}).join('');}

var CFQ=[{"t": ["run", "sb"], "q": "How do I get tonight's session on my phone without Drive?", "a": "Train, then Plan, then Build. On the last step tap Make touchline run card. Then Train, then Run shows it in big type with the leads, the three things the lads will learn, the coaching points and the practices in order. If there is an animation for it, Play is on the card.", "k": "run card tonight session pitch phone drive deano lead"}, {"t": ["run", "sb"], "q": "How do I tell the parents what we are working on this week?", "a": "Train, then Run, then tap Post this week to parents and players. Check the line, then tap Post. Nothing goes out until you do. Shirt numbers only, no names, no ability notes.", "k": "weekly card parents players this week we are working on post publish"}, {"t": ["today"], "q": "How do I tell parents I am running late or the game is off?", "a": "Today tab, on the match day card, under Tell the parents. Tap Running late, Time or pitch change, or Postponed. WhatsApp opens with the words ready. Pick the group and press send.", "k": "late postponed cancel off message whatsapp parents tell delay weather"}, {"t": ["today", "match"], "q": "Where do I find the postcode and parking?", "a": "On Today on match day, or open the game from Match. Directions, Waze and Roadworks open your maps app so you can check live traffic.", "k": "postcode parking address directions waze map travel sat nav"}, {"t": ["match"], "q": "How do I add a match?", "a": "Match tab, then New match. Add the opponent, date, kick off time, home or away and the shape. For a game already played, tap Add result.", "k": "add new fixture game match create schedule"}, {"t": ["match"], "q": "How do I say who is available?", "a": "Open the match and find Who is available. Tap a lad to switch him off or on. Grey means not available this week.", "k": "available availability unavailable injured away holiday who can play"}, {"t": ["match"], "q": "How do I run a match live?", "a": "Open the match and start it. The clock runs and you get sub checks at the interval set in Comms, More. Minutes are kept for every lad so you can share them out fairly.", "k": "live clock subs substitution minutes timer start kick off"}, {"t": ["match"], "q": "How do I add a result?", "a": "Match tab, then Add result. Pick the opponent and date, then put in the score. Results show on the team page.", "k": "result score final full time won lost draw"}, {"t": ["squad"], "q": "How do I add a picture for a lad?", "a": "Team tab, Squad, tap the lad, then add a picture. A picture only shows to that lad and his parents, and on the Board for coaches.", "k": "photo picture image avatar face add upload"}, {"t": ["squad", "lab"], "q": "How do I pick the team?", "a": "Team, then Builder. Choose the match and the shape. Tap Suggest a side for a first pick, then tap a player and a spot, or drag him on. Dim means already picked, grey means not available.", "k": "pick team lineup line up starting eleven xi select builder suggest formation"}, {"t": ["lab", "board"], "q": "What do the chemistry lines mean?", "a": "Lines join neighbouring positions in Builder, and on the Board once you pick a shape and switch Chemistry lines on. Green fits, amber is a stretch, red needs a rethink. They come from how well each lad suits the position, which side he plays and his stronger foot, not from scores. The number on a Builder badge is his chemistry out of 10. Coaches only.", "k": "chemistry lines green amber red links neighbours fit badge number"}, {"t": ["board"], "q": "How do I put players on the Board?", "a": "Train, then Run, then Board. Under Blue shape pick a shape. The best fit players go on the pitch with their photos and the rest wait on the bench strip. You can also drag a picture from the bench onto the pitch.", "k": "board place players formation shape tactics pitch counters"}, {"t": ["board"], "q": "How do I swap a player on the Board?", "a": "Drag a bench picture onto a counter or an empty spot on the pitch. Or tap a bench player, then tap the counter he replaces. Or tap a counter first, then the bench player.", "k": "swap replace change substitute bench player board counter"}, {"t": ["board"], "q": "Why are my counters numbers and not photos?", "a": "That lad has no picture yet. Add one in Team, Squad. Photos show on the Board for coaches and are never in a picture you share.", "k": "counters numbers photos pictures not showing"}, {"t": ["board"], "q": "How do I draw on the Board?", "a": "Pick Arrow, Dashed, Line, Pen, Box, Zone or Text, then drag on the pitch. Move takes you back to dragging players. Undo takes back the last thing.", "k": "draw arrow line pen box zone text undo annotate"}, {"t": ["board"], "q": "How do I animate a move?", "a": "Set the picture, tap Add frame, move things, tap Add frame again, then Play or stop. Update frame changes the frame you are on.", "k": "animate frames play movement sequence"}, {"t": ["board"], "q": "How do I share a Board picture?", "a": "Save picture keeps it on your phone. Share to Media puts it on the team page with numbers only. Check the title has no names.", "k": "share save picture media export send"}, {"t": ["plan"], "q": "How do I plan a session?", "a": "Train, then Plan, then This week. Pick one or two focus areas, add anything useful, then make the brief. Shirt numbers only, no names. You can post the session to parents.", "k": "session plan training brief focus post parents"}, {"t": ["att", "plan"], "q": "How do I take attendance?", "a": "Train, then Plan, then Attendance. Pick the date and tap who was there. Use it as evidence for selection, never as a ranking.", "k": "attendance register who was there training present absent"}, {"t": ["admin"], "q": "What are knocks and niggles?", "a": "Team, then Welfare. If a lad reports knee, heel or lower back pain, tap his name. Today shows a reminder for seven days: cut jumping and repeated sprinting for him. It is a note, not a diagnosis.", "k": "knocks niggles growth pain knee heel back welfare injury sore osgood schlatter sever"}, {"t": ["stats", "admin"], "q": "Who can see Stats and Welfare?", "a": "Only coaches. Parents and players never see minutes, ratings or welfare notes.", "k": "stats welfare privacy who sees ratings minutes private"}, {"t": ["hub"], "q": "How do I send news or a phone alert?", "a": "Comms, then Hub. The welcome message and news show on the team page. Use phone alerts for anything urgent.", "k": "alert push news message welcome notify parents"}, {"t": ["hub"], "q": "Where do I approve pictures and events?", "a": "Comms, then Hub. Pictures and events parents add wait there for you to check before anyone else sees them.", "k": "approve media events pictures photos check moderate"}, {"t": ["hub", "more"], "q": "How do I open a vote?", "a": "Comms, then More. Player of the Year and Man of the match are opened there. Parents and players see them on Home once open.", "k": "vote voting motm poty man of the match player of the year open"}, {"t": ["more"], "q": "Where are the site access codes?", "a": "More, then Site access (or the Site access tile under Settings). Gates, containers, padlocks and goal codes for Bankes. Coaches only. They never go on the parent or player pages.", "k": "site access bankes gate padlock container goal codes codes"}, {"t": ["more"], "q": "Where are the parent and player codes?", "a": "More, then Parent codes (or the Parent codes tile under Settings). Each lad has a parent code and his own player code.", "k": "code codes family player sign in login invite"}, {"t": ["ask"], "q": "What can I ask the coach helper?", "a": "Comms, then Ask. Ask about a term, a drill or a diagram. Keep names and private details out of it.", "k": "ask helper ai claude drill question diagram term"}, {"t": ["today", "more"], "q": "Something looks out of date.", "a": "Close the app and open it again, and check you have signal. Changes save to the shared sheet so Tim and Deano see the same thing.", "k": "old stale update sync refresh not saving"}, {"t": ["today", "more"], "q": "How do I put the app on my phone?", "a": "iPhone: open the page in Safari, tap Share, then Add to Home Screen. Android: open it in Chrome, tap the three dots, then Install app.", "k": "install home screen phone icon add app"}];
var CCH=[];function cchIn(){if(!CCH.length&&window.TL_CCH){CCH=window.TL_CCH;CFQ=CFQ.concat(CCH);return true;}return false;} /* r115: chapters live in cch.js and load late */ cchIn(); document.addEventListener('tl-late',function(){if(cchIn()&&view.tab==='more'){try{render(true);}catch(e){}}});
function tabHelp(){if(view.mid||view.tab==='more')return '';var L=CFQ.filter(function(f){return f.t.indexOf(view.tab)>-1;});if(!L.length)return '';return '<details class="card" style="margin-top:14px"><summary style="cursor:pointer;font-weight:700">Help for this screen ('+L.length+')</summary>'+L.map(fqHtml).join('')+'<button class="btn block" style="margin-top:8px" data-act="tab" data-v="more">All help and FAQ</button></details>';}
function faqCard(){return '<div class="card" id="faqcard"><h3>Help and FAQ</h3><p class="small muted">Type what you want to do, for example: how do I swap a player on the board.</p><input id="cfq" placeholder="Type your question" autocomplete="off"><div id="cfqres"></div><details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">Guide chapters ('+CCH.length+')</summary><p class="small muted">The coaches guide in writing, one chapter at a time.</p>'+CCH.map(fqHtml).join('')+'</details><details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">Quick questions ('+(CFQ.length-CCH.length)+')</summary>'+CFQ.filter(function(f){return f.t.indexOf('ch')<0;}).map(fqHtml).join('')+'</details></div>';}
document.addEventListener('input',function(e){if(e.target&&e.target.id==='cfq'){var el=document.getElementById('cfqres');if(el)el.innerHTML=fqResults(CFQ,e.target.value);}});
function whoCard(){var w=who();return '<div class="card"'+(w?'':' style="border-color:var(--amber)"')+'><h3 style="margin-top:0">Who is on this phone?</h3><p class="small muted">So reviews, notes and ideas carry the right name.'+(w?' Now set to '+esc(w)+'.':'')+'</p><div class="chips">'+['Tim','Deano'].map(function(n){return '<button class="chip'+(w===n?' on':'')+'" data-act="setWho" data-v="'+n+'">'+n+'</button>';}).join('')+'</div></div>';}
function accCard(){var t=(S.settings.access||'');return '<div class="card" id="tl-acc"><h3>Site access codes</h3><p class="small muted">Gates, containers, padlocks and goal codes for Bankes. Coaches only. They save to your coach settings and never go on the parent or player pages. Paste them here once.</p><textarea data-acc="1" style="min-height:140px" placeholder="Bankes gate, double gate, containers, car park padlock, rear gate, goal codes">'+esc(t)+'</textarea></div>';}
function vMore(){var GRIDH='<button type="button" class="btn block" data-act="ps" style="margin:4px 0 12px;min-height:48px">'+(document.body.classList.contains('ps')?'Normal screen':'Bright screen for sunlight')+'</button>'+vMoreGrid();
 var s=S.settings;
 var sch=teamSched();var dayN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
 var h=intro('Settings and codes first, then every page in two taps, votes, role cards, sync and help.')+whoCard()+accCard()+vCodes()+'<h2 id="tl-set" style="margin:6px 0">More</h2><div class="card"><h3>Match settings</h3><div class="row"><div class="grow"><label style="margin-top:0">Half length (minutes)</label><input type="number" min="10" max="45" data-set="half" value="'+esc(s.half||sch.half)+'"></div><div class="grow"><label style="margin-top:0">Sub check every (minutes)</label><input type="number" min="5" max="45" data-set="subEvery" value="'+esc(s.subEvery)+'"></div></div><p class="small muted" style="margin-top:8px">U15 default is 35 minutes each way (70 minute games). Meet time for families is kick-off minus 30 minutes.</p></div>';
 h+='<div class="card"><h3>Team week</h3><p class="small muted">Training and match days drive the fitness planner. Change these if the league moves you.</p>';
 h+='<label>Training day</label><div class="chips">'+dayN.map(function(lab,i){return '<button type="button" class="chip'+(sch.trainDay===i?' on':'')+'" data-act="schedSet" data-k="trainDay" data-v="'+i+'">'+lab+'</button>';}).join('')+'</div>';
 h+='<div class="row" style="margin-top:8px"><div class="grow"><label>Training starts</label><input type="time" data-sched="trainStart" value="'+esc(sch.trainStart)+'"></div><div class="grow"><label>Training ends</label><input type="time" data-sched="trainEnd" value="'+esc(sch.trainEnd)+'"></div><div class="grow"><label>Session minutes</label><input type="number" min="30" max="120" data-sched="trainMins" value="'+esc(sch.trainMins)+'"></div></div>';
 h+='<label style="margin-top:10px">Match day</label><div class="chips">'+dayN.map(function(lab,i){return '<button type="button" class="chip'+(sch.matchDay===i?' on':'')+'" data-act="schedSet" data-k="matchDay" data-v="'+i+'">'+lab+'</button>';}).join('')+'</div>';
 h+='<div class="row" style="margin-top:8px"><div class="grow"><label>Meet before KO (min)</label><input type="number" min="0" max="90" data-sched="meetBefore" value="'+esc(sch.meetBefore)+'"></div><div class="grow"><label>Max personal fitness / week</label><input type="number" min="1" max="3" data-sched="maxPersonal" value="'+esc(sch.maxPersonal)+'"></div></div>';
 h+='<p class="small muted" style="margin-top:8px">Winter default: Wednesday 20:00-21:00, Saturday match day.</p></div>';
 h+=GRIDH;
h+='<div class="card"><h3>Coaches</h3>'+coachPhotoBox('coach:tim','Tim')+'<div class="small muted" style="margin:-4px 0 8px 84px">Manager, Wigan Junior Latics U15 Blues</div>'+coachPhotoBox('coach:deano','Deano')+'<div class="small muted" style="margin:-4px 0 8px 84px">Assistant coach, Wigan Junior Latics U15 Blues</div><p class="small muted">Parents and players see these pictures on their page.</p></div>';
 h+='<div class="card"><h3>Role cards</h3><p class="small muted">Starting wording. Change it to match your playing model.</p>'+POS.map(function(p){return '<label>'+p+'</label><textarea data-role="'+p+'" style="min-height:70px">'+esc(role(p))+'</textarea>';}).join('')+'</div>';
 h+=(window.TLMotm?TLMotm.dashHtml():'')+voteCard('poty','Player of the year vote','season','this season');
 h+=vHowTo();h+=vHelp();
 h+=faqCard();
 h+='<div class="card"><h3>Data</h3><p class="small muted">Everything saves on this phone first, then syncs to your private sheet when there is signal. '+Object.keys(S.dirty).length+' item(s) waiting.</p><div class="row wrap2"><button class="btn grow" data-act="sync">Sync now</button><button class="btn bad grow" data-act="logout">Sign out</button></div></div>';
 return h;
}



function intro(t){if(!window.tlFold)return '<div class="intro">'+t+' <a href="#" data-act="tab" data-v="more">Help and FAQ</a></div>';INTRO_T=t;return '<!--INTROSLOT-->';}
/* r113: one folded How this page works box per page, open the first time only. */
function helpFold(body){var x=HOW[view.tab],inner='';if(INTRO_T)inner+='<p>'+INTRO_T+'</p>';if(x)inner+='<p class="small"><b>What it does.</b> '+esc(x[0])+'</p><p class="small"><b>How to use it.</b> '+esc(x[1])+'</p><p class="small"><b>Why it matters.</b> '+esc(x[2])+'</p>';INTRO_T='';if(!inner)return body.replace('<!--HOWSLOT-->','').replace('<!--INTROSLOT-->','');inner+='<p class="small"><a href="#" data-act="tab" data-v="more">Help and FAQ</a></p>';var f=tlFold('c-'+(view.mid?'match':view.tab),'How this page works',inner,'intro');if(body.indexOf('<!--HOWSLOT-->')>-1)return body.replace('<!--HOWSLOT-->',f).replace('<!--INTROSLOT-->','');return body.replace('<!--INTROSLOT-->',f);}
/* ---------- pictures ---------- */
function av(p){var u=view.photos[p.id];return u?'<img class="av" src="'+u+'" alt="">':'<span class="num">'+esc(p.num||'')+'</span>';}
function smallJpeg(file,cb){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var sz=Math.min(im.width,im.height),sx=(im.width-sz)/2,sy=(im.height-sz)/2,d=220,q=0.8,c=document.createElement('canvas');c.width=d;c.height=d;c.getContext('2d').drawImage(im,sx,sy,sz,sz,0,0,d,d);var u=c.toDataURL('image/jpeg',q);while(u.length>38000&&q>0.3){q-=0.1;u=c.toDataURL('image/jpeg',q);}cb(u);};im.src=fr.result;};fr.readAsDataURL(file);}
function loadPhotos(force){if(!CODE||API.indexOf('__'+'API__')>-1)return;if(!force&&now()-view.phAt<300000)return;view.phAt=now();call('photo.list').then(function(d){view.photos=d.photos||{};try{localStorage.setItem('tl.photos',JSON.stringify(view.photos));}catch(e){}render(true);}).catch(function(){});}
function waShare(t){if(navigator.share){navigator.share({text:t}).catch(function(){});}else{window.open('https://wa.me/?text='+encodeURIComponent(t),'_blank');}}
function coachPhotoBox(id,label){var u=view.photos[id];return '<div class="row" style="align-items:center;margin:8px 0"><'+(u?'img class="av big" src="'+u+'"':'span class="av big" style="display:inline-block"')+'>'+(u?'':'</span>')+'<div class="grow" style="margin-left:12px"><b>'+label+'</b><br><label class="btn sm" style="display:inline-block;margin-top:6px">Choose picture<input type="file" accept="image/*" data-upl="'+id+'" style="display:none"></label>'+(u?' <button class="btn sm ghost" data-act="rmPhoto" data-id="'+id+'" style="margin-top:6px">Remove picture</button>':'')+'</div></div>';}

/* ---------- hub ---------- */
function calUrl(){return API+'?cal='+encodeURIComponent(CODE);}
var CLIPW='https://touchline-clips.wardyboy11.workers.dev';
function clipCard(){var H=view.hub,rows=H.clips||[];
 var h='<div class="card"><h3>Highlights</h3>';
 if(H.clipNa)return h+'<p class="small muted">Highlights are not switched on yet.</p></div>';
 h+='<p class="small muted">Match highlights and training drills for parents and players. Nothing shows to them until you watch it and press Publish. Export from the Insta360 app as MP4 at 1080p, under 95MB (about two minutes).</p>';
 h+='<input id="clt" placeholder="Title, no names (e.g. Goal v Leigh)"><select id="clk" style="margin-top:8px"><option value="match">Match highlight</option><option value="drill">Training drill</option></select><input id="clg" placeholder="Game or session (optional)" style="margin-top:8px">';
 h+='<label class="small" style="display:flex;gap:8px;margin-top:8px;align-items:flex-start"><input type="checkbox" id="clc" style="width:auto;margin-top:3px"><span>Every child shown has parent or carer permission for filming and sharing on this page. I have checked the clip is positive and has no names or private details.</span></label>';
 h+='<label class="btn block pri" style="margin-top:8px">Choose a video<input type="file" accept="video/mp4,video/quicktime,video/*" data-clup="1" style="display:none"></label><div id="clp" class="small muted" style="margin-top:6px"></div>';
 if(rows.length){h+='<h4 style="margin:14px 0 4px">Your clips</h4>'+rows.map(function(c){var st=c.status==='live'?'Live':c.status==='draft'?'Waiting for you':c.status==='hidden'?'Hidden':'Upload not finished';return '<div class="it" style="cursor:default;flex-wrap:wrap"><div class="grow small"><b>'+esc(ttlShow('clip',c.id,c.title))+'</b>'+ttlWait('clip',c.id)+' <span class="muted">'+(c.kind==='drill'?'Training':'Match')+', '+st+'</span></div>'+'<button class="btn sm" data-act="ttlEdit" data-k="clip" data-id="'+c.id+'" data-t="'+esc(ttlShow('clip',c.id,c.title))+'">Edit title</button>'+(c.status==='pending'?'':'<button class="btn sm" data-act="clPlay" data-id="'+c.id+'">Watch</button>')+(c.status==='live'?'<button type="button" class="btn sm tl-share-btn" data-tlshare="1" data-title="'+esc(c.title)+'" data-text="U15 Blues: '+esc(c.title)+'" data-url="'+(window.TLShare?esc(TLShare.clipDeepLink(c.id,'parents')):esc('../parents.html#clip/'+c.id))+'" aria-label="Share '+esc(c.title)+'">Share</button>':'')+(c.status==='live'?'<button class="btn sm" data-act="clSet" data-id="'+c.id+'" data-s="hidden">Hide</button>':(c.status==='pending'?'':'<button class="btn sm pri" data-act="clSet" data-id="'+c.id+'" data-s="live">Publish</button>'))+'<button class="btn sm bad" data-act="clDel" data-id="'+c.id+'">Delete</button></div>';}).join('');}
 return h+'</div>';}
function clipPlay(id,pt,retry){var d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;background:rgba(0,0,0,.92);z-index:9999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:12px';
 var _ct=(view.hub&&view.hub.clips||[]).filter(function(x){return x.id===id;})[0],_ttl=_ct&&_ct.title?_ct.title:'Highlight',_su=(window.TLShare?TLShare.clipDeepLink(id,'parents'):(location.origin+'/parents.html#clip/'+id));
 d.innerHTML='<video controls playsinline autoplay style="max-width:100%;max-height:70vh;border-radius:12px;background:#000"></video><div class="row wrap2" style="width:min(420px,100%);gap:8px;justify-content:center"><button type="button" class="btn pri tl-share-btn" style="min-width:140px;min-height:48px" data-tlshare="1" data-title="'+esc(_ttl)+'" data-text="U15 Blues: '+esc(_ttl)+'" data-url="'+esc(_su)+'" aria-label="Share clip">Share</button><button type="button" class="btn" style="min-width:140px;min-height:48px" data-clclose="1">Close</button></div>';
 var v=d.querySelector('video');v.src=CLIPW+'/v/'+id+'?t='+pt;
 v.onerror=function(){if(retry)return;call('clip.list').then(function(x){view.hub.cpt=x.pt;d.remove();clipPlay(id,x.pt,1);}).catch(function(){});};
 d.querySelector('[data-clclose]').onclick=function(){v.pause();d.remove();};document.body.appendChild(d);if(window.TLShare)TLShare.bind(d);}
function clipUp(f,inp){var ti=$('#clt').value.trim(),p=$('#clp');
 if(ti.length<3){toast('Add a title first');inp.value='';return;}
 if(!$('#clc').checked){toast('Tick the permission box first');inp.value='';return;}
 if(f.size>95*1048576){p.textContent='That file is '+Math.round(f.size/1048576)+'MB. Export at 1080p and keep it under 95MB.';inp.value='';return;}
 p.textContent='Getting ready';
 call('clip.new',{title:ti,kind:$('#clk').value,game:$('#clg').value,consent:true}).then(function(n){
  return new Promise(function(res,rej){var x=new XMLHttpRequest();x.open('PUT',CLIPW+'/u/'+n.id+'?t='+n.up);x.setRequestHeader('Content-Type','video/mp4');
   x.upload.onprogress=function(e){if(e.lengthComputable){var q=$('#clp');if(q)q.textContent='Uploading '+Math.round(e.loaded/e.total*100)+'%. Keep this screen open.';}};
   x.onload=function(){if(x.status>=200&&x.status<300)res(n);else rej(new Error('Upload failed ('+x.status+'). Try again on wifi.'));};
   x.onerror=function(){rej(new Error('Upload failed. Check your signal and try again.'));};x.send(f);});
 }).then(function(n){return call('clip.done',{id:n.id});}).then(function(){toast('Uploaded. Watch it, then press Publish.');loadHub(true);}).catch(function(e){var q=$('#clp');if(q)q.textContent=e.message;loadHub(true);});}
function loadHub(force){if(!CODE||API.indexOf('__'+'API__')>-1)return;if(!force&&now()-view.hub.at<20000)return;view.hub.at=now();if(!view.ttlAt||now()-view.ttlAt>300000){view.ttlAt=now();try{ttlFlush();}catch(e){}}Promise.all([call('ev.list'),call('lift.list'),call('media.list'),call('voice.list').catch(function(){return {rows:[],na:1};}),call('clip.list').catch(function(){return {rows:[],na:1};}),call('help.list').catch(function(){return {rows:[]};}),call('late.list').catch(function(){return {rows:[]};}),call('niggle.list').catch(function(){return {rows:[]};})]).then(function(r){view.hub.ev=r[0].rows||[];view.hub.lifts=r[1].rows||[];view.hub.help=(r[5]&&r[5].rows)||[];view.hub.media=r[2].rows||[];view.hub.voice=r[3].rows||[];view.hub.voiceNa=!!r[3].na;view.hub.clips=(r[4]&&r[4].rows)||[];view.hub.cpt=(r[4]&&r[4].pt)||'';view.hub.clipNa=!!(r[4]&&r[4].na);S.late=view.hub.late=(r[6]&&r[6].rows)||[];S.niggle=view.hub.niggle=(r[7]&&r[7].rows)||[];render(true);fillCm();}).catch(function(e){view.hub.err=e.message;});}

var cmc={};
function fillCm(){var n=document.querySelectorAll('img[data-cm]');for(var i=0;i<n.length;i++){(function(el){var id=el.getAttribute('data-cm');if(cmc[id]){el.src=cmc[id];return;}call('media.get',{id:id}).then(function(d){cmc[id]=d.dataUrl;el.src=d.dataUrl;}).catch(function(){});})(n[i]);}}
function mediaJpeg(file,cb){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var m=Math.max(im.width,im.height),sc=Math.min(1,640/m),q=0.7,c=document.createElement('canvas');c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);var u=c.toDataURL('image/jpeg',q);while(u.length>44000&&(q>0.25||sc>0.3)){if(q>0.3)q-=0.1;else{sc*=0.85;c.width=Math.round(im.width*sc);c.height=Math.round(im.height*sc);c.getContext('2d').drawImage(im,0,0,c.width,c.height);}u=c.toDataURL('image/jpeg',q);}cb(u);};im.src=fr.result;};fr.readAsDataURL(file);}

/* ---------- weather, travel and advice ---------- */
var WXG=(function(){try{return JSON.parse(localStorage.getItem('tl.geo'))||{};}catch(e){return {};}})(),WXF={},WXB={};
function wxGeo(pc,cb){pc=String(pc||'').toUpperCase().replace(/\s+/g,' ').trim();if(!pc){cb(null);return;}if(WXG[pc]){cb(WXG[pc]);return;}
 fetch('https://api.postcodes.io/postcodes/'+encodeURIComponent(pc)).then(function(r){return r.json();}).then(function(d){if(d&&d.result){WXG[pc]=[d.result.latitude,d.result.longitude];try{localStorage.setItem('tl.geo',JSON.stringify(WXG));}catch(e){}cb(WXG[pc]);}else cb(null);}).catch(function(){cb(null);});}
function wxLoad(pc,rerender){var k=String(pc||'').toUpperCase().trim();if(!k||WXB[k]||(WXF[k]&&now()-WXF[k].at<1200000))return;WXB[k]=1;
 wxGeo(k,function(g){if(!g){WXF[k]={at:now(),bad:1};WXB[k]=0;if(rerender)render(true);return;}
  fetch('https://api.open-meteo.com/v1/forecast?latitude='+g[0]+'&longitude='+g[1]+'&hourly=temperature_2m,precipitation_probability,precipitation,wind_speed_10m,wind_gusts_10m,weather_code&timezone=Europe%2FLondon&wind_speed_unit=mph&forecast_days=16')
  .then(function(r){return r.json();}).then(function(d){WXF[k]={at:now(),h:d.hourly};WXB[k]=0;if(rerender)render(true);}).catch(function(){WXF[k]={at:now(),bad:1};WXB[k]=0;if(rerender)render(true);});});}
function wxWin(pc,date,time,hrs){var f=WXF[String(pc||'').toUpperCase().trim()];if(!f)return 'wait';if(f.bad||!f.h)return 'bad';
 var m=String(time||'09:00').match(/(\d{1,2}):(\d{2})/),h0=m?+m[1]:9,a={n:0,p:0,mm:0,w:0,g:0,tmin:99,tmax:-99,code:0};
 for(var i=0;i<f.h.time.length;i++){var t=f.h.time[i];if(t.slice(0,10)!==date)continue;var hh=+t.slice(11,13);if(hh<h0||hh>h0+hrs-1+(m&&+m[2]>0?1:0))continue;
  a.n++;a.p=Math.max(a.p,f.h.precipitation_probability[i]||0);a.mm+=f.h.precipitation[i]||0;a.w=Math.max(a.w,f.h.wind_speed_10m[i]||0);a.g=Math.max(a.g,f.h.wind_gusts_10m[i]||0);
  a.tmin=Math.min(a.tmin,f.h.temperature_2m[i]);a.tmax=Math.max(a.tmax,f.h.temperature_2m[i]);a.code=Math.max(a.code,f.h.weather_code[i]||0);}
 return a.n?a:'far';}
function wxAdvice(a,grass){var hints=[],lvl=0;
 var thunder=a.code>=95;
 if(thunder){hints.push('Thunder in the forecast. If you hear it or see lightning, everyone off the pitch and into cars or a building.');lvl=Math.max(lvl,a.p>=50?2:1);}
 if(a.g>=50){hints.push('Gusts of '+Math.round(a.g)+' mph. That is dangerous for kids and for crossbars and fences.');lvl=2;}
 else if(a.g>=35){hints.push('Gusty, up to '+Math.round(a.g)+' mph. Keep the ball on the floor and expect a lot of restarts.');lvl=Math.max(lvl,1);}
 else if(a.w>=20){hints.push('Breezy, around '+Math.round(a.w)+' mph. Pick which end to play towards.');}
 if(a.mm>=8&&grass){hints.push('About '+Math.round(a.mm)+' mm of rain. A grass pitch could be unplayable or dangerous underfoot.');lvl=2;}
 else if(a.mm>=3){hints.push('Wet, around '+a.mm.toFixed(1)+' mm. '+(grass?'Pitch will cut up. Studs, not blades.':'Surface will be slick, so bring dry kit for the journey home.'));lvl=Math.max(lvl,1);}
 else if(a.p>=40){hints.push('Showers possible ('+a.p+'% chance). Waterproofs and spare socks.');}
 if(a.tmin<=0&&grass){hints.push('Freezing, down to '+Math.round(a.tmin)+'C. A frozen grass pitch is a no go. Ask the host club about a pitch inspection.');lvl=2;}
 else if(a.tmin<=2){hints.push('Cold, near freezing. Gloves, snoods and a proper warm up.'+(grass?' Check the pitch is not hard or frosty.':''));lvl=Math.max(lvl,1);}
 if(a.tmax>=25){hints.push('Hot, up to '+Math.round(a.tmax)+'C. Water breaks, shade for subs and no long runs.');lvl=Math.max(lvl,1);}
 if(!hints.length)hints.push('Looks fine. Normal kit.');
 var say=lvl===2?'Think about calling it off':lvl===1?'Keep an eye on it':'Good to go';
 var adv=lvl===2?'My advice: do not wait until the car park. Ring the other manager or the host club in the morning, agree a pitch inspection or a postponement, and tell the league. Safety first.':lvl===1?'Check again the night before and on the morning. Have a plan B if the pitch is poor.':'';
 return {lvl:lvl,say:say,adv:adv,hints:hints};}
function isoPlus(n){var d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function wxMeet(t,mins){var m=String(t||'').match(/(\d{1,2}):(\d{2})/);if(!m)return '';var x=(+m[1])*60+(+m[2])-mins;if(x<0)x+=1440;return String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0');}
function wxEvent(ev){
 var h='<div class="card"><h3 style="margin-top:0">'+esc(ev.label)+'</h3><p class="small"><b>'+niceDate(ev.date)+'</b>'+(ev.time?', '+esc(ev.time)+(ev.tbc?' (FA default, confirmed the week of the game)':''):', time to confirm')+(ev.venue?'<br>'+esc(ev.venue):'')+'</p>';
 if(!ev.pc){return h+'<p class="small muted">Add a postcode on the fixture (Match tab) and I will show the forecast and a route here.</p></div>';}
 wxLoad(ev.pc,true);
 var a=wxWin(ev.pc,ev.date,ev.time,ev.hrs);
 if(a==='wait')h+='<p class="small muted">Getting the forecast</p>';
 else if(a==='bad')h+='<p class="small muted">Could not get the forecast just now. Try again in a minute.</p>';
 else if(a==='far')h+='<p class="small muted">Too far ahead for a forecast. It appears about two weeks before.</p>';
 else{var adv=wxAdvice(a,ev.grass);var col=adv.lvl===2?'#ff8a80':adv.lvl===1?'#FFB81C':'#7ee2a0';
  h+='<p style="margin:8px 0"><span class="pill" style="border-color:'+col+';color:'+col+'">'+esc(adv.say)+'</span></p>'+
   '<p class="small"><b>'+Math.round(a.tmin)+(Math.round(a.tmax)!==Math.round(a.tmin)?' to '+Math.round(a.tmax):'')+'C</b>, rain chance '+a.p+'%, wind up to '+Math.round(a.w)+' mph (gusts '+Math.round(a.g)+')</p>'+
   '<ul class="small" style="margin:6px 0 6px 18px;padding:0">'+adv.hints.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>'+(adv.adv?'<p class="small">'+esc(adv.adv)+'</p>':'');}
 var by=wxMeet(ev.time,ev.early);
 h+=(by?'<p class="small"><b>Coaches there by '+by+'</b> to set up and meet the other manager.</p>':'')+
  '<div class="row"><a class="btn sm pur" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&travelmode=driving&destination='+encodeURIComponent(ev.dest||ev.pc)+'">Route and live traffic</a><a class="btn sm" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(ev.dest||ev.pc)+'">Open in Maps</a></div>'+
  '<p class="small muted" style="margin-top:6px">Forecast from Open-Meteo, for the kick off window. Traffic is live in Google Maps, so open it when you set off.</p></div>';
 return h;}
function wxCard(){
 var td=isoToday(),out='';
 var ms=Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&!m.pp&&m.status==='plan'&&m.date>=td;}).sort(function(a,b){return a.date<b.date?-1:1;});
 var nm=ms[0];
 if(nm){var v=nm.vi||{};var venue=nm.venue||'';var g=!/3g|4g|astro|artificial/i.test((v.tp||'')+' '+venue);
  var home=nm.ha!=='A';var pc=v.pc||(home?'WN5 8HU':'');
  out+=wxEvent({label:'Next match: '+(nm.ha==='A'?'at ':'v ')+(nm.opp||'opponent')+(nm.pp?' (postponed)':''),date:nm.date,time:nm.ko,tbc:(nm.date>isoPlus(7)),hrs:2,venue:venue||(home?HOMEADDR:''),pc:pc,dest:(pc+' '+venue).trim(),grass:g,early:45});}
 var ps=(S.settings.posts||[]).filter(function(x){return x.type==='training'&&x.date>=td;}).sort(function(a,b){return a.date<b.date?-1:1;})[0];
 if(ps)out+=wxEvent({label:'Next training',date:ps.date,time:ps.time||teamSched().trainStart||'20:00',hrs:Math.max(1,Math.round((teamSched().trainMins||60)/60)),venue:ps.place||"St Peter's High School, Orrell (half astro)",pc:'WN5 8NU',dest:"St Peter's Catholic High School, Howards Lane, Orrell WN5 8NU",grass:false,early:30});
 return '<h2 style="margin:6px 0">Weather and travel</h2>'+(out||'<div class="card"><p class="small muted">Nothing in the diary yet.</p></div>');}
function news(){return S.settings.news||(S.settings.news=[]);}
function voiceCoachCard(){var h=view.hub,rows=h.voice||[];if(h.voiceNa)return '<div class="card"><h3>Player voice</h3><p class="small muted">Not switched on yet. It needs the latest Google Sheet script. Ideas will show here once it is live.</p></div>';
 var nw=rows.filter(function(r){return r.status==='new';}).length;var o='<div class="card" id="tl-voice"><h3>Player voice'+(nw?' <span class="chip on">'+nw+' new</span>':'')+'</h3><p class="small muted">Ideas and questions from the lads have no name behind them. Never try to find out who sent one. Questions from parents show which parent they came from, and your answer goes back to that parent on their page. Tick Show to everyone only if the answer helps the whole group.</p>';
 if(!rows.length)o+='<p class="small muted">Nothing yet.</p>';
 var qs=rows.filter(function(r){return r.kind==='q'||r.kind==='pq';}),xs=rows.filter(function(r){return r.kind==='xi';});
 var qRow=function(r){return '<div class="it" id="vq_'+esc(r.id)+'" style="cursor:default;flex-wrap:wrap"><div class="grow small"><b>'+esc(r.text)+'</b><div class="muted">'+(r.who?esc(r.who)+' · ':'No name · ')+(r.status==='answered'?'Answered'+(r.pub?' · shown to everyone':''):r.status==='read'?'Read':'New')+'</div>'+(r.answer?'<div>'+esc(r.answer)+'</div>':'')+'</div><textarea id="va_'+r.id+'" style="min-height:56px;width:100%;margin-top:6px" placeholder="Your answer">'+esc(r.answer||'')+'</textarea><label class="small" style="display:flex;gap:6px;align-items:center;margin:6px 0"><input type="checkbox" id="vp_'+r.id+'"'+(r.pub?' checked':'')+' style="width:auto;min-height:0"> Also post to the whole squad (still no name)</label>'+vaAttUI(r)+'<button class="btn sm pri" data-act="voiceAns" data-id="'+r.id+'">Save answer</button> <button class="btn sm" data-act="voiceRead" data-id="'+r.id+'">Mark read</button> <button class="btn sm bad" data-act="voiceDel" data-id="'+r.id+'">Delete</button></div>';};
 /* r114: answered questions move to Previous questions. Still there to read, edit or delete. */
 var qOpen=qs.filter(function(r){return r.status!=='answered';}),qOld=qs.filter(function(r){return r.status==='answered';});
 if(qs.length)o+='<h4 style="margin:10px 0 4px">Questions</h4>'+(qOpen.length?qOpen.map(qRow).join(''):'<p class="small muted">No questions waiting.</p>')+(qOld.length?'<details class="tl-prevq" id="c-prevq"'+(view.prevq?' open':'')+'><summary data-act="prevqToggle">Previous questions ('+qOld.length+')</summary>'+qOld.map(qRow).join('')+'</details>':'');
 if(xs.length){var tally={};xs.forEach(function(r){tally[r.form]=(tally[r.form]||0)+1;});o+='<h4 style="margin:12px 0 4px">Team ideas ('+xs.length+')</h4><p class="small muted">Shapes picked: '+Object.keys(tally).map(function(k){return k+' x'+tally[k];}).join(', ')+'</p>';
  var cnt={};xs.forEach(function(r){r.xi.forEach(function(p){cnt[p.id]=(cnt[p.id]||0)+1;});});var top=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a];}).slice(0,11);
  o+='<p class="small"><b>Named most often:</b> '+top.map(function(id){var p=P(id);return esc(p?shortName(p):'?')+' ('+cnt[id]+')';}).join(', ')+'</p>';
  o+=xs.map(function(r){return '<div class="it" style="cursor:default"><div class="grow small"><b>'+esc(r.form)+'</b> '+r.xi.map(function(p){var q=P(p.id);return esc(q?shortName(q):p.name.split(' ')[0]);}).join(', ')+(r.why?'<div class="muted">'+esc(r.why)+'</div>':'')+'</div><button class="btn sm bad" data-act="voiceDel" data-id="'+r.id+'">Delete</button></div>';}).join('')+'<p class="small muted">Use these to understand what the group wants, then explain your own choices. Ideas are not votes, and selection stays evidenced.</p>';}
 return o+'</div>';}
function voiceDo(act,id,extra){call(act,Object.assign({id:id},extra||{})).then(function(){view.hub.at=0;loadHub(true);toast('Done');}).catch(function(e){toast(e.message);});}
/* ---------- r89: reminders, match morning pack, draft player posts ---------- */
function remind(){var r=S.settings.remind;if(!r){r=S.settings.remind={trainEve:false,gameEve:false,trainTpl:'Training tomorrow, {date}, {time} at {place}. Please reply Yes or No in the app.',gameTpl:'Game day tomorrow, {date}. Meet {meet}. Kick off {time}. {place}. Kit: {kit}. Check the app for any changes.',changeNote:true};}return r;}
function matchPack(){var p=S.settings.matchPack;if(!p){p=S.settings.matchPack={on:false,weekNote:'',video:'',anim:'12_352_in_transition',cardNote:'',savedAt:0};}if(!p.anim)p.anim='12_352_in_transition';return p;}
function drafts(){return S.settings.drafts||(S.settings.drafts=[]); }
function nextTrain(){var a=Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&m.status!=='done'&&(m.comp==='Training'||/train/i.test(m.opp||'')||m.kind==='train')&&(m.date||'')>=isoToday();}).sort(function(a,b){return (a.date||'').localeCompare(b.date||'');});return a[0];}
function nextGame(){var a=Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&m.status!=='done'&&m.comp!=='Training'&&!/train/i.test(m.opp||'')&&m.kind!=='train'&&(m.date||'')>=isoToday();}).sort(function(a,b){return (a.date||'').localeCompare(b.date||'');});return a[0];}
function remFill(tpl,m){var t=tpl||'';if(!m)return t;return t.replace(/\{date\}/g,niceDate(m.date||'')).replace(/\{time\}/g,m.kick||m.time||m.ko||'').replace(/\{place\}/g,m.place||m.venue||m.addr||'').replace(/\{meet\}/g,m.meet||m.meetTime||(m.ko?meetBy(m.ko):'')||'see the app').replace(/\{opp\}/g,m.opp||'').replace(/\{kit\}/g,kitText(m));}
function remindCard(){var r=remind(),nt=nextTrain(),ng=nextGame();
 var h='<div class="card"><h3>Game and training reminders</h3><p class="small muted">Posts to the news parents see on Home and pushes a phone alert. Use after you change a time or place. Auto reminders sit on the day before and stay off until you switch them on.</p>';
 h+='<div class="row wrap2"><button class="btn pri grow" data-act="remTrain">Remind about training</button><button class="btn pri grow" data-act="remGame">Remind about the game</button></div>';
 h+='<h4 style="margin:14px 0 4px">Auto reminders</h4><label class="it" style="cursor:pointer"><input type="checkbox" data-rem="trainEve"'+(r.trainEve?' checked':'')+'> Day before training</label>';
 h+='<label class="it" style="cursor:pointer"><input type="checkbox" data-rem="gameEve"'+(r.gameEve?' checked':'')+'> Day before a game</label>';
 h+='<label class="it" style="cursor:pointer"><input type="checkbox" data-rem="changeNote"'+(r.changeNote!==false?' checked':'')+'> Mention any changes in the message</label>';
 h+='<label class="small">Training message</label><textarea data-remt="trainTpl" style="min-height:70px">'+esc(r.trainTpl||'')+'</textarea>';
 h+='<label class="small">Game message</label><textarea data-remt="gameTpl" style="min-height:70px">'+esc(r.gameTpl||'')+'</textarea><p class="small muted">Tokens: {date} {time} {place} {meet} {opp} {kit}</p>';
 h+='<button class="btn block" style="margin-top:8px" data-act="remSave">Save reminder settings</button>';
 h+='<p class="small muted" style="margin-top:8px">Next training: '+(nt?esc(niceDate(nt.date)+(nt.kick||nt.time?' '+ (nt.kick||nt.time):'')+' '+(nt.place||nt.venue||'')):'not set')+'. Next game: '+(ng?esc(niceDate(ng.date)+' v '+(ng.opp||'')+(ng.kick||ng.time?' '+ (ng.kick||ng.time):'')):'not set')+'. Auto send needs the backend timer (release 89 setup).</p></div>';
 return h;}
function matchPackCard(){var p=matchPack(),animLabel=(ANI.filter(function(a){return a[0]===p.anim;})[0]||[p.anim,p.anim])[1];
 var h='<div class="card"><h3>Match morning pack</h3><p class="small muted">At 08:00 on game day (UK time) this goes to each player\'s own profile in Comms: their 3-5-2 animation, that week\'s player card note, what we worked on in training, and the training video link. Default is off. Nothing sends until you switch it on and the backend timer is live.</p>';
 h+='<label class="it" style="cursor:pointer"><input type="checkbox" id="mpOn"'+(p.on?' checked':'')+'> Send the pack at 08:00 on game day</label>';
 h+='<label class="small">What we worked on this week</label><textarea id="mpNote" style="min-height:70px" placeholder="For example: first five seconds in transition, CDM sitting, triangle shape">'+esc(p.weekNote||'')+'</textarea>';
 h+='<label class="small">Training video link (https)</label><input id="mpVid" value="'+esc(p.video||'')+'" placeholder="https://...">';
 h+='<label class="small">Animation for the pack</label><select id="mpAnim" class="pl" style="width:100%;min-height:48px;background:#0A173A;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px">'+ANI.map(function(a){return '<option value="'+esc(a[0])+'"'+(p.anim===a[0]?' selected':'')+'>'+esc(a[1])+'</option>';}).join('')+'</select>';
 h+='<label class="small">Player card note (same for all, or leave blank and use Builder role cards)</label><textarea id="mpCard" style="min-height:60px" placeholder="Your job this week: keep the triangle, talk early, win the first five seconds.">'+esc(p.cardNote||'')+'</textarea>';
 h+='<div class="row wrap2" style="margin-top:8px"><button class="btn pri grow" data-act="mpSave">Save pack</button><button class="btn grow" data-act="mpPreview">Preview message</button></div>';
 h+='<p class="small muted" style="margin-top:8px">Saved '+(p.savedAt?new Date(p.savedAt).toLocaleString('en-GB'):'never')+'. Preview only. Live send is automatic when On, or use Send on profiles after you check the drafts.</p></div>';
 return h;}
function draftFeedCard(){var D=drafts();
 var h='<div class="card"><h3>Draft posts for players</h3><p class="small muted">Ready for Tim to check. Nothing is sent until you tap Send on a draft. Goes to that player\'s profile only, with a push. Shirt numbers only on family views.</p>';
 if(!D.length){h+='<p class="muted">No drafts yet. Release 89 seeds midfield and back three drafts.</p><button class="btn block" data-act="draftSeed">Load the prepared drafts</button></div>';return h;}
 h+=D.map(function(d,i){return '<div class="it" style="cursor:default;flex-wrap:wrap"><div class="grow small"><b>'+esc(d.toName||d.pid)+'</b> <span class="tag">'+(d.status||'draft')+'</span><div>'+esc(d.t)+'</div><div class="muted">'+esc((d.note||'').slice(0,120))+(d.u?' · link':'')+'</div></div>'+(d.status==='sent'?'':'<button class="btn sm pri" data-act="draftSend" data-i="'+i+'">Send</button>')+'<button class="btn sm bad" data-act="draftDel" data-i="'+i+'">Remove</button></div>';}).join('');
 h+='<button class="btn block" style="margin-top:8px" data-act="draftSeed">Reload prepared drafts</button></div>';
 return h;}
function draftSeedData(){
 return [
  {pid:'sq8',toName:'Ellery Reid #8',t:'Midfield three: rotation and what we expect',u:'https://x.com/footballdna_/status/1784124727545463238',kind:'link',note:'Ellery, have a look at this before Saturday. In our 3-5-2 you sit in the triangle with the CDM and the other CM. Watch how they rotate to keep a man free and still pack the middle. First thought forward, then switch, then back to the six. See you at the game.'},
  {pid:'sq8',toName:'Ellery Reid #8',t:'Our 3-5-2 in transition (animation)',u:'https://touchline.cipher-training.co.uk/coach/anim/12_352_in_transition.html',kind:'link',note:'Same theme on our own board. CDM sits, you and the other CM make the triangle, win the first five seconds when it turns over.'},
  {pid:'sq8',toName:'Ellery Reid #8',t:'3-5-2 organised build-up',u:'https://x.com/ChoriCabra/status/2115235307977093460',kind:'link',note:'Short clip on organised build-up in a 3-5-2. Watch the midfield distances.'},
  {pid:'sq4',toName:'Jacob Daven #4',t:'Leading a back three: talk early',u:'https://x.com/justcfc/status/2115426920150044796',kind:'link',note:'Jacob, this is for you as a leader of the back three. Talk early, set the line, and bring the wing back in when we are out of possession. Carragher on what centre backs do in a back three. Keep it calm and loud.'},
  {pid:'sq4',toName:'Jacob Daven #4',t:'Playing out from a back three in 3-5-2',u:'https://x.com/footballdna_/status/1758031147131429036',kind:'link',note:'When we have it, show for the keeper, split, and play forward first. Same job leading the three.'},
  {pid:'sq4',toName:'Jacob Daven #4',t:'Our 3-5-2 in transition (animation)',u:'https://touchline.cipher-training.co.uk/coach/anim/12_352_in_transition.html',kind:'link',note:'Watch the back three distances when we pack the middle and when we spring. First five seconds matter.'},
  {pid:'sq5',toName:'Tom Penistone #5',t:'Leading a back three: talk early',u:'https://x.com/justcfc/status/2115426920150044796',kind:'link',note:'Tom, same brief as the other centre backs. Talk early, set the line, and organise the wing back on your side. Quiet on the ball, loud without it.'},
  {pid:'sq5',toName:'Tom Penistone #5',t:'Playing out from a back three in 3-5-2',u:'https://x.com/footballdna_/status/1758031147131429036',kind:'link',note:'Show, split, play forward. Keep the three connected.'},
  {pid:'sq5',toName:'Tom Penistone #5',t:'Our 3-5-2 in transition (animation)',u:'https://touchline.cipher-training.co.uk/coach/anim/12_352_in_transition.html',kind:'link',note:'Back three distances in and out of possession. Win the first five seconds.'},
  {pid:'sq6',toName:'Rohan Ward #6',t:'Leading a back three: talk early',u:'https://x.com/justcfc/status/2115426920150044796',kind:'link',note:'Rohan, when you are in the back three, lead with your voice. Set the line, drag the wing back in, and keep the middle packed with the CDM. Calm and clear.'},
  {pid:'sq6',toName:'Rohan Ward #6',t:'Sheffield United overlapping centre backs in 3-5-2',u:'https://x.com/footballdna_/status/1110578836482215936',kind:'link',note:'How centre backs step and cover in a 3-5-2. Useful when you push on.'},
  {pid:'sq6',toName:'Rohan Ward #6',t:'Our 3-5-2 in transition (animation)',u:'https://touchline.cipher-training.co.uk/coach/anim/12_352_in_transition.html',kind:'link',note:'Shape, triangle, first five seconds. Same for you at centre back or sitting.'},
  {pid:'sq3',toName:'Tobias Methley #3',t:'Communicating across a back three',u:'https://x.com/justcfc/status/2115426920150044796',kind:'link',note:'Tobias, when you tuck into the back three or sit as the wide centre back, talk the line across. Bring the wing back with you when we defend, and push on when we have it. Lead with your voice.'},
  {pid:'sq3',toName:'Tobias Methley #3',t:'Playing out from a back three in 3-5-2',u:'https://x.com/footballdna_/status/1758031147131429036',kind:'link',note:'Show for the pass, open your body, play forward. Same habits from full back or in the three.'},
  {pid:'sq3',toName:'Tobias Methley #3',t:'Our 3-5-2 in transition (animation)',u:'https://touchline.cipher-training.co.uk/coach/anim/12_352_in_transition.html',kind:'link',note:'Watch the wide centre back and wing back link when we lose it and when we win it. First five seconds.'}
 ];}
function vHub(){
 loadHub();loadPhotos();var h=view.hub,s=S.settings;
 var o=intro('Your control room: what parents see on Home, events, lifts, media to approve, contacts, phone alerts and pictures.')+wxCard()+'<h2 style="margin:6px 0">Hub</h2><p class="small muted">What parents and players see on their home page, plus events, lifts and phone alerts.</p>'+attReqCard();
 o+='<div class="card"><h3>Subs and 100 Club</h3><p class="small muted">Adds a reminder to the news parents see on Home. The Subs and 100 Club cards are already on the parent page.</p><div class="row wrap2"><button class="btn grow" data-act="newsSubs">Add subs reminder to news</button><button class="btn grow" data-act="news100">Add 100 Club to news</button></div><div class="row wrap2" style="margin-top:8px"><button class="btn grow" data-act="waSubs">WhatsApp subs reminder</button><button class="btn grow" data-act="wa100">WhatsApp 100 Club</button></div></div>';
 o+='<div class="card"><h3>Welcome message</h3><textarea data-hub="welcome" placeholder="A short hello for the top of the team page">'+esc(s.welcome||'')+'</textarea><p class="small muted">Shows at the top of every parent and player home page.</p>';
 o+='<h4 style="margin:14px 0 4px">News and reminders</h4>'+news().filter(function(n){return !n.gone;}).map(function(n){return '<div class="it" style="cursor:default"><div class="grow small">'+esc(n.t)+'<div class="muted">'+esc(n.d||'')+'</div></div><button class="btn sm bad" data-act="newsDel" data-id="'+n.id+'">Remove</button></div>';}).join('')+'<div class="row" style="margin-top:8px"><input id="newst" class="grow" placeholder="For example: Christmas do, Friday 18 December, 7pm"><input id="newsd" type="date" style="width:150px"></div><button class="btn block" style="margin-top:8px" data-act="newsAdd">Add to home page</button></div>';
 o+='<div class="card"><h3>Events</h3><p class="small muted">Anything that is not a game or training. Parents can add events too. They wait here for you to approve.</p>';
 var pend=h.ev.filter(function(e){return e.status==='pending';}),pub=h.ev.filter(function(e){return e.status==='published';});
 if(pend.length)o+='<h4 style="margin:10px 0 4px">To approve</h4>'+pend.map(evRow).join('');
 o+='<h4 style="margin:10px 0 4px">On the page</h4>'+(pub.length?pub.map(evRow).join(''):'<p class="small muted">Nothing yet.</p>');
 o+='<h4 style="margin:14px 0 4px">Add an event</h4><input id="evt" placeholder="Title, for example Christmas do"><div class="row"><div class="grow"><input id="evd" type="date"></div><div class="grow"><input id="evh" type="time" title="Start"></div><div class="grow"><input id="eve" type="time" title="End (optional)"></div></div><p class="small muted" style="margin:4px 0 0">Start and optional end, for example 19:00 to 00:00.</p><input id="evp" placeholder="Place, for example Boar\'s Head"><div class="chips" style="margin:6px 0"><button class="chip" data-act="evPlace" data-v="'+esc(HOMEADDR)+'">Home ground</button><button class="chip" data-act="evPlace" data-v="'+esc(TRAINADDR)+'">Training ground</button></div><input id="evl" placeholder="Link (optional)"><textarea id="evn" style="min-height:60px" placeholder="Note (optional)"></textarea><label class="chk" style="display:flex;gap:10px;align-items:center;min-height:48px;margin:10px 0"><input type="checkbox" id="evatt" style="width:26px;height:26px;min-height:26px"> Ask for attendance</label><p class="small muted">Off by default. When on, parents get Yes or No on the event card and it shows in This week on Home.</p><button class="btn pri block" data-act="evAdd">Post event</button></div>';
 o+='<div class="card"><h3>Lifts</h3>'+(h.lifts.filter(function(l){return l.status==='open';}).length?h.lifts.filter(function(l){return l.status==='open';}).map(function(l){return '<div class="it" style="cursor:default"><div class="grow small"><b>'+esc(l.who)+'</b> '+(l.type==='offer'?'can give a lift':'needs a lift')+(l.seats&&l.type==='offer'?' ('+esc(l.seats)+' seats)':'')+'<div class="muted">'+esc(l.refTitle||l.ref)+' · '+esc(l.refDate)+'</div>'+(l.area?'<div>Area: '+esc(l.area)+'</div>':'')+(l.detail?'<div>'+esc(l.detail)+'</div>':'')+'</div><button class="btn sm" data-act="liftDone" data-id="'+l.id+'">Done</button></div>';}).join(''):'<p class="small muted">No open lift requests.</p>')+'<p class="small muted">Addresses and details are only shown here to coaches. Parents only see a first name and a general area.</p></div>';
 o+='<div class="card"><h3>Alert parents</h3><p class="small muted">Sends a push to every parent who switched on match day alerts. Keep it short and calm. Use sparingly.</p><input id="pat" placeholder="Short message, for example: Saturday is off, pitch waterlogged"><div class="row" style="margin-top:6px"><button class="btn pri grow" data-act="pushParents">Send to parents</button></div><p class="small muted" id="pst" role="status"></p></div>';
 o+='<div class="card"><h3>Phone alert</h3><p class="small muted">Goes to your phone and Deano\'s through Pushover. Urgent ones ring until you tap them, even on silent. See the how to guide to switch it on.</p><input id="alt" placeholder="Short message"><div class="row" style="margin-top:6px"><button class="btn grow" data-act="alertSend" data-l="quiet">Quiet</button><button class="btn grow" data-act="alertSend" data-l="normal">Normal</button><button class="btn bad grow" data-act="alertSend" data-l="urgent">Urgent</button></div></div>';
 o+=commsDraftCard();
 o+=travelCommsCard();


 o+=remindCard();o+=matchPackCard();o+=draftFeedCard();
 o+=pqCard();o+=voiceCoachCard();
 var mp=(h.media||[]).filter(function(m){return m.status==='pending';}),mpub=(h.media||[]).filter(function(m){return m.status==='published';});
 o+=clipCard();
 o+='<div class="card"><h3>Media</h3><p class="small muted">Photos and links from parents and players wait here until you or Deano approve them. Check there are no names, faces without permission or anything unkind. '+mpub.length+' published.</p>'+(mp.length?mp.map(function(m){return '<div class="it" style="cursor:default;flex-wrap:wrap"><div class="grow small"><b>'+esc(ttlShow('media',m.id,m.title))+'</b>'+ttlWait('media',m.id)+' <span class="muted">from '+esc(m.who)+'</span> <button class="btn sm" data-act="ttlEdit" data-k="media" data-id="'+m.id+'" data-t="'+esc(ttlShow('media',m.id,m.title))+'">Edit title</button>'+(m.kind==='link'?'<div><a href="'+esc(m.link)+'" target="_blank" rel="noopener">'+esc(m.link.slice(0,50))+'</a></div>':'<img class="mth" data-cm="'+m.id+'" alt="">')+'<div class="small muted" style="margin-top:6px">Who is in it? Tap their shirts. Anyone whose parent said no photos is hidden from families automatically.</div><div class="chips">'+mdChips(m.id)+'</div></div><button class="btn sm pri" data-act="mdSet" data-id="'+m.id+'" data-s="published">Approve</button><button class="btn sm bad" data-act="mdSet" data-id="'+m.id+'" data-s="removed">Remove</button></div>';}).join(''):'<p class="small muted">Nothing waiting.</p>')+'<h4 style="margin:14px 0 4px">Add one yourself (shows straight away)</h4><input id="mdt" placeholder="Title"><label class="btn block" style="margin-top:8px">Choose a picture<input type="file" accept="image/*" data-mup="1" style="display:none"></label><input id="mdl" placeholder="or a link https://" style="margin-top:8px"><button class="btn block" style="margin-top:8px" data-act="mdLink">Add link</button>'+(mpub.length?'<h4 style="margin:14px 0 4px">Published</h4>'+mpub.map(function(m){return '<div class="it" style="cursor:default"><div class="grow small">'+esc(ttlShow('media',m.id,m.title))+ttlWait('media',m.id)+' <span class="muted">('+m.kind+', '+esc(m.who)+')</span></div><button class="btn sm" data-act="ttlEdit" data-k="media" data-id="'+m.id+'" data-t="'+esc(ttlShow('media',m.id,m.title))+'">Edit title</button><button class="btn sm bad" data-act="mdSet" data-id="'+m.id+'" data-s="removed">Remove</button></div>';}).join(''):'')+'</div>';
 var cs=S.settings.contacts||[];
 o+=packCard();o+=vtCard();o+='<div class="card"><h3>Club contacts</h3><p class="small muted">Shown on the team Contacts page. Email opens their email app. FA, safeguarding and local FA details are already built in.</p>'+cs.map(function(c){return '<div class="it" style="cursor:default"><div class="grow small"><b>'+esc(c.n)+'</b> '+esc(c.r||'')+'<div class="muted">'+esc(c.e||'')+' '+esc(c.p||'')+'</div></div><button class="btn sm bad" data-act="ctDel" data-id="'+c.id+'">Remove</button></div>';}).join('')+'<input id="ctn" placeholder="Name" style="margin-top:8px"><input id="ctr" placeholder="Role, for example Club Welfare Officer" style="margin-top:8px"><input id="cte" placeholder="Email" style="margin-top:8px"><input id="ctp" placeholder="Phone (optional)" style="margin-top:8px"><button class="btn block" style="margin-top:8px" data-act="ctAdd">Add contact</button><h4 style="margin:14px 0 4px">Paste a committee list</h4><p class="small muted">One person per line, for example: Club Welfare Officer: Rob Foster +44 7000 000000. Emails and phone numbers are picked out for you. Nothing is saved in the app files.</p><textarea id="ctbulk" style="min-height:110px" placeholder="Role: Name (Email: ...)"></textarea><button class="btn block" style="margin-top:8px" data-act="ctPaste">Add them all</button></div>';
 o+='<div class="card"><h3>Pictures</h3>'+coachPhotoBox('coach:tim','Tim')+coachPhotoBox('coach:deano','Deano')+'<p class="small muted">Players can add their own picture from their page. You can set any player\'s from the Squad tab.</p></div>';
 o+='<div class="card"><h3>Latics calendar</h3><p class="small muted">Games, training and events with reminders. Postponed or cancelled items show as cancelled. Each parent has their own link on their page.</p><div class="row wrap2"><a class="btn grow" href="'+esc(calUrl().replace(/^https:/,'webcal:'))+'">Add to my calendar</a><button class="btn grow" data-act="copyCal">Copy link</button></div></div>';
 o+='<div class="card"><h3>Share a message</h3><p class="small muted">Goes inside Touchline. You pick who sees it: the whole team, players, parents only, chosen people or coaches only. Players see it on their own page, and parents see what went to their child.</p><label for="wat" class="small">Message</label><textarea id="wat" style="min-height:90px" placeholder="Type or paste a message"></textarea><button class="btn pri block" style="margin-top:8px" data-act="waSend">Share</button></div>';
 return o;
}
function evAskAtt(e){return !!(e&&(e.askAtt||e.type==='event-att'||(S.settings.eventAtt&&S.settings.eventAtt[e.id])));}
function evAttPoll(e){if(!evAskAtt(e))return '';
 if(!view.answers)loadAnswers(true).then(function(){render(true);});
 /* Prefer Answers rows keyed ev:<id>; fall back to empty poll until Code_v36. */
 var id='ev:'+e.id,a=ansFor(id),r={Y:[],N:[],M:[],none:[]};plist().forEach(function(p){var x=a[p.id];(r[x]||r.none).push(p);});
 var tot=r.Y.length+r.N.length+r.none.length||1;
 var row=function(lab,n,col){var pct=Math.round(100*n/tot);return '<div class="row"><div class="lab">'+lab+'</div><div class="track"><div class="fill" style="width:'+pct+'%;background:'+col+'"></div></div><div class="pct">'+n+' · '+pct+'%</div></div>';};
 return '<div class="tl-poll" style="margin-top:8px">'+row('Yes',r.Y.length,'#14532d')+row('No',r.N.length,'#7f1d33')+row('Not answered',r.none.length,'#26407a')+'</div>';
}
function evRow(e){var ask=evAskAtt(e);
 return '<div class="it" style="cursor:default;flex-wrap:wrap"><div class="grow small"><b>'+esc(e.title)+'</b>'+(e.src!=='coach'?' <span class="tag">Parent</span>':'')+(ask?' <span class="tag" style="background:#14532d">Ask attendance</span>':'')+'<div class="muted">'+esc(niceDate(e.date))+' '+esc(e.time)+' '+esc(e.place)+'</div>'+(e.link?'<div><a href="'+esc(e.link)+'" target="_blank" rel="noopener">'+esc(e.link.slice(0,40))+'</a></div>':'')+(ask?evAttPoll(e):'')+'</div>'+(e.status==='pending'?'<button class="btn sm pri" data-act="evSet" data-id="'+e.id+'" data-s="published">Approve</button>':'<button class="btn sm" data-act="evShare" data-id="'+e.id+'">Share</button>')+'<button class="btn sm bad" data-act="evSet" data-id="'+e.id+'" data-s="removed">Remove</button></div>';}

/* ---------- session planner ---------- */
var FOCUS=['Build up and keeping the ball','Pressing and winning it back','Defending as a unit','Transitions','Finishing','Wide play and crossing','Set pieces','1v1 attacking and defending','First touch and receiving','Goalkeeping','Movement and fitness','Team spirit and mindset'];
var CORNERS=['Technical','Tactical','Physical','Psychological','Social'];
function teamSched(){var d={trainDay:2,trainStart:'20:00',trainEnd:'21:00',trainMins:60,matchDay:5,half:35,meetBefore:30,maxPersonal:2};var s=(S.settings&&S.settings.sched)||{};var out={trainDay:(Number(s.trainDay)!=null&&isFinite(Number(s.trainDay))?((Number(s.trainDay)%7)+7)%7:d.trainDay),trainStart:s.trainStart||d.trainStart,trainEnd:s.trainEnd||d.trainEnd,trainMins:Math.max(30,Math.min(120,Number(s.trainMins)||d.trainMins)),matchDay:(Number(s.matchDay)!=null&&isFinite(Number(s.matchDay))?((Number(s.matchDay)%7)+7)%7:d.matchDay),half:Math.max(10,Math.min(45,isFinite(parseFloat(s.half))?Number(s.half):(S.settings.half||d.half))),meetBefore:Math.max(0,Math.min(90,isFinite(parseFloat(s.meetBefore))?Number(s.meetBefore):d.meetBefore)),maxPersonal:Math.max(1,Math.min(3,Number(s.maxPersonal)||d.maxPersonal))};S.settings.sched=out;if(S.settings.half!==out.half){S.settings.half=out.half;}try{window.TLSched=out;if(window.TLFit&&TLFit.setSched)TLFit.setSched(out);}catch(e){}return out;}
function nextTrainDay(){var sch=teamSched();var js=(sch.trainDay+1)%7;var d=new Date();var add=(js-d.getDay()+7)%7;d.setDate(d.getDate()+add);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function nextWed(){return nextTrainDay();}
function planDraft(){var p=S.settings.plan;if(!p){p=S.settings.plan={focus:[],corner:[],date:nextWed(),num:String(plist().length||''),pitch:'One third of a 4G pitch, about 35 yards by the full width',equip:'10 size 5 balls, 10 size 4 balls, cones, mats, bibs in red, orange and yellow',ctx:''};}if(!p.date||p.date<isoToday())p.date=nextWed();if(!p.post||p.post.forDate!==p.date){var _ts=(teamSched().trainStart||'20:00');p.post={id:null,forDate:p.date,title:'',why:'',bring:'Boots, shin pads, a water bottle and a coat',time:_ts,place:"St Peter's High School, Orrell (half astro)",status:'draft'};}if(!Array.isArray(p.corner))p.corner=[];return p;}
function lastDone(){var a=Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return m.status==='done'&&!m.deleted;}).sort(function(a,b){return (b.date||'').localeCompare(a.date||'');});return a[0];}
function buildBrief(){
 var p=planDraft(),L=[];
 L.push('SESSION PLAN REQUEST: Wigan Junior Latics U15 Blues');
 L.push('Date: '+niceDate(p.date)+', 20:00 to 21:00 (60 minutes including setup and review)');
 L.push('Players expected: '+(p.num||'not set')+' (one goalkeeper)');
 L.push('Focus: '+(p.focus.length?p.focus.join('; '):'coach to suggest'));
 if(p.corner.length)L.push('FA four corners emphasis: '+p.corner.join(', '));
 L.push('Area: '+(p.pitch||'not set'));
 L.push('Equipment: '+(p.equip||'not set'));
 var m=lastDone();
 if(m){var sc=score(m);var gas=m.events.filter(function(e){return e.type==='ga'&&e.text;}).map(function(e){return e.text;});var ns=m.events.filter(function(e){return e.type==='note'&&e.text;}).map(function(e){return e.text;});
  L.push('Last match: '+(m.ha==='A'?'at ':'v ')+(m.opp||'opponent')+', '+sc[0]+'-'+sc[1]+(m.comp?' ('+m.comp+')':''));
  if(gas.length)L.push('How we conceded: '+gas.join('; '));
  if(ns.length)L.push('Coach notes from the match: '+ns.join('; '));
  if(m.notes)L.push('Match summary note: '+m.notes);}
 var low=statsFor().filter(function(r){return r.p.active!==false;}).sort(function(a,b){return a.mins-b.mins;}).slice(0,4).filter(function(r){return r.app>0||Object.keys(S.matches).length;}).map(function(r){return '#'+(r.p.num||'?')+' ('+Math.round(r.mins/60)+' min)';});
 if(low.length&&m)L.push('Fewest minutes so far, for development time: '+low.join(', '));
 if(p.ctx&&p.ctx.trim())L.push('Coach context: '+p.ctx.trim());
 if(p.useDev!==false){var dv=devBrief();if(dv)L.push(dv);}if(p.useMarks!==false){var fb=fmBrief();if(fb)L.push(fb);}
 L.push('');
 L.push('Please build the session to the project format. Use the Footy Coaching library first and name the source of any practice. Give Deano a named practice to lead. Include two objectives (one technical or tactical, one social or psychological), diagrams, STEP differentiation, odd number plans, coaching points, questions, and the review.');
 return L.join('\n');
}

/* ---------- coaches sessions library (coaches only, never shown to families) ---------- */
var SESS_SEED=[{id:'s20261028',date:'2026-11-18',title:'Win It, Spring',block:'Block 3, week 3 of 6',theme:'Structure and transitions',
 files:[{n:'Full session plan',id:'1JyN8YA-rH8BIMlr6u-zE8uK6tzDcuXUm'},{n:'Deano card (practice one)',id:'1YBMiHYMbJm6x6pGkh1HTon8wuGpmia2j'},{n:'Player sheet and parent note (post only when Tim says)',id:'14_N8gHCFI7yV6bcJWdExQnd5aNro9Q5r'}],videos:[{n:'FA Learning: Transition and forward passing (David Powderly)',u:'https://www.youtube.com/watch?v=E6lpk0a3DIg'},{n:'FA Learning: Speed of transition (Julie Chipchase)',u:'https://www.youtube.com/watch?v=erbczrf5__4'},{n:'Counter pressing rondo (Rangnick)',u:'https://www.youtube.com/watch?v=8GfPCjdkwHY'},{n:'3 v 2 continuous counter attack drill',u:'https://www.youtube.com/watch?v=tymO93Yetb0'},{n:'4 v 2 to 6 v 4 counter pressing drill',u:'https://www.youtube.com/watch?v=e5nqtVaOwaA'}],res:[{n:'Football DNA: Counter attacking in the attacking third (full session)',u:'https://footballdna.co.uk/sessions/transition-counter-attacking-in-the-attacking-third/'},{n:'Football DNA: Transition, recovering in transition (full session)',u:'https://footballdna.co.uk/sessions/transition-recovering-in-transition/'},{n:'Football DNA: Transition to attack after defending, countering',u:'https://footballdna.co.uk/sessions/transition-to-attack-after-defending/'},{n:'Football DNA: 4 v 3 transition wave game, defending to counter',u:'https://footballdna.co.uk/sessions/4-v-3-transition-wave-game/'},{n:'Football DNA: Full session, improving reaction on transition (video)',u:'https://footballdna.co.uk/sessions/full-session-transition-improving-reaction-on-transition/'},{n:'FA Learning: transition and counter attacking football',u:'https://learn.englandfootball.com/sessions/resources/2022/Transition-and-counter-attacking-football'}]}];
/* Session plans are private PDFs in Drive. The backend returns them behind the coach code, so no Google sign in is needed. */
var PLANS={};
function b64Blob(b64,mime){var bin=atob(b64),n=bin.length,u=new Uint8Array(n);for(var i=0;i<n;i++)u[i]=bin.charCodeAt(i);return new Blob([u],{type:mime||'application/pdf'});}
function planPaint(el,url,id){el.innerHTML='<button class="btn pri block" data-act="planOpen" data-id="'+esc(id)+'" data-n="'+esc(el.dataset.pname||'Session plan')+'">Open '+esc(el.dataset.pname||'the session plan')+'</button><p class="small muted">Opens full screen inside Touchline. No Google sign in needed. Use Back to come out.</p>';}
function planFail(el,id,msg){el.innerHTML='<p class="muted">'+esc(msg||'Could not load the plan.')+'</p><button class="btn block" data-act="planRetry" data-id="'+esc(id)+'">Try again</button><a class="btn block" style="margin-top:8px" data-ext="1" data-drive="1" target="_blank" rel="noopener" href="https://drive.google.com/file/d/'+esc(id)+'/view">Open in Drive (Google sign in needed)</a>';}
function planInit(){
 document.querySelectorAll('.planhost').forEach(function(el){
  var id=el.dataset.pid;if(!id)return;
  if(PLANS[id]){planPaint(el,PLANS[id].url,id);return;}
  dvFetch(id).then(function(){
   var cur=document.querySelector('.planhost[data-pid="'+id+'"]');if(cur)planPaint(cur,PLANS[id].url,id);
  }).catch(function(e){
   var cur=document.querySelector('.planhost[data-pid="'+id+'"]');if(cur)planFail(cur,id,dvMsg(e));
  });
 });
}
/* ---------- in-app Drive viewer: library PDFs, session plans, images, videos, Docs and Slides (as PDF) ----------
   The backend (file.get, folder.list) checks the coach code and that the file sits under a Footy Coaching folder.
   Nothing is sent anywhere else. Drive stays as a fallback button only. */
function driveId(u){var m=String(u||'').match(/^https?:\/\/(?:drive|docs)\.google\.com\/(?:file\/d\/|drive\/(?:u\/\d+\/)?folders\/|(?:document|presentation|spreadsheets|drawings)\/d\/|open\?(?:.*&)?id=|uc\?(?:.*&)?id=)([A-Za-z0-9_-]{20,80})/);if(!m)return null;return {id:m[1],folder:/\/folders\//.test(u)};}
function dvMsg(e){var m=(e&&e.message)||'';return /network|fetch|failed|load/i.test(m)?'No signal. This needs a connection the first time.':(m||'Could not open that file.');}
function dvFetch(id){if(PLANS[id])return Promise.resolve(PLANS[id]);return call('file.get',{id:id}).then(function(d){var r={url:URL.createObjectURL(b64Blob(d.b64,d.mime)),mime:d.mime,kind:d.kind||(/pdf/.test(d.mime)?'pdf':/^image/.test(d.mime)?'image':/^video/.test(d.mime)?'video':''),name:d.name||''};PLANS[id]=r;return r;});}
var PDFJS=null;
function pdfLib(){if(PDFJS)return PDFJS;PDFJS=import(new URL('vendor/pdfjs/pdf.min.mjs',document.baseURI).href).then(function(m){m.GlobalWorkerOptions.workerSrc=new URL('vendor/pdfjs/pdf.worker.min.mjs',document.baseURI).href;return m;}).catch(function(e){PDFJS=null;throw e;});return PDFJS;}
function dvShell(title,driveUrl){var old=document.getElementById('dview');if(old)old.remove();
 var d=document.createElement('div');d.id='dview';d.setAttribute('role','dialog');d.setAttribute('aria-label',title||'Viewer');
 d.style.cssText='position:fixed;inset:0;z-index:2100;background:#0b1020;display:flex;flex-direction:column';
 d.innerHTML='<div style="display:flex;gap:8px;padding:8px;background:#111;align-items:center"><button id="dvback" style="min-height:48px;min-width:96px;font:inherit;font-weight:700;border-radius:12px;border:1px solid #444;background:#222;color:#fff">&larr; Back</button><div id="dvtitle" style="flex:1;color:#fff;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(title||'')+'</div><span id="dvzoom" style="display:none;gap:6px"><button data-z="-1" aria-label="Zoom out" style="min-height:48px;min-width:48px;border-radius:12px;border:1px solid #444;background:#222;color:#fff;font-size:20px">&minus;</button><button data-z="1" aria-label="Zoom in" style="min-height:48px;min-width:48px;border-radius:12px;border:1px solid #444;background:#222;color:#fff;font-size:20px">+</button></span></div><div id="dvbody" style="flex:1;overflow:auto;-webkit-overflow-scrolling:touch;color:#fff"><p style="padding:16px">Opening...</p></div><div id="dvfoot" style="padding:6px 8px;background:#111;text-align:center"><a data-ext="1" data-drive="1" target="_blank" rel="noopener" href="'+esc(driveUrl)+'" style="color:#9ab;font-size:13px">Not showing? Open in Drive instead (Google sign in needed)</a></div>';
 document.body.appendChild(d);
 var close=function(){d.remove();window.removeEventListener('popstate',onpop);};
 var onpop=function(){close();};
 try{history.pushState({dview:1},'');window.addEventListener('popstate',onpop);}catch(e){}
 d.querySelector('#dvback').onclick=function(){if(history.state&&history.state.dview)history.back();else close();};
 return d;}
function dvPdf(d,url){var body=d.querySelector('#dvbody'),zoom=1,doc=null,gen=0;
 function paint(){var my=++gen;body.innerHTML='';var w=Math.min(body.clientWidth||360,1400)-8;
  for(var i=1;i<=doc.numPages;i++){(function(n){var c=document.createElement('canvas');c.style.cssText='display:block;margin:4px auto;background:#fff;max-width:none';c.setAttribute('aria-label','Page '+n);body.appendChild(c);
   doc.getPage(n).then(function(pg){if(my!==gen)return;var v0=pg.getViewport({scale:1}),sc=w*zoom/v0.width,dpr=Math.min(window.devicePixelRatio||1,2),v=pg.getViewport({scale:sc*dpr});c.width=v.width;c.height=v.height;c.style.width=(v.width/dpr)+'px';c.style.height=(v.height/dpr)+'px';return pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;}).catch(function(){});})(i);}}
 return pdfLib().then(function(lib){return lib.getDocument({url:url,isEvalSupported:false}).promise;}).then(function(p){doc=p;var z=d.querySelector('#dvzoom');z.style.display='flex';z.onclick=function(e){var b=e.target.closest('[data-z]');if(!b)return;zoom=Math.max(0.5,Math.min(4,zoom*(b.dataset.z==='1'?1.4:1/1.4)));paint();};paint();});}
function dvShow(d,r){var body=d.querySelector('#dvbody');
 if(r.kind==='pdf')return dvPdf(d,r.url).catch(function(){body.innerHTML='<iframe title="'+esc(r.name)+'" src="'+r.url+'" style="width:100%;height:100%;border:0;background:#fff"></iframe>';});
 if(r.kind==='image'){body.innerHTML='<div style="display:flex;align-items:center;justify-content:center;min-height:100%"><img src="'+r.url+'" alt="'+esc(r.name)+'" style="max-width:100%;height:auto"></div>';return Promise.resolve();}
 if(r.kind==='video'){body.innerHTML='<div style="display:flex;align-items:center;justify-content:center;min-height:100%"><video src="'+r.url+'" controls playsinline style="width:100%;max-height:100%"></video></div>';return Promise.resolve();}
 body.innerHTML='<p style="padding:16px">This type of file cannot be shown in the app yet. Use the Drive button below.</p>';return Promise.resolve();}
function dvErr(d,id,msg,folder){var body=d.querySelector('#dvbody');body.innerHTML='<div style="padding:16px"><p>'+esc(msg)+'</p><button class="btn block" id="dvretry">Try again</button></div>';body.querySelector('#dvretry').onclick=function(){d.remove();driveView(id,d.getAttribute('aria-label'),folder);};}
function driveView(id,title,folder){
 var durl=folder?'https://drive.google.com/drive/folders/'+id:'https://drive.google.com/file/d/'+id+'/view';
 var d=dvShell(title||(folder?'Folder':'File'),durl);
 if(folder){return call('folder.list',{id:id}).then(function(r){d.querySelector('#dvtitle').textContent=r.name||title||'Folder';var body=d.querySelector('#dvbody');
   body.innerHTML=r.items.length?'<div style="padding:8px">'+r.items.map(function(x){return '<button data-fid="'+esc(x.id)+'" data-fk="'+esc(x.kind)+'" data-fn="'+esc(x.name)+'" style="display:block;width:100%;text-align:left;min-height:48px;margin:4px 0;padding:10px 12px;border-radius:12px;border:1px solid #334;background:#16203a;color:#fff;font:inherit">'+(x.kind==='folder'?'&#128193; ':x.kind==='video'?'&#9654; ':x.kind==='image'?'&#128444; ':'&#128196; ')+esc(x.name)+'</button>';}).join('')+'</div>':'<p style="padding:16px">This folder is empty.</p>';
   body.onclick=function(e){var b=e.target.closest('[data-fid]');if(!b)return;driveView(b.dataset.fid,b.dataset.fn,b.dataset.fk==='folder');};
  }).catch(function(e){dvErr(d,id,dvMsg(e),true);});}
 return dvFetch(id).then(function(r){if(!document.body.contains(d))return;if(r.name&&!title)d.querySelector('#dvtitle').textContent=r.name;return dvShow(d,r);}).catch(function(e){if(document.body.contains(d))dvErr(d,id,dvMsg(e),false);});}
window.driveView=driveView;window.driveId=driveId;
function sessAll(){var m={},L=[];SESS_SEED.concat(S.settings.sessions||[]).forEach(function(x){if(x.deleted)return;if(m[x.id]){var o=m[x.id];(x.files||[]).forEach(function(f){if(!o.files.some(function(g){return g.id===f.id;}))o.files.push(f);});(x.videos||[]).forEach(function(v){if(!o.videos.some(function(g){return g.u===v.u;}))o.videos.push(v);});}else{m[x.id]={id:x.id,date:((S.settings.seedDate||{})[x.id])||x.date,title:x.title,block:x.block||'',theme:x.theme||'',files:(x.files||[]).slice(),videos:(x.videos||[]).slice(),res:(x.res||[]).slice(),built:x.built,plan:x.plan,intro:x.intro,learn:x.learn,time:x.time,place:x.place,groups:x.groups,coach:x.coach,roles:x.roles,wssp:x.wssp,rc:x.rc};L.push(m[x.id]);}});return L.sort(function(a,b){return a.date<b.date?1:-1;});}
function driveId(u){var m=String(u).match(/\/d\/([\w-]{20,})/)||String(u).match(/[?&]id=([\w-]{20,})/);return m?m[1]:'';}
function sessUser(id){var L=S.settings.sessions=S.settings.sessions||[];var r=L.filter(function(x){return x.id===id;})[0];if(!r){r={id:id,files:[],videos:[]};L.push(r);}return r;}
function vidEmbed(u){var y=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);if(y)return 'https://www.youtube-nocookie.com/embed/'+y[1]+'?rel=0&playsinline=1';var v=u.match(/vimeo\.com\/(?:video\/)?(\d+)/);if(v)return 'https://player.vimeo.com/video/'+v[1];var d=driveId(u);if(d&&/drive\.google/.test(u))return 'https://drive.google.com/file/d/'+d+'/preview';return '';}

/* ---------- animated drills (generic labels only, no names, safe for a public page) ---------- */
var ANIMS=[
{id:'a28p1',sess:'s20261028',title:'Practice one: Spring Gates (Deano leads)',w:25,h:35,
 script:'Right lads. Four v four. Two of you inside, two wide. Wide lads, you wait in your lane, high up the pitch. Do not come inside until your team wins it. Score through the gate. Win it, secure it, go. Inside eight seconds it is double. Use a wide lad and it is treble. Four minutes. I will change something halfway. Go.',
 gates:[[10.5,14.5,0],[10.5,14.5,35]],chan:[5,20],
 ents:[['R1','r',9,26],['R2','r',16,26],['R3','r',2.5,8],['R4','r',22.5,8],['Y1','y',12.5,18],['Y2','y',8,12],['Y3','y',2.5,30],['Y4','y',22.5,30],['b','b',12.5,19.5]],
 steps:[
 {c:'Yellow have it. Wide lads wait high and wide in their lane.',mv:{b:[12.5,21]}},
 {c:'Red win it. SECURE it. Ball under your foot.',mv:{R1:[11.5,21.5],b:[11.5,21],Y1:[12.5,24],Y2:[9,17]}},
 {c:'SUPPORT: nearest lad gets beyond him. SPRING: wide lads go now.',mv:{R2:[14,12],R3:[5.5,12],R4:[19.5,12],Y3:[6,26],Y4:[19,26]}},
 {c:'Pass forward. Eight seconds to score is double. Through a wide lad is treble.',mv:{b:[14,12.5],R2:[13.5,8]}},
 {c:'Score through the gate. Now reset: win it, secure it, go.',mv:{b:[12.5,-0.6],R2:[12.5,3]}}]},
{id:'a28p2a',sess:'s20261028',title:'Practice two A: Win It, Spring',w:55,h:35,
 goals:[[0,14.5,20.5],[55,14.5,20.5]],mid:27.5,mats:[[31,5],[31,17.5],[31,30]],
 ents:[['R1','g',2.6,17.5],['R2','r',8,11],['R3','r',8,24],['R4','r',14,17.5],['R5','r',18,17.5],['O1','r',31,5],['O2','r',31,17.5],['O3','r',31,30],
  ['Y1','y',25,17.5],['Y2','y',22,23],['Y3','y',23,10],['Y4','y',21,29],['Y5','y',21,5],['Y6','y',44,11],['Y7','y',44,24],['Y8','g',52.4,17.5],['b','b',25.6,17.5]],
 steps:[
 {c:'Yellow attack, five against four and the keeper.',mv:{Y1:[20,17.5],b:[20.6,17.5],Y3:[19,11],Y2:[18,23]}},
 {c:'Red win it. SECURE it. First touch away from pressure.',mv:{R4:[16.5,17.5],b:[16.5,17.5]}},
 {c:'THREE seconds. SUPPORT: nearest lad gets beyond the ball.',mv:{R5:[22,13],Y1:[17,17.5],Y3:[17,14],Y2:[17,21]}},
 {c:'Pass forward to an outlet on the mats.',mv:{b:[31,17.5]}},
 {c:'SPRING: wide lads go the moment we win it.',mv:{O1:[40,9],O3:[40,26],R5:[30,14],Y6:[46,14],Y7:[46,22]}},
 {c:'Goal inside eight seconds is worth two.',mv:{b:[36,12],O1:[43,10]}},
 {c:'Finish.',mv:{b:[54.4,16.5],Y8:[52.4,15]}}]},
{id:'a28p2b',sess:'s20261028',title:'Practice two B: Lose It, Fight It',w:55,h:35,
 goals:[[0,14.5,20.5],[55,14.5,20.5]],mid:27.5,mats:[[31,5],[31,17.5],[31,30]],
 ents:[['R1','g',2.6,17.5],['R2','r',8,11],['R3','r',8,24],['R4','r',14,17.5],['R5','r',18,17.5],['O1','r',31,5],['O2','r',31,17.5],['O3','r',31,30],
  ['Y1','y',13,9],['Y2','y',14,22],['Y3','y',21,29],['Y4','y',21,5],['Y5','y',22,17.5],['Y6','y',44,11],['Y7','y',44,24],['Y8','g',52.4,17.5],['b','b',11,10.6]],
 steps:[
 {c:'Yellow lose it. Nobody puts their arms up. Nobody turns away.',mv:{b:[9.4,11],R2:[9.4,11]}},
 {c:'FIVE. Nearest two squeeze the ball for five seconds.',mv:{Y1:[11,10.5],Y2:[11.5,15]}},
 {c:'Everyone else gets goal side, behind the ball.',mv:{Y3:[26,26],Y4:[26,9],Y5:[27,17.5]}},
 {c:'Win it back and your next goal is double.',mv:{b:[11.2,10.8],Y1:[11.2,10.8]}},
 {c:'Spring. Go.',mv:{b:[1,17.5],Y1:[5,14],Y2:[6,20]}}]}
];
var anS={id:null,i:0,tm:null,play:false,voice:false};
function say(t){try{if(!window.speechSynthesis)return false;speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(String(t||'').replace(/\bDeano\b/g,'Deeno'));u.lang='en-GB';var v=speechSynthesis.getVoices().filter(function(x){return /en[-_]GB/i.test(x.lang);})[0];if(v)u.voice=v;u.rate=.95;speechSynthesis.speak(u);return true;}catch(e){return false;}}
function sayStop(){try{speechSynthesis.cancel();}catch(e){}}
function anOf(id){return ANIMS.filter(function(a){return a.id===id;})[0];}
function anSvg(a){var w=a.w,h=a.h,o='<svg class="ansvg" viewBox="-4 -4 '+(w+8)+' '+(h+8)+'" role="img" aria-label="'+esc(a.title)+'"><rect x="-4" y="-4" width="'+(w+8)+'" height="'+(h+8)+'" fill="#e6eee1"/><rect x="0" y="0" width="'+w+'" height="'+h+'" fill="#2f7d3a" stroke="#fff" stroke-width=".25"/>';
 if(a.mid)o+='<line x1="'+a.mid+'" y1="0" x2="'+a.mid+'" y2="'+h+'" stroke="#fff" stroke-width=".2"/>';
 (a.goals||[]).forEach(function(g){o+='<rect x="'+(g[0]===0?-1.2:g[0])+'" y="'+g[1]+'" width="1.2" height="'+(g[2]-g[1])+'" fill="none" stroke="#fff" stroke-width=".3"/>';});
 (a.gates||[]).forEach(function(g){o+='<polygon points="'+g[0]+','+(g[2]+0.6)+' '+(g[0]+0.9)+','+(g[2]+0.6)+' '+(g[0]+0.45)+','+(g[2]-0.4)+'" fill="#6a3d9a"/><polygon points="'+g[1]+','+(g[2]+0.6)+' '+(g[1]+0.9)+','+(g[2]+0.6)+' '+(g[1]+0.45)+','+(g[2]-0.4)+'" fill="#6a3d9a"/>';});
 (a.chan||[]).forEach(function(x){o+='<line x1="'+x+'" y1="0" x2="'+x+'" y2="'+h+'" stroke="#fff" stroke-width=".18" stroke-dasharray="1 1"/>';});
 (a.mats||[]).forEach(function(m){o+='<rect x="'+(m[0]-1.5)+'" y="'+(m[1]-1.5)+'" width="3" height="3" fill="#f2b705" opacity=".55"/>';});
 a.ents.forEach(function(e){var id=e[0],t=e[1],x=e[2],y=e[3];if(t==='b')o+='<g id="an_'+id+'" class="anent" style="transform:translate('+x+'px,'+y+'px)"><circle r=".65" fill="#fff" stroke="#111" stroke-width=".15"/></g>';else{var col=t==='r'?'#d62828':t==='y'?'#f2b705':'#2a9d8f';o+='<g id="an_'+id+'" class="anent" style="transform:translate('+x+'px,'+y+'px)"><circle r="1.35" fill="'+col+'" stroke="#fff" stroke-width=".2"/><text y=".5" text-anchor="middle" font-size="1.3" font-weight="700" fill="'+(t==='y'?'#111':'#fff')+'">'+id+'</text></g>';}});
 return o+'</svg>';}
function anPos(a,upto){var P={};a.ents.forEach(function(e){P[e[0]]=[e[2],e[3]];});for(var i=0;i<=upto;i++){var m=a.steps[i].mv;for(var k in m)P[k]=m[k];}return P;}
function anShow(i,instant){var a=anOf(anS.id);if(!a)return;anS.i=Math.max(0,Math.min(a.steps.length-1,i));var P=anPos(a,anS.i);for(var k in P){var el=document.getElementById('an_'+k);if(el){el.style.transition=instant?'none':'transform 1.1s ease-in-out';el.style.transform='translate('+P[k][0]+'px,'+P[k][1]+'px)';}}
 var c=$('#an_cap');if(c)c.textContent=(anS.i+1)+' of '+a.steps.length+': '+a.steps[anS.i].c;if(anS.voice&&!instant)say(a.steps[anS.i].c);}
function anStop(){clearTimeout(anS.tm);anS.play=false;sayStop();var b=$('#an_pp');if(b)b.textContent='Play';}
function anTick(){var a=anOf(anS.id);if(!a||!anS.play)return;if(anS.i>=a.steps.length-1){anStop();return;}anShow(anS.i+1);anS.tm=setTimeout(anTick,2400);}
function anCard(sid){var L=ANIMS.filter(function(a){return a.sess===sid;});if(!L.length)return '';var a=anOf(anS.id)&&anOf(anS.id).sess===sid?anOf(anS.id):L[0];anS.id=a.id;
 return '<div class="card"><h3 style="margin-top:0">Watch it move</h3><p class="small muted">Labels are shirt style codes only, no names. R is red, Y is yellow, green is the keeper.</p><div class="chips">'+L.map(function(x){return '<button class="chip'+(x.id===a.id?' on':'')+'" data-act="anPick" data-id="'+x.id+'">'+esc(x.title)+'</button>';}).join('')+'</div><div id="an_box">'+anSvg(a)+'</div><p id="an_cap" style="font-weight:700;margin:8px 0"></p><div class="row"><button class="btn" data-act="anPrev">Back</button><button class="btn pri" id="an_pp" data-act="anPlay">Play</button><button class="btn" data-act="anNext">Next</button><button class="btn" data-act="anRestart">Restart</button></div><div class="row" style="margin-top:8px"><button class="btn'+(anS.voice?' pri':'')+'" data-act="anVoice">Voice: '+(anS.voice?'on':'off')+'</button>'+(a.script?'<button class="btn" data-act="anScript">Hear the coach script</button>':'')+'</div></div>';}
function anInit(){if(anS.id&&$('#an_box')){anShow(0,true);}}

/* ---------- football library: embeddable clips on any topic (YouTube clips with embedding on) ---------- */
var LIB=[
{k:'Tactics and shape',c:[['dhmCwI5vAlE','What is positional play','Tifo Football'],['jJGwvHb8fWs','Pressing variations in a 4 3 3','Modern Soccer Coach'],['-BzSVGMRQ7Y','4 3 3 formation explained','Thinking About Football'],['vb95htEzTvk','Best tactical shapes for 9 v 9 youth games','Modern Soccer Coach'],['Rx5h7qle50k','Pressing masterclass, small sided games','The Coaching Manual']]},
{k:'Positional awareness',c:[['vf0AkYAL6Ig','Boost your scanning skills','Train Effective'],['rsMJJCnJ3Rc','Playing as a centre midfielder: movement and position','The Intelligent Footballer'],['HdbSfHdMUXc','5 rules on body position','2v1football'],['oaR__oC-FNw','Session plan: body shape and scanning','Keepitonthedeck'],['rhSxSFtyw0A','Improve vision and awareness','Unisport']]},
{k:'Transition',c:[['E6lpk0a3DIg','Transition and forward passing','FA Learning'],['erbczrf5__4','Speed of transition','FA Learning'],['8GfPCjdkwHY','Counter pressing rondo','Rangnick'],['tymO93Yetb0','3 v 2 continuous counter attack','Drill video'],['e5nqtVaOwaA','4 v 2 to 6 v 4 counter pressing','Drill video']]},
{k:'Defending',c:[['BSxTsaOnGII','Centre back positioning in 10 minutes','Football Fundamentals'],['tL27ejdGWJ4','Rules for beating 1 v 1 defending','Unisport'],['ulf9H1S31Vw','5 basic defending secrets','Will John'],['uIKOdSgcMIk','How to play as a centre back','MitsoJR']]},
{k:'First touch and receiving',c:[['OSdPtoqEtbk','5 ways to receive and turn','Unisport'],['63jp5z5v-xI','The half turn for a centre midfielder','The Intelligent Footballer'],['MkPq9l86KZE','Receiving and turning','Cincy SC'],['B-3NAfxsrJY','First touch hack','Unisport']]},
{k:'Wingers and attacking runs',c:[['1-djIFi4OdA','How to play as a winger','ForPro'],['sDECFvEkoak','Top 3 movements for wingers','Train Effective'],['C_s0FUuaRz8','The run in behind as a winger','5AMFootball'],['It8Z2kddxpM','Winger 3 basic movements','GEDFOOTBALL']]},
{k:'Goalkeeping',c:[['nWAV9OHcRoY','Goalkeeper positioning','Ground Glory Goalkeeping'],['B37VY1WPRwY','Distribution techniques','OP1GK'],['tIANXPQ8acs','Where to stand for crosses','Club Connection'],['Y_Oll67U9IQ','Complete distribution tutorial',"Conor O'Keefe"]]},
{k:'Laws of the game',c:[['GePlbCsGniA','Offside in under 2 minutes','LifeOnPaul'],['vffI6MjQG5I','Understanding offside','Paul Spacey'],['kPv7Hm2Z9OY','Simple offside examples','Catalan Soccer'],['LGrnWHnlUJA','Offside explained in 5 minutes','Football Explained']]},
{k:'Mindset',c:[['vngS_syKhl8','Be confident in football','Football Protocol'],['uQcryTiyujc','Feel confident on the ball','Unisport'],['AAHgD8vk3ec','Build a powerful mentality','Unisport'],['9_8SwnueNCw','If you feel like giving up on football','Unisport']]},
{k:'Warm ups',c:[['G2HRt2-wZ-s','Full dynamic warm up','Coach Javi'],['jMoX-UJammY','Pro warm up, no equipment','The Football Folio']]}
];
function libAll(){var u=S.settings.libx||[];var L=LIB.map(function(t){return {k:t.k,c:t.c.slice()};});u.forEach(function(x){var t=L.filter(function(y){return y.k===x.k;})[0];if(!t){t={k:x.k,c:[]};L.push(t);}t.c.push([x.id,x.n,x.by||'Added',1]);});return L;}
function vLib(){
 var L=libAll(),ki=view.lk!=null&&L[view.lk]?view.lk:0,t=L[ki],cur=view.lc!=null&&t.c[view.lc]?t.c[view.lc]:null;
 var h=intro('Football clips on any topic. Tactics, awareness, positions, rules, mindset. Tap one to play it here.')+'<h2 style="margin:6px 0">Football library</h2><p class="small muted">Public YouTube clips with embedding switched on. Check a clip first, then use it. For clips with children in them, think about whether it suits the lads.</p>';
 h+='<div class="chips">'+L.map(function(x,i){return '<button class="chip'+(i===ki?' on':'')+'" data-act="libTopic" data-i="'+i+'">'+esc(x.k)+'</button>';}).join('')+'</div>';
 h+='<div class="card">'+(cur?'<iframe class="libplay" title="'+esc(cur[1])+'" src="https://www.youtube-nocookie.com/embed/'+esc(cur[0])+'?rel=0&playsinline=1" allow="autoplay; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe><p style="font-weight:700;margin:8px 0 0">'+esc(cur[1])+'</p><p class="small muted">'+esc(cur[2])+'</p><button type="button" class="btn block tl-share-btn" style="margin-top:10px;min-height:48px" data-tlshare="1" data-title="'+esc(cur[1])+'" data-text="'+esc(cur[1])+'" data-url="https://www.youtube.com/watch?v='+esc(cur[0])+'" aria-label="Share '+esc(cur[1])+'">Share</button>':'<p class="muted">Pick a clip.</p>')+'</div>';
 h+=t.c.map(function(c,i){return '<div class="it"><div class="grow"><b>'+esc(c[1])+'</b><div class="small muted">'+esc(c[2])+'</div></div><button class="btn'+(i===view.lc?' pri':'')+'" data-act="libPlay" data-i="'+i+'">Play</button>'+(c[3]?'<button class="btn" data-act="libDel" data-id="'+esc(c[0])+'">Remove</button>':'')+'</div>';}).join('');
 h+='<div class="card"><h3 style="margin-top:0">Add a clip to '+esc(t.k)+'</h3><input id="lb_n" placeholder="Name"><input id="lb_u" placeholder="YouTube link" style="margin-top:6px"><button class="btn block" style="margin-top:8px" data-act="libAdd">Add clip</button></div>';
 return h;}
/* ---------- resource library (coach) ---------- */
var RQ=null,RQN=0,RQT=0,RQERR='';
function libReqLoad(force){if(!CODE)return;if(!force&&now()-RQT<60000)return;RQT=now();call('lib.req.list').then(function(d){var n=(d.rows||[]).filter(function(r){return r.status==='new';}).length,ch=n!==RQN||!RQ;RQ=d;RQN=n;RQERR='';if(ch||force)render(true);}).catch(function(e){RQERR=String(e&&e.message||e);if(force)render(true);});}
function libReady(){if(window.LIBD)return true;if(!window.__lbl){window.__lbl=1;var sc=document.createElement('script');sc.src='lib.js?v=120';sc.onload=function(){render(true);};document.head.appendChild(sc);}return false;}
function libEff(r){var A=S.settings.libAud||{},P=S.settings.libApp||{},U=S.settings.libPub||[];return {aud:A[r.id]||r.aud,ap:!!(r.appr||P[r.id]),pub:U.indexOf(r.id)>-1};}function libIsTactx(r){return !!(r&&(r.tag==='tactx'||r.by==='Tactx'));}function libCostTag(r){if(!r||!r.paid)return '';return '<span class="tag">'+(libIsTactx(r)?'Members, link only':'Paid, link only')+'</span> ';}
function libToks(s){return String(s||'').toLowerCase().split(/[^a-z0-9]+/).filter(function(w){return w.length>2;});}
function libSuggest(text,max){var q=libToks(text),L=window.LIBL?window.LIBL():[];return L.map(function(r){var e=libEff(r),hay=libToks(r.title+' '+r.by+' '+window.TOPICS[r.t]+' '+(r.tag?'352 back three wing back':'')),s=0;q.forEach(function(w){if(hay.indexOf(w)>-1)s+=2;else if(hay.some(function(x){return x.indexOf(w)===0||w.indexOf(x)===0;}))s+=1;});return {r:r,s:s,ok:e.ap&&e.aud!=='c'};}).filter(function(x){return x.ok&&x.s>0;}).sort(function(a,b){return b.s-a.s;}).slice(0,max||4).map(function(x){return x.r;});}
var AUDN={c:'Coach only',p:'Players',b:'Players and parents'};
function libEmbed(r){if(!r)return '';var u='';if(r.emb==='y')u=window.LIBYT(r.url);else if(r.emb==='x'){var m=r.url.match(/status\/(\d+)/);if(m)u='https://platform.twitter.com/embed/Tweet.html?id='+m[1]+'&dnt=true';}else if(r.emb==='i'){var c=r.url.match(/\/p\/([\w-]+)/);if(c)u='https://www.instagram.com/p/'+c[1]+'/embed';}
 return u?'<div class="card"><iframe class="libplay" style="'+(r.emb==='y'?'':'height:560px')+'" title="'+esc(r.title)+'" src="'+esc(u)+'" allow="autoplay; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe><p style="font-weight:700;margin:8px 0 0">'+esc(r.title)+'</p></div>':'<div class="card"><p class="muted">This one opens on its own site. Use Open.</p></div>';}
function vRL(){
 if(!libReady())return intro('Loading the library.')+'<p class="muted">Loading...</p>';
 var f=view.lf||(view.lf={a:'',t:-1,p:'',m:'',g:'',q:''}),L=window.LIBL(),T=window.TOPICS,TG=window.TAGS||{};
 var q=(f.q||'').toLowerCase();
 var rows=L.filter(function(r){var e=libEff(r);return (!f.a||e.aud===f.a)&&(f.t<0||r.t===f.t)&&(!f.p||(f.p==='paid')===r.paid)&&(!f.m||r.fmt===f.m)&&(!f.g||r.tag===f.g)&&(!q||(r.title+' '+r.by).toLowerCase().indexOf(q)>-1);});
 var napp=L.filter(function(r){var e=libEff(r);return e.ap&&e.aud!=='c';}),npub=(S.settings.libPub||[]).length;
 var h=intro('Every coaching resource in one place. Filter it, approve what players can see, and answer their requests.')+'<h2 style="margin:6px 0">Library</h2><p class="small muted">Players only ever see items you have approved and published. X and Instagram stay coach only. Paid sources are links only. Tactx items marked Members are included with your Tactx membership and still open on Tactx.</p>';
 /* requests */
 h+='<div class="card" style="border-color:#FFB81C"><h3 style="margin-top:0">Requests'+(RQN?' <span class="tag" style="background:#FFB81C;color:#1b1200">'+RQN+' new</span>':'')+'</h3>';
 if(RQERR)h+='<p class="small muted">Requests are not switched on yet. The backend needs the library update (library.gs). '+esc(RQERR)+'</p>';
 else if(!RQ)h+='<p class="small muted">Loading requests...</p><button class="btn" data-act="rqLoad">Refresh</button>';
 else{var pend=(RQ.rows||[]).filter(function(r){return r.status==='new';});
  h+=pend.length?pend.map(function(r){var it=r.item?L.filter(function(x){return x.id===r.item;})[0]:null,sg=libSuggest(r.text||(it&&it.title)||'',4).filter(function(x){return !it||x.id!==it.id;});
   return '<div class="card" style="margin:8px 0"><b>Shirt '+esc(r.num||'?')+'</b> asked for: '+esc(r.text||(it?it.title:'an item'))+(it?'<div class="small muted">Item: '+esc(it.title)+'</div>':'')+'<div class="row wrap2" style="margin-top:6px">'+(it?'<button class="btn pri" data-act="rqDo" data-id="'+esc(r.id)+'" data-d="approve" data-item="'+esc(it.id)+'">Approve this</button>':'')+sg.map(function(x){return '<button class="btn" data-act="rqDo" data-id="'+esc(r.id)+'" data-d="swap" data-item="'+esc(x.id)+'">'+(it?'Swap: ':'Give: ')+esc(x.title.slice(0,40))+'</button>';}).join('')+'</div>'+(!it&&!sg.length?'<p class="small muted">Nothing approved matches. Approve something below first, then use Give.</p>':'')+'<input id="rqn_'+esc(r.id)+'" maxlength="140" placeholder="Short note to the player (needed to decline)" style="margin-top:6px"><button class="btn block" style="margin-top:6px" data-act="rqDo" data-id="'+esc(r.id)+'" data-d="decline">Decline with this note</button></div>';}).join(''):'<p class="small muted">Nothing waiting.</p>';
  h+='<button class="btn" data-act="rqLoad">Refresh</button>';}
 h+='</div>';
 /* publish and give */
 h+='<div class="card"><h3 style="margin-top:0">Players</h3><p class="small muted">'+napp.length+' approved for players. '+npub+' published. Tap Approve on an item, then Publish.</p><button class="btn pri block" data-act="lfPub">Publish approved items to players</button>'+(napp.length?'<label style="margin-top:10px">Give an item to shirt numbers</label><select id="lg_i">'+napp.map(function(r){return '<option value="'+esc(r.id)+'">'+esc(r.title.slice(0,60))+'</option>';}).join('')+'</select><input id="lg_n" placeholder="Shirt numbers, e.g. 4, 7, 10" style="margin-top:6px"><button class="btn block" style="margin-top:6px" data-act="lfGive">Give it</button>':'')+'</div>';
 /* filters */
 var ch=function(act,v,on,lab){return '<button class="chip'+(on?' on':'')+'" data-act="'+act+'" data-v="'+esc(v)+'">'+esc(lab)+'</button>';};
 h+='<div class="card"><input id="lf_q" placeholder="Search the library" value="'+esc(f.q||'')+'"><button class="btn block" style="margin-top:6px" data-act="lfq">Search</button>'
  +'<label>Who can see it</label><div class="chips">'+ch('lfA','',!f.a,'All')+['c','p','b'].map(function(k){return ch('lfA',k,f.a===k,AUDN[k]);}).join('')+'</div>'
  +'<label>Topic</label><div class="chips">'+ch('lfT','-1',f.t<0,'All')+T.map(function(x,i){return ch('lfT',String(i),f.t===i,x);}).join('')+'</div>'
  +'<label>Cost</label><div class="chips">'+ch('lfP','',!f.p,'All')+ch('lfP','free',f.p==='free','Free')+ch('lfP','paid',f.p==='paid','Paid')+'</div>'
  +'<label>Format</label><div class="chips">'+ch('lfM','',!f.m,'All')+Object.keys(window.LIBF).map(function(k){return ch('lfM',k,f.m===k,window.LIBF[k]);}).join('')+'</div>'
  +'<label>Collection</label><div class="chips">'+ch('lfG','',!f.g,'All')+Object.keys(TG).map(function(k){return ch('lfG',k,f.g===k,TG[k]);}).join('')+'</div></div>';
 var cur=view.lw?L.filter(function(x){return x.id===view.lw;})[0]:null;if(cur)h+=libEmbed(cur);
 h+='<p class="small muted">'+rows.length+' of '+L.length+' shown</p>';
 h+=rows.slice(0,80).map(function(r){var e=libEff(r);return '<div class="it" style="flex-wrap:wrap"><div class="grow"><b>'+esc(r.title)+'</b><div class="small muted">'+esc(r.by)+' &middot; '+esc(T[r.t])+' &middot; '+esc(window.LIBF[r.fmt]||'')+(r.tag&&TG[r.tag]?' &middot; '+esc(TG[r.tag]):'')+'</div><div class="small">'+libCostTag(r)+'<span class="tag">'+AUDN[e.aud]+'</span> '+(r.u15?'<span class="tag" style="background:#14532d">U15 ok</span> ':'<span class="tag">U15 not checked</span> ')+(e.ap?'<span class="tag" style="background:#14532d">Approved</span> ':'')+(e.pub?'<span class="tag" style="background:#14532d">Published</span>':'')+'</div></div>'
  +(r.emb!=='l'?'<button class="btn'+(view.lw===r.id?' pri':'')+'" data-act="lfWatch" data-id="'+esc(r.id)+'">Watch</button>':'')+'<a class="btn" data-ext="1" target="_blank" rel="noopener" href="'+esc(r.url)+'">Open</a>'
  +'<button class="btn" data-act="lfAud" data-id="'+esc(r.id)+'">Audience</button><button class="btn'+(e.ap?' pri':'')+'" data-act="lfAppr" data-id="'+esc(r.id)+'">'+(e.ap?'Approved':'Approve')+'</button></div>';}).join('')||'<p class="muted">Nothing matches.</p>';
 if(rows.length>80)h+='<p class="small muted">Showing the first 80. Narrow the filters.</p>';
 return h;}
var LIBACT={
 lfA:function(d){view.lf.a=d.v;render(true);},lfT:function(d){view.lf.t=Number(d.v);render(true);},lfP:function(d){view.lf.p=d.v;render(true);},lfM:function(d){view.lf.m=d.v;render(true);},lfG:function(d){view.lf.g=d.v;render(true);},
 lfq:function(){view.lf.q=(($('#lf_q')||{}).value||'').trim();render(true);},lfWatch:function(d){view.lw=view.lw===d.id?null:d.id;render(true);},
 lfAud:function(d){var A=S.settings.libAud||(S.settings.libAud={}),r=window.LIBL().filter(function(x){return x.id===d.id;})[0];if(!r)return;var cur=A[d.id]||r.aud,n=cur==='c'?'b':(cur==='b'?'p':'c');A[d.id]=n;touch('settings',S.settings);render(true);},
 lfAppr:function(d){var P=S.settings.libApp||(S.settings.libApp={});if(P[d.id])delete P[d.id];else P[d.id]=1;touch('settings',S.settings);render(true);},
 lfPub:function(){var ids=window.LIBL().filter(function(r){var e=libEff(r);return e.ap&&e.aud!=='c';}).map(function(r){return r.id;});S.settings.libPub=ids;S.settings.libPubAt=now();touch('settings',S.settings);sync(true).then(function(){toast('Published '+ids.length+' items to players');render(true);});},
 rqLoad:function(){RQERR='';libReqLoad(true);},
 rqDo:function(d){var note=(($('#rqn_'+d.id)||{}).value||'').trim();if(d.d==='decline'&&note.length<3){toast('Add a short note to decline');return;}call('lib.req.decide',{id:d.id,decision:d.d,item:d.item||'',note:note}).then(function(){toast(d.d==='decline'?'Declined':'Sent to the player');libReqLoad(true);}).catch(function(e){toast(e.message||'Could not save');});},
 lfGive:function(){var item=(($('#lg_i')||{}).value||''),nums=(($('#lg_n')||{}).value||'').split(/[^0-9]+/).filter(Boolean);if(!item||!nums.length){toast('Pick an item and add shirt numbers');return;}call('lib.give',{item:item,nums:nums,note:''}).then(function(d){toast('Given to '+(d&&d.n!=null?d.n:nums.length)+' players');}).catch(function(e){toast(e.message||'Could not save');});}
};
function vIg(){
 if(!window.IGD){if(!window.__igl){window.__igl=1;var sc=document.createElement('script');sc.src='ig.js';sc.onload=function(){render(true);};document.head.appendChild(sc);}return intro('Loading Instagram drills.')+'<p class="muted">Loading...</p>';}
 var T=window.IGT,ki=view.ik!=null?view.ik:0,L=window.IGD.split('|').map(function(r){var p=r.split(' ');return {c:p[0],u:p[1],t:+p[2],g:p[3]||''};}).filter(function(x){return view.igg?x.g==='352':x.t===ki;}),cur=view.ic;
 var h=intro('Drills and ideas saved from Instagram. Coaches only. Tap Watch to play it here.')+'<h2 style="margin:6px 0">Instagram drills</h2><p class="small muted">Played through Instagram itself and credited to the coach who made it. Nothing is copied or saved. Coaches only: not for players or parents.</p>';
 h+='<div class="chips"><button class="chip'+(view.igg?' on':'')+'" data-act="igTag">3-5-2 / back three</button>'+T.map(function(x,i){return '<button class="chip'+(!view.igg&&i===ki?' on':'')+'" data-act="igTopic" data-i="'+i+'">'+esc(x)+'</button>';}).join('')+'</div>';
 if(cur)h+=embW('https://www.instagram.com/p/'+cur+'/embed',560,'Instagram drill','https://www.instagram.com/p/'+cur+'/','Open on Instagram');else pc();
 h+=L.map(function(x){return '<div class="it"><div class="grow"><b>@'+esc(x.u==='x'?'unknown':x.u)+'</b><div class="small muted">'+esc(T[x.t])+'</div></div><button class="btn'+(x.c===cur?' pri':'')+'" data-act="igPlay" data-id="'+esc(x.c)+'">Watch</button></div>';}).join('')||'<p class="muted">None yet.</p>';
 return h;}
function vX(){
 if(!window.XD){if(!window.__xl){window.__xl=1;var sc=document.createElement('script');sc.src='x.js';sc.onload=function(){render(true);};document.head.appendChild(sc);}return intro('Loading X posts.')+'<p class="muted">Loading...</p>';}
 var T=window.IGT||[],ki=view.xk!=null?view.xk:0,all=window.XD.split('|').map(function(r){var p=r.split(' ');return {c:p[0],u:p[1],t:+p[2],g:p[3]||''};}),cur=view.xc;
 var n=[0,0,0,0,0,0,0,0,0,0],ng=0;all.forEach(function(x){n[x.t]++;if(x.g==='352')ng++;});
 var h=intro('Drills and coaching ideas saved from X. Coaches only. Tap Watch to play it here.')+'<h2 style="margin:6px 0">X posts</h2><p class="small muted">Played through X itself and credited to the coach who posted it. Nothing is copied. Coaches only: not for players or parents.</p>';
 if(!T.length){T=window.TOPICS||[];}
 h+='<div class="chips">'+(ng?'<button class="chip'+(view.xg?' on':'')+'" data-act="xTag">3-5-2 / back three ('+ng+')</button>':'')+T.map(function(x,i){return n[i]?'<button class="chip'+(!view.xg&&i===ki?' on':'')+'" data-act="xTopic" data-i="'+i+'">'+esc(x)+' ('+n[i]+')</button>':'';}).join('')+'</div>';
 if(cur)h+=embW('https://platform.twitter.com/embed/Tweet.html?id='+cur+'&dnt=true',600,'X post','https://x.com/i/status/'+cur,'Open on X');else pc();
 h+=all.filter(function(x){return view.xg?x.g==='352':x.t===ki;}).map(function(x){return '<div class="it"><div class="grow"><b>@'+esc(x.u)+'</b><div class="small muted">'+esc(T[x.t])+'</div></div><button class="btn'+(x.c===cur?' pri':'')+'" data-act="xPlay" data-id="'+esc(x.c)+'">Watch</button></div>';}).join('')||'<p class="muted">None yet.</p>';
 return h;}

var ANI=[['s2511_switching_play','Tonight 25/11: switching play','Pull them over, then switch it'],['s1111_training','Training 11/11: the 60 minute session','Recover, play out, wing backs and three runners'],['t1104_body_shape_quick_play','Tonight 04/11: the 60 minute session','Body shape and quick play'],['w1_shape_to_receive_session','This week: the whole session','Week 1, Shape to receive'],['01_counter_attacking_win_it_and_go','Win It and Go','Counter attacking'],['02_pressing_trap_and_spring','Trap and Spring','Pressing'],['03_defending_as_a_unit_shift_squeeze_hold','Shift, Squeeze and Hold','Defending as a unit'],['04_switching_play_pull_and_switch','Pull and Switch','Switching play'],['05_third_man_run_the_hidden_runner','The Hidden Runner','Third man runs'],['06_shape_to_receive_first_pass_forward','Show, Support, Stretch, Spring','Shape to receive'],['07_counter_attack_three_runners','Split the Lines, Three Runners','Counter attack'],['08_five_second_counter_press','Lose It, React: Five Seconds','Counter press'],['09_build_from_keeper_then_break','Build From 1, Then Break','Build from the keeper'],['10_rotate_roles_everyone_every_job','Every Job, Every Player','Rotate roles'],['11_shape_and_transition_game','The Whole Game','Shape and transition'],['12_352_in_transition','Our 3-5-2 in transition','3-5-2 shape and transition']];
function shapeU(q){return '../shape/index.html?'+q+'&back='+encodeURIComponent('../coach/');}
function coachShapeCard(full){var R=[['GK','Keeper'],['LCB','Left CB'],['CB','Middle CB'],['RCB','Right CB'],['LWB','Left WB'],['RWB','Right WB'],['CMC','Left mid'],['CMH','Holding mid'],['CMB','Right mid'],['ST1','Striker 1'],['ST2','Striker 2']];
 var h='<div class="card" id="shape3d"><h3 style="margin-top:0">Our 352 in 3D</h3><p class="small muted">The same 3D shape the lads and parents see, with voice over. Whole team view, or pick a position.</p><a class="btn pri block" href="'+shapeU('mode=squad')+'">Watch our 352 (whole team)</a>';
 if(full)h+='<p class="small muted" style="margin:10px 0 4px">Each position</p><div class="chips">'+R.map(function(r){return '<a class="chip" href="'+shapeU('mode=role&role='+r[0])+'">'+r[1]+'</a>';}).join('')+'</div>';
 else h+='<div class="row" style="margin-top:8px"><button class="btn grow" data-act="tab" data-v="anim">Positions and 3D clips</button></div>';
 return h+'</div>';}
var ANSESS={'06_shape_to_receive_first_pass_forward':'w1_shape_to_receive_session'},ANPDF={'s2511_switching_play':'../plans/s2511_switching_play.pdf?v=120','s1111_training':'../plans/Block3_W2_session_v2_11Nov2026.pdf?v=120','w1_shape_to_receive_session':'../plans/w1_shape_to_receive_session.pdf?v=90','t1104_body_shape_quick_play':'../plans/t1104_body_shape_quick_play.pdf?v=90'};
var TONIGHT_2511={d:'2026-11-25',from:'2026-11-25',an:'s2511_switching_play',t:'Training 25/11 (60 min)',f:'Switching play: pull them over, then switch it.',ro:[['0 to 10','Warm up: 5v1 boxes and the keeper switch'],['10 to 25','Part 1: three team possession'],['25 to 40','Part 2: finding the free man, keeper is the joker'],['40 to 57','Part 3: six goal game (drink first)'],['57 to 60','Cool down and three questions']]};
var TONIGHT_1111={d:'2026-11-11',from:'2026-11-10',an:'s1111_training',t:'Training 11/11 (60 min)',f:'Recover and play out, wing backs and three runners.',ro:[['0 to 8','Warm up: pass, follow, open up'],['8 to 16','Side on rondo 5v2'],['16 to 31','Split 1. Tim: recover and play out. Deano: wing backs and three runners'],['31','Halfway whistle: the four wing backs swap pitches'],['31 to 46','Split 2. Same practices, other pair of wing backs'],['46 to 48','Drinks'],['48 to 58','Unit v unit game, 7v7 with our one keeper, adapt to numbers'],['58 to 60','Cool down and three questions']]};
var TONIGHT=(isoToday()>='2026-11-12')?TONIGHT_2511:TONIGHT_1111;
function tonightCard(){var td=isoToday();if(td<(TONIGHT.from||'2026-11-03')||td>TONIGHT.d)return '';return '<div class="card runc" id="tonight"><span class="tag">'+(td===TONIGHT.d?'Tonight':niceDate(TONIGHT.d))+'</span><h2 style="font-size:24px;margin:8px 0 4px">'+esc(TONIGHT.t)+'</h2><p style="font-size:18px;margin:0 0 6px"><b>'+esc(TONIGHT.f)+'</b> All sessions are 60 minutes.</p>'+TONIGHT.ro.map(function(r){return '<div class="it" style="cursor:default"><div class="grow" style="font-size:18px"><b>'+esc(r[0])+' min</b><div>'+esc(r[1])+'</div></div></div>';}).join('')+'<a class="btn pri block" style="margin-top:8px;min-height:52px" data-ext="1" href="anim/'+TONIGHT.an+'.html?v=120&back='+encodeURIComponent('/coach/')+'">Play the session animation</a><a class="btn block" style="margin-top:8px" data-ext="1" target="_blank" rel="noopener" href="'+ANPDF[TONIGHT.an]+'">Session plan (PDF)</a></div>';}
window.addEventListener('message',function(e){var d=e.data||{};if(e.origin!==location.origin||d.type!=='tl-anim-close')return;if(view.rcAn){view.rcAn=false;render(true);}else if(view.tab==='anim'){var c=document.querySelector('iframe.libplay');if(c)c.scrollIntoView({block:'start'});window.scrollTo(0,0);}});
function vAnim(){var i=view.an!=null?view.an:0,a=ANI[i];
 var h=intro('Our own practice animations. Press Play, turn the voice on, and show it to the lads or Deano on the phone.')+'<h2 style="margin:6px 0">Practice animations</h2><p class="small muted">Original designs, made for Wigan Junior Latics. Pitch sizes match the league. Use the Voice button to hear it on your phone voice. Coaches only until you decide to share.</p>'+coachShapeCard(true);
 h+='<div class="chips">'+ANI.map(function(x,j){return '<button class="chip'+(j===i?' on':'')+'" data-act="anPick" data-i="'+j+'">'+esc(x[1])+'</button>';}).join('')+'</div>';
 h+='<div class="card"><iframe class="libplay" style="height:auto;aspect-ratio:auto;min-height:78vh" title="'+esc(a[1])+'" src="anim/'+a[0]+'.html?v=90" allow="autoplay; fullscreen" allowfullscreen></iframe><a class="btn block" style="margin-top:8px" data-ext="1" href="anim/'+a[0]+'.html?v=90&back='+encodeURIComponent('/coach/')+'">Open full screen</a>'+(ANPDF[a[0]]?'<a class="btn block" style="margin-top:8px" data-ext="1" target="_blank" rel="noopener" href="'+ANPDF[a[0]]+'">Session plan (PDF)</a>':'')+'</div>';
 return h;}
function resKey(r){return r.s+'~'+r.t;}
function resList(){if(!window.RD)return [];if(window.__rl)return window.__rl;window.__rl=resUniq(window.RD.split('|').map(function(x){var p=x.split('~');return {s:+p[0],a:+p[1],k:+p[2],t:p[3],v:p[4]||''};}));return window.__rl;}
var RSRC=['Coaches Voice','Football DNA','Elliot Hord','Instagram','X','Sport Session Planner','Modern Soccer Coach','The FA','Tifo (YouTube)','Tactx'];
function resRow(r,pin){var st=(S.settings.short||[]).indexOf(resKey(r))>-1;return '<div class="it"><div class="grow"><b>'+esc(r.t)+'</b><div class="small muted">'+RSRC[r.s]+' &middot; '+esc(window.RA[r.a])+' &middot; '+esc(window.RT[r.k])+'</div></div>'+(r.v?'<a class="btn" data-ext="1" target="_blank" rel="noopener" href="'+esc(r.v)+'">'+(r.s>4?'Open':(r.s>2?'Open post':'Watch'))+'</a>':'')+(r.s>2?'':'<a class="btn" data-ext="1" target="_blank" rel="noopener" href="https://drive.google.com/drive/search?q='+encodeURIComponent(r.t)+'">Open</a>')+((function(){var o=tlShareResOpts(r);if(o.blocked)return '';return '<button type="button" class="btn tl-share-btn" data-tlshare="1" data-title="'+esc(o.title)+'" data-text="'+esc(o.text)+'" data-url="'+esc(o.url)+'" data-note="'+esc(o.note||'')+'" data-coach-only="'+(o.coachOnly?'1':'0')+'" aria-label="Share '+esc(r.t)+'">Share</button>';})())+'<button class="btn'+(st?' pri':'')+'" data-act="resStar" data-k="'+esc(resKey(r))+'">'+(st?'On shortlist':'Shortlist')+'</button></div>';}
function vRes(){return vRes2();}
/* r97 resources browse: tiles, shelves, instant search, filter sheet, dense rows, favourites */
var RICO=['\u{1F513}','\u{1F6E1}\uFE0F','\u{1F3AF}','\u{1F4AA}','\u{1F4CB}','\u{1F9E4}','\u{1F501}','\u26A1','\u{1F525}','\u2194\uFE0F','\u26BD','\u{1F34E}','\u{1F9E0}','\u{1F4FA}','\u{1F6E4}\uFE0F','\u{1F393}'];
var RTY={d:['\u{1F4C4}','Plans and PDFs'],v:['\u25B6\uFE0F','Clips and posts'],w:['\u{1F310}','Web pages']};
var RQK=[['3-5-2','352'],['Rondos','rondo'],['Pressing','press'],['1v1','1v1'],['Small sided games','small sided'],['Crossing','cross'],['Counter attack','counter'],['Playing out','out from the back']];
function resTy(r){return r.s<3?'d':r.s<5?'v':'w';}
function resF(){var f=view.rf;if(!f){try{f=JSON.parse(localStorage.getItem('tl.resf')||'null');}catch(e){f=null;}if(!f||typeof f!=='object')f={};['ag','tp','src','ty','sort','q'].forEach(function(k){if(f[k]==null)f[k]={ag:'u15',tp:-1,src:-1,ty:'',sort:'rel',q:''}[k];});view.rf=f;}return f;}
function resSaveF(){try{localStorage.setItem('tl.resf',JSON.stringify(view.rf));}catch(e){}}
function resAgeOk(r,ag){if(ag==='all'||ag===-1)return true;if(ag==='u15')return r.a===0||r.a===2||r.a===3||r.a===5;return r.a===+ag||r.a===0;}
function resAgeN(ag){return ag==='u15'?'U15 (our age)':ag==='all'?'All ages':window.RA[+ag];}
function resHay(r){return r._h||(r._h=(r.t+' '+RSRC[r.s]+' '+window.RT[r.k]).toLowerCase());}
function resQOk(r,q){if(!q)return true;var h=resHay(r);if(!r._h2)r._h2=h.replace(/-/g,'');return q.toLowerCase().split(/\s+/).filter(Boolean).every(function(w){return h.indexOf(w)>-1||r._h2.indexOf(w.replace(/-/g,''))>-1;});}
function resFilt(L,f,skip){return L.filter(function(r){return (skip==='tp'||f.tp<0||r.k===f.tp)&&(skip==='src'||f.src<0||r.s===f.src)&&(skip==='ty'||!f.ty||resTy(r)===f.ty)&&(skip==='ag'||resAgeOk(r,f.ag))&&(skip==='fav'||!f.fav||favHas(resKey(r)))&&resQOk(r,f.q);});}
function resSort(a,f){var s=f.sort;if(s==='az')return a.slice().sort(function(x,y){return x.t.localeCompare(y.t);});if(s==='src')return a.slice().sort(function(x,y){return RSRC[x.s].localeCompare(RSRC[y.s])||x.t.localeCompare(y.t);});if(s==='new')return a.slice().reverse();if(s==='fav')return a.slice().sort(function(x,y){return favAt(resKey(y))-favAt(resKey(x));});return a;}
function resUniq(L){var seen={};return L.filter(function(r){var k=r.s+'~'+r.t.toLowerCase().replace(/[^a-z0-9]+/g,'');if(seen[k])return false;seen[k]=1;return true;});}
function resOpenUrl(r){return r.v||(r.s<3?'https://drive.google.com/drive/search?q='+encodeURIComponent(r.t):'');}
/* favourites: shared between coaches, stored by the backend in the private sheet, cached here for offline */
var FAV=null,FAVT=0;
function favSt(){if(!FAV){try{FAV=JSON.parse(localStorage.getItem('tl.fav')||'null');}catch(e){FAV=null;}if(!FAV||!FAV.rows)FAV={rows:[],pend:[],ok:false};}return FAV;}
function favSave(){try{localStorage.setItem('tl.fav',JSON.stringify(FAV));}catch(e){}}
function favRows(k){return favSt().rows.filter(function(x){return x.key===k;});}
function favHas(k){return favRows(k).length>0;}
function favAt(k){return favRows(k).reduce(function(m,x){return Math.max(m,x.at||0);},0);}
function favKeys(){var o={};favSt().rows.forEach(function(x){o[x.key]=Math.max(o[x.key]||0,x.at||0);});return Object.keys(o).sort(function(a,b){return o[b]-o[a];});}
function favMe(){return who()||'Coach';}
function favApply(op){var F=favSt();if(op.t==='del')F.rows=F.rows.filter(function(x){return x.key!==op.key;});else{var me=F.rows.filter(function(x){return x.key===op.key&&x.by===op.who;})[0];if(me){me.note=op.note;me.at=op.at;}else F.rows.push({key:op.key,title:op.title,by:op.who,note:op.note,at:op.at});}}
function favOp(op){op.at=Date.now();favApply(op);var F=favSt();F.pend.push(op);favSave();favFlush();}
function favFlush(){var F=favSt();if(!F.pend.length||!CODE||F.busy)return;F.busy=1;var op=F.pend[0];call(op.t==='del'?'fav.del':'fav.set',op.t==='del'?{key:op.key}:{key:op.key,title:op.title,note:op.note,who:op.who}).then(function(d){F.busy=0;F.pend.shift();if(!F.pend.length&&d&&d.rows)F.rows=d.rows;F.ok=true;favSave();if(F.pend.length)favFlush();else if(view.tab==='res'||view.tab==='fav')resPaint2();}).catch(function(){F.busy=0;F.ok=false;favSave();});}
function favLoad(){if(!CODE||Date.now()-FAVT<60000)return;FAVT=Date.now();var F=favSt();if(F.pend.length){favFlush();return;}call('fav.list').then(function(d){F.rows=(d&&d.rows)||[];F.ok=true;favSave();if(view.tab==='res'||view.tab==='fav')resPaint2();}).catch(function(){F.ok=false;favSave();});}
function favNote(){var F=favSt();return F.pend.length||!F.ok?'<p class="small muted tl-fns">Favourites are saved on this device, not synced yet. They will sync with Deano once the backend update is in.</p>':'';}
function resRow2(r){var k=resKey(r),fv=favHas(k),st=(S.settings.short||[]).indexOf(k)>-1,u=resOpenUrl(r),ty=RTY[resTy(r)],n=favRows(k).filter(function(x){return x.note;}).length;
 return '<div class="tl-rr"><span class="tl-rico" title="'+ty[1]+'">'+ty[0]+'</span><button class="tl-rt" data-act="resItem" data-k="'+esc(k)+'"><b>'+esc(r.t)+'</b><span class="small muted">'+RSRC[r.s]+' &middot; '+esc(window.RA[r.a])+' &middot; '+esc(window.RT[r.k])+(n?' &middot; '+n+' note'+(n>1?'s':''):'')+'</span></button>'+(u?'<a class="tl-ib" aria-label="Open" title="Open" data-ext="1" target="_blank" rel="noopener" href="'+esc(u)+'">\u2197</a>':'')+'<button class="tl-ib'+(fv?' on':'')+'" aria-label="'+(fv?'Remove favourite':'Favourite')+'" title="Favourite" data-act="favTog" data-k="'+esc(k)+'">'+(fv?'\u2665':'\u2661')+'</button><button class="tl-ib'+(st?' on':'')+'" aria-label="'+(st?'Remove from this week':'Add to this week')+'" title="This week" data-act="resStar" data-k="'+esc(k)+'">'+(st?'\u2605':'\u2606')+'</button></div>';}
function resCard(r){var k=resKey(r);return '<button class="tl-sc" data-act="resItem" data-k="'+esc(k)+'"><span class="tl-rico">'+RTY[resTy(r)][0]+'</span><b>'+esc(r.t)+'</b><span class="small muted">'+RSRC[r.s]+'</span></button>';}
function resShelf(t,a,act){if(!a.length)return '';return '<div class="tl-shh"><h3>'+t+'</h3>'+(act||'')+'</div><div class="tl-shelf">'+a.slice(0,12).map(resCard).join('')+'</div>';}
function resByKey(k){var L=resList();for(var i=0;i<L.length;i++)if(resKey(L[i])===k)return L[i];return null;}
function resChipBar(f){var c=[];if(f.ag!=='all')c.push(['ag',resAgeN(f.ag)]);if(f.tp>=0)c.push(['tp',RICO[f.tp]+' '+window.RT[f.tp]]);if(f.src>=0)c.push(['src',RSRC[f.src]]);if(f.ty)c.push(['ty',RTY[f.ty][1]]);if(f.fav)c.push(['fav','\u2665 Favourites']);
 var n=c.filter(function(x){return x[0]!=='ag';}).length;
 return '<div class="tl-fbar"><button class="chip" data-act="resFil">\u2699 Filters'+(n?' ('+n+')':'')+'</button>'+c.map(function(x){return '<button class="chip on" data-act="resX" data-f="'+x[0]+'" aria-label="Remove '+esc(x[1])+'">'+esc(x[1])+' \u2715</button>';}).join('')+'<select id="rsort" aria-label="Sort"><option value="rel"'+(f.sort==='rel'?' selected':'')+'>Best match</option><option value="new"'+(f.sort==='new'?' selected':'')+'>Newest</option><option value="az"'+(f.sort==='az'?' selected':'')+'>A to Z</option><option value="src"'+(f.sort==='src'?' selected':'')+'>Source</option><option value="fav"'+(f.sort==='fav'?' selected':'')+'>Recently favourited</option></select></div>';}
function resBrowse(L,f){var A=L.filter(function(r){return resAgeOk(r,f.ag);}),h='';
 var fk=favKeys().map(resByKey).filter(Boolean);h+=resShelf('\u2665 Our favourites ('+fk.length+')',fk,'<button class="btn sm" data-act="tab" data-v="fav">See all</button>');
 var sh=(S.settings.short||[]).map(resByKey).filter(Boolean);h+=resShelf('\u2605 For this week ('+sh.length+')',sh,'<button class="btn sm" data-act="resCopy">Copy brief</button>');
 h+='<h3 style="margin-top:14px">Topics</h3><div class="tl-tiles">'+window.RT.map(function(t,i){var n=A.filter(function(r){return r.k===i;}).length;return '<button class="tl-tile" data-act="resTile" data-i="'+i+'"><span class="tl-ti">'+RICO[i]+'</span><b>'+esc(t)+'</b><span class="small muted">'+n+'</span></button>';}).join('')+'</div>';
 h+='<h3 style="margin-top:14px">Quick picks</h3><div class="chips">'+RQK.map(function(x){return '<button class="chip" data-act="resQ" data-q="'+esc(x[1])+'">'+esc(x[0])+'</button>';}).join('')+'</div>';
 var m=A.filter(function(r){return /352|3-5-2|back three|wing back|back 3/i.test(r.t);});h+=resShelf('For our 3-5-2',m);
 h+=resShelf('Clips to show the lads',A.filter(function(r){return resTy(r)==='v';}).slice(-12).reverse());
 h+=resShelf('Newest added',A.slice(-12).reverse());
 h+='<h3 style="margin-top:14px">By source</h3><div class="tl-tiles">'+RSRC.map(function(s,i){var n=A.filter(function(r){return r.s===i;}).length;return n?'<button class="tl-tile" data-act="resSrcT" data-i="'+i+'"><span class="tl-ti">'+RTY[i<3?'d':i<5?'v':'w'][0]+'</span><b>'+esc(s)+'</b><span class="small muted">'+n+'</span></button>':'';}).join('')+'</div>';
 h+='<button class="btn block" style="margin-top:12px" data-act="resAllB">See all '+A.length+' for '+esc(resAgeN(f.ag))+'</button>';return h;}
function resBody(){var L=resList(),f=resF(),fv=view.tab==='fav';if(fv)f=Object.assign({},f,{fav:1,sort:f.sort==='rel'?'fav':f.sort});
 var home=!fv&&f.tp<0&&f.src<0&&!f.ty&&!f.q&&!view.rall&&!f.fav;
 if(home)return resChipBar(f)+favNote()+resBrowse(L,f);
 var a=resSort(resFilt(L,f),f),mx=view.rm||30;
 return resChipBar(f)+favNote()+(fv?'':'<button class="btn sm" data-act="resHome">\u2190 Browse</button> ')+'<span class="small muted">'+a.length+' found'+(f.ag!=='all'?' for '+esc(resAgeN(f.ag))+' (<a href="#" data-act="resX" data-f="ag">all ages</a>)':'')+'</span><div class="tl-rl">'+(a.length?a.slice(0,mx).map(resRow2).join(''):'<p class="muted">Nothing matches. Try fewer words or clear a filter.</p>')+'</div>'+(a.length>mx?'<button class="btn block" data-act="resMore">Show 30 more ('+(a.length-mx)+' left)</button>':'');}
function resPaint2(){var el=document.getElementById('resout');if(el)el.innerHTML=resBody();}
function vRes2(){var fv=view.tab==='fav';
 var band=(!fv&&window.tlCoachResources)?tlCoachResources():'';
 if(!window.RD){resPre();return band+intro('Loading resources.')+'<p class="muted">Loading...</p>';}
 favLoad();var f=resF(),L=resList();
 var h=band+intro(fv?'Resources you and Deano have hearted, with your notes. Coaches only.':'Every practice we have filed, sorted into topics. Tap a tile, search, or heart the good ones.')+'<h2 style="margin:6px 0">'+(fv?'\u2665 Favourites':'Resources')+'</h2><p class="small muted">'+(fv?favKeys().length+' favourites. Notes are coaches only and stay in the private sheet.':L.length+' practices. Coaches only. Topics are sorted automatically, so a few sit in the wrong place.')+'</p>';
 h+='<div class="tl-rsearch"><input id="rq" type="search" autocomplete="off" placeholder="Search, e.g. 3v3, pressing, rondo, crossing" value="'+esc(f.q||'')+'" aria-label="Search resources"></div><div id="resout">'+resBody()+'</div>';return h;}
function resItemSheet(k){var r=resByKey(k);if(!r)return;var u=resOpenUrl(r),rows=favRows(k),me=rows.filter(function(x){return x.by===favMe();})[0],fv=rows.length>0;
 openSheet('<h2>'+esc(r.t)+'</h2><p class="small muted">'+RTY[resTy(r)][0]+' '+RSRC[r.s]+' &middot; '+esc(window.RA[r.a])+' &middot; '+esc(window.RT[r.k])+(RSRC[r.s]==='Tactx'?' &middot; Members, link only':'')+'</p>'+(u?'<a class="btn pri block" data-ext="1" target="_blank" rel="noopener" href="'+esc(u)+'">Open</a>':'')+((function(){var o=tlShareResOpts(r);if(o.blocked)return '<button type="button" class="btn block tl-share-btn" style="margin-top:8px;min-height:48px" data-tlshare="1" data-blocked="'+esc(o.blocked)+'" aria-label="Share unavailable">Share</button>';return '<button type="button" class="btn block tl-share-btn" style="margin-top:8px;min-height:48px" data-tlshare="1" data-title="'+esc(o.title)+'" data-text="'+esc(o.text)+'" data-url="'+esc(o.url)+'" data-note="'+esc(o.note||'')+'" data-coach-only="'+(o.coachOnly?'1':'0')+'" aria-label="Share '+esc(r.t)+'">Share</button>';})())+'<div class="row" style="margin-top:8px"><button class="btn grow'+(fv?' pri':'')+'" data-act="favTog" data-k="'+esc(k)+'" data-sh="1">'+(fv?'\u2665 Favourite':'\u2661 Add to favourites')+'</button><button class="btn grow" data-act="resStar" data-k="'+esc(k)+'" data-sh="1">'+((S.settings.short||[]).indexOf(k)>-1?'\u2605 This week':'\u2606 For this week')+'</button></div><h3 style="margin-top:14px">Coach notes</h3>'+(rows.filter(function(x){return x.note;}).map(function(x){return '<div class="it" style="cursor:default"><div class="grow">'+esc(x.note)+'<div class="small muted">'+esc(x.by)+', '+esc(niceDate(new Date(x.at||Date.now()).toISOString().slice(0,10)))+'</div></div></div>';}).join('')||'<p class="small muted">No notes yet.</p>')+'<label>Your note (coaches only, for example: this worked well)</label><textarea id="favnote" maxlength="300" style="min-height:60px">'+esc(me?me.note:'')+'</textarea><button class="btn block" style="margin-top:8px" data-act="favNoteSave" data-k="'+esc(k)+'">Save note and favourite</button>'+favNote()+'<div class="row" style="margin-top:14px"><button class="btn grow" data-act="closeSheet">Close</button></div>');}
function resFilSheet(){var L=resList(),f=resF();function cnt(k,v){var g=Object.assign({},f);g[k]=v;return resFilt(L,g).length;}
 function sec(t,k,opts){return '<label>'+t+'</label><div class="chips">'+opts.map(function(o){return '<button class="chip'+(String(f[k])===String(o[0])?' on':'')+'" data-act="resSet" data-f="'+k+'" data-v="'+esc(String(o[0]))+'">'+esc(o[1])+' <span class="muted">'+cnt(k,o[0])+'</span></button>';}).join('')+'</div>';}
 openSheet('<h2>Filters</h2><p class="small muted">Counts update as you choose. '+resFilt(L,f).length+' match now.</p>'+sec('Age','ag',[['u15','U15 (our age)'],['all','All ages'],[1,window.RA[1]],[2,window.RA[2]],[3,window.RA[3]],[4,window.RA[4]]])+sec('Type','ty',[['','Any'],['d',RTY.d[0]+' '+RTY.d[1]],['v',RTY.v[0]+' '+RTY.v[1]],['w',RTY.w[0]+' '+RTY.w[1]]])+sec('Topic','tp',[[-1,'Any']].concat(window.RT.map(function(t,i){return [i,RICO[i]+' '+t];})))+sec('Source','src',[[-1,'Any']].concat(RSRC.map(function(s,i){return [i,s];})))+'<div class="row" style="margin-top:14px"><button class="btn grow" data-act="resClrAll">Clear all</button><button class="btn pri grow" data-act="closeSheet">Show '+resFilt(L,f).length+'</button></div>');}
document.addEventListener('input',function(e){var t=e.target;if(!t||t.id!=='rq')return;clearTimeout(window.__rqt);window.__rqt=setTimeout(function(){var f=resF();f.q=t.value.trim();view.rm=30;resSaveF();resPaint2();},120);});
document.addEventListener('change',function(e){var t=e.target;if(!t||t.id!=='rsort')return;var f=resF();f.sort=t.value;resSaveF();resPaint2();});

/* ---------- session builder ---------- */
var SBSL=[['warm','Welcome and warm up',8],['s1','Session one: first practice',10],['s2','Session two: main practice',20],['game','The game',18]];
var SBW={1:['Your session'],4:['Introduce it','Build the habits','Add pressure','Bridge into the next block'],6:['Introduce it','Build the habits','Add pressure','Make it like the game','Test it in games','Bridge into the next block']};
var ANIT=[7,1,1,0,0];
var SBR=[{id:'out',name:'Playing out from the back, transitions and finishing',next:2,weeks:[
{name:'Playing out: the keeper is the extra man',split:0,soc:'Talk early. Name the pass before you make it.',
 lrn:['Use the keeper as the spare man to start the attack','Receive on the half turn and look forward first','First thought forward, second switch, third back'],
 lead:{warm:'Tim',s1:'Deano',s2:'Tim',game:'Tim'},
 rc:{warm:[8,['rondo','receiving','activation']],s1:[6,['receiving','first touch','half turn']],s2:[0,['out from the back','build up','building out']],game:[0,['build up','out from the back','game']]},
 cpB:['Show for it, then check away so you get it on your front foot','First touch away from pressure, head up before it arrives','Open your body early: see the pitch, then play forward'],
 cpT:['Keeper, you are the spare man. Be an option and shout what you see','Back line spread wide. Pivot drops or splits','Pass to the foot furthest from the press'],
 ro:{gk:'Be the spare man. First pass forward or wide, never back to the press.',def:'Spread and show an angle. Break the first line with the carry or the pass.',piv:'Drop or split to make the extra man. Receive half turned.',mid:'Show between the lines and face forward.',att:'Show, check away, first touch forward. Pin the centre backs.'}},
{name:'Build the habits: breaking the first line',split:1,soc:'Pick each other up after a mistake. Next ball.',
 lrn:['Break the first line with the right pass at the right time','Forwards show late and check away to get on the ball','Finish early, low and across the keeper'],
 lead:{warm:'Tim',s1:'Tim',s1b:'Deano',s2:'Tim',s2b:'Deano',game:'Tim'},
 rc:{warm:[8,['rondo','receiving','activation']],s1:[0,['out from the back','build up','short build up']],s1b:[6,['receiving','back to goal','first touch']],s2:[0,['build up','through lines','break lines']],s2b:[2,['finishing','shooting','create and finish']],game:[0,['build up','game','through lines']]},
 cpB:['Check in, check out. Show late, not early','Back to goal: feel the defender, roll off him','Hit it early, low and across the keeper, do not wait'],
 cpT:['Breathe it out. First pass out, second pass through','Pivot shows on the back foot of the press','Front is closed? Switch it. Do not force it'],
 ro:{gk:'Play out under pressure. Look for the pass into the pivot.',def:'Carry into the space when nobody steps. Pass through when they do.',piv:'Show on the back foot, play the line breaking pass.',mid:'Third man. Be the next pass after the pass.',att:'Check away, receive, turn or lay off, then shoot early.'}},
{name:'Add pressure: playing out against a press',split:1,soc:'Stay calm under pressure. Breathe, then play.',
 lrn:['Keep the shape when the press comes','Forwards receive under pressure and still play forward','Finish in one v one and two v one moments'],
 lead:{warm:'Tim',s1:'Tim',s1b:'Deano',s2:'Tim',s2b:'Deano',game:'Tim'},
 rc:{warm:[8,['rondo','receiving','pressure']],s1:[0,['build up','under pressure','out from the back']],s1b:[6,['receiving','under pressure','back to goal']],s2:[0,['pressing','under pressure','build up']],s2b:[2,['finishing','1v1','create and finish']],game:[0,['build up','pressure','game']]},
 cpB:['Take it on the side away from the press','Strong body, low, use your arm to feel him','Pass or turn: choose before it arrives'],
 cpT:['Find the free man. Count them: they are one short','Do not panic pass. Keeper, you are the safe one','Beat the press with a pass past it, not a pass into it'],
 ro:{gk:'Stay calm. Play past the press, not into it.',def:'Use the keeper, use the pivot. Find the free man.',piv:'Be brave to show for it. Receive half turned.',mid:'Make the angle and play first time if it is on.',att:'Strong body under pressure. Lay off or turn, then run.'}},
{name:'Make it like the game: win it and go',split:0,soc:'Everybody celebrates the winner of the ball.',
 lrn:['Three seconds: secure it, support it, go','Nearest players counter press, the rest recover behind the ball','Wide players push high straight away'],
 lead:{warm:'Tim',s1:'Deano',s2:'Tim',game:'Tim'},
 rc:{warm:[8,['rondo','transition','activation']],s1:[7,['transition','win it','regain']],s2:[7,['counter','attacking transition','counter attacking']],game:[7,['transition','counter','game']]},
 cpB:['Win it, look up, go: first pass forward','Support beyond the ball, give him a run to find','Wide players sprint, do not watch'],
 cpT:['Lose it? Nearest two squeeze straight away','Everyone else sprint back goal side','Do not stand and moan. Move'],
 ro:{gk:'Quick throw or pass to start the counter, or hold if it is not on.',def:'Squeeze up or drop. Do not both step.',piv:'First to the second ball. Play forward quickly.',mid:'Support beyond the ball and run past it.',att:'Run the channels the moment it turns over.'}},
{name:'Test it in games: transition at both ends',split:1,soc:'Win the argument with the ball, not your mouth.',
 lrn:['Defenders: counter press and recover as a unit','Forwards: attack quickly and finish','Switch off the moan, switch on the next job'],
 lead:{warm:'Tim',s1:'Tim',s1b:'Deano',s2:'Tim',s2b:'Deano',game:'Tim'},
 rc:{warm:[8,['rondo','transition','activation']],s1:[7,['defensive transition','counter pressing','regain']],s1b:[7,['counter attacking','attacking transition','counter attack']],s2:[7,['transition','counter pressing','overload']],s2b:[2,['finishing','shooting','create and finish']],game:[7,['transition','counter','game']]},
 cpB:['Hit the target early, do not take the extra touch','Arrive at the back post, stay with it','If it is blocked, go again for the second ball'],
 cpT:['Squeeze it in five seconds or drop and stay compact','Show them one way, win it on the second contact','Sprint to your place, goal side first'],
 ro:{gk:'Sweep behind the line, quick distribution when we win it.',def:'Recover goal side and win second contacts.',piv:'Screen the box. Win the second ball.',mid:'Press on the trigger, then run past the ball.',att:'Finish the first chance. Be there for the second.'}},
{name:'Bridge: from winning it to finishing',split:0,soc:'Lead with your voice for your own position.',
 lrn:['Move from winning it to creating a chance quickly','Receive on the half turn and combine near the box','Finish the chance and go again'],
 lead:{warm:'Tim',s1:'Deano',s2:'Tim',game:'Tim'},
 rc:{warm:[8,['rondo','receiving','activation']],s1:[0,['third man','combination','receiving']],s2:[2,['finishing','crossing and finishing','create and finish']],game:[2,['finishing','game','transition']]},
 cpB:['Two touches, play forward, run beyond the ball','Third man: make the run before the pass is played','Shoot when you see the target, not when you are ready'],
 cpT:['Win it, get it forward, then spread wide','Keep the shape behind the ball','Talk: name the runner'],
 ro:{gk:'Start it and talk to the line.',def:'Keep the shape behind the ball while we finish.',piv:'Link and arrive late at the edge of the box.',mid:'Arrive in the box late. Shoot or pass.',att:'Be there for the chance. Finish, then press.'}}
]}];
function sbWS(b,wk){var w=b.weeks[wk]||{};if(w.wssp!==undefined)return w.wssp;if(b.rcId==='out'){var M={0:'3515453',1:'3516533'};if(M[wk])return 'https://www.sportsessionplanner.com/my.mpl?a=session_view&id='+M[wk];}return '';}
function sbSlots(w){if(!(w&&w.split))return SBSL;return [['warm','Welcome and warm up',8],['s1','Session one: defence group',10],['s1b','Session one: attack group',10],['s2','Session two: defence group',20],['s2b','Session two: attack group',20],['game','The game: everyone together',18]];}
function sbWT(b,wk){var w=b.weeks[wk];return (w&&w.name)||sbTheme(b);}
function sbClearRc(b){b.rcId='';b.weeks.forEach(function(w){delete w.rc;delete w.name;delete w.lrn;delete w.soc;delete w.cpB;delete w.cpT;delete w.ro;});}

var SBLRN=[
 ['Find the pass that splits the lines','Play with your head up and scan before you receive','Make the run that gives the passer an option'],
 ['Stay compact and move as one unit','Know when to press and when to drop','Talk early and tell your mate who has the ball'],
 ['Take your chance first time when you can','Get into the box at the right moment','Stay calm in front of goal and pick your spot'],
 ['Build the legs and lungs for the full game','Move well and land softly','Recover properly between efforts'],
 ['Make quicker decisions on the ball','Help each other and talk more','Enjoy the session and play with confidence'],
 ['Command the box and call early','Use your feet to start attacks','Set up the back four and talk to them'],
 ['Pass with the right weight and on the right foot','Take a good first touch away from pressure','Keep the ball under pressure and find the free player'],
 ['React in the first three seconds after we win or lose it','Go forward at pace with a clear plan','Get back into shape quickly when it goes wrong'],
 ['Get warm and sharp with the ball at your feet','Compete hard and enjoy it','Show good manners and encourage each other'],
 ['Use the whole width of the pitch','Time the overlap and the cross','Win your 1v1 out wide']];
function sbHash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);}
function sb(){var b=S.settings.sb;if(!b){var _sch=teamSched();b=S.settings.sb={topic:-1,free:'',fmt:1,mins:_sch.trainMins||60,start:nextWed(),next:-1,week:0,weeks:[],intro:'',learn:'',time:_sch.trainStart||'20:00',place:"St Peter's High School, Orrell (half astro)"};}
 if(!b.fixed&&(!b.start||b.start<=isoToday())){var d0=new Date();d0.setDate(d0.getDate()+1);var ad=(3-d0.getDay()+7)%7;d0.setDate(d0.getDate()+ad);b.start=d0.getFullYear()+'-'+String(d0.getMonth()+1).padStart(2,'0')+'-'+String(d0.getDate()).padStart(2,'0');}var n=b.fmt||1;while(b.weeks.length<n)b.weeks.push({s:{},i:{},lead:{s1:'Deano'}});if(b.week>=n)b.week=0;return b;}
function sbDate(b,w){if(b.weeks&&b.weeks[w]&&b.weeks[w].date)return b.weeks[w].date;var d=new Date(b.start+'T12:00:00');d.setDate(d.getDate()+7*w);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function sbTheme(b){return b.topic>-1&&window.RT?window.RT[b.topic]:(b.free.trim()||'Your own focus');}
function sbPool(b,wk,slot){
 if(window.WB&&window.IDX&&b.fmt>1){var wp=WB.pool(b,wk,slot);if(wp.length)return wp;}
 var L=resList(),rc=((b.weeks[wk]||{}).rc||{})[slot],mx=rc?rc[0]:(b.fmt>1&&wk===b.fmt-1&&b.next>-1&&slot!=='warm'?b.next:b.topic);
 var toks=rc?rc[1]:(b.free||'').toLowerCase().split(/[^a-z0-9]+/).filter(function(t){return t.length>2&&['the','and','for','with','want','work','session','about'].indexOf(t)<0;});
 var used={};b.weeks.forEach(function(w){for(var k in w.s)if(w.s[k]&&!(w.s[k].keep===false))used[w.s[k].t]=1;});
 var out=[];
 function sc(t,k,a,isAnim){var s=0,tl=t.toLowerCase();if(mx>-1&&k===mx)s+=3;toks.forEach(function(x){if(tl.indexOf(x)>-1)s+=(rc?4:2);});
  if(slot==='warm'){if(k===8||/warm|rondo|activation|arrival/.test(tl))s+=3;else s-=2;}
  else if(slot==='game'){if(/game|small sided|ssg| v |match/.test(' '+tl+' '))s+=3;}
  else if(isAnim)s+=2;
  if(k===5&&mx!==5&&!/keeper|goalkeep/.test(toks.join(' ')))s-=5;
  if(a===1)s-=(rc?5:2);else if(a===4)s-=1;
  if(slot!=='warm'&&/arrival/.test(tl))s-=4;
  if(mx<0&&!toks.length)s+=0;return s;}
 ANI.forEach(function(x,i){if(slot==='warm'||slot==='game')return;if(used[x[1]])return;var s=sc(x[1]+' '+x[2],ANIT[i],0,true),rel=s-2;if(rel>0||(mx<0&&!toks.length))out.push({s:s+1,it:{k:'a',t:x[1],src:'Our animation',u:'https://touchline.cipher-training.co.uk/coach/anim/'+x[0]+'.html',slug:x[0]}});});
 L.forEach(function(r){if(used[r.t])return;var s=sc(r.t,r.k,r.a,false);if(s<=0&&(mx>-1||toks.length))return;out.push({s:s,it:{k:'r',t:r.t,src:RSRC[r.s],age:window.RA[r.a],u:r.v||('https://drive.google.com/drive/search?q='+encodeURIComponent(r.t))}});});
 out.sort(function(a,b2){return b2.s-a.s||sbHash(slot+a.it.t)-sbHash(slot+b2.it.t);});
 var top=out.length?out[0].s:0;var keep=out.filter(function(x){return x.s>=top-2;});
 keep.sort(function(a,b2){return sbHash(slot+wk+a.it.t)-sbHash(slot+wk+b2.it.t);});
 return keep.concat(out.filter(function(x){return x.s<top-2;})).map(function(x){return x.it;});}
function sbFill(b,wk,slot,again){var w=b.weeks[wk],cur=w.s[slot];if(cur&&cur.keep&&!again)return;var pool=sbPool(b,wk,slot);if(!pool.length){toast('Nothing matched. Try other words.');return;}
 var i=again?((w.i[slot]||0)+1)%pool.length:(w.i[slot]||0);w.i[slot]=i;var it=pool[i];if(again&&cur&&it.t===cur.t){i=(i+1)%pool.length;w.i[slot]=i;it=pool[i];}w.s[slot]=it;}
function sbMins(b,m){return Math.max(3,Math.round(m*(b.mins||60)/60));}
function sbIntro(b,wk){if(wk==null)wk=b.week;var w=b.weeks[wk]||{},t=sbWT(b,wk),ti=w.lrn?w.lrn:(b.topic>-1?SBLRN[b.topic]:SBLRN[4]);return {intro:'This week we are working on '+t.toLowerCase()+'. By the end of the session you should be able to '+ti[0].charAt(0).toLowerCase()+ti[0].slice(1)+'.'+(w.split?' Part of tonight we split into a defence group and an attack group, then come back together for the game.':''),learn:ti.join('\n')+(w.soc?'\nTeam habit: '+w.soc:'')};}
function embW(src,hgt,title,open,lab){pc();return '<div class="card"><a class="btn block" style="margin-bottom:8px" data-ext="1" target="_blank" rel="noopener" href="'+esc(open)+'">'+lab+'</a><div style="position:relative"><div class="small muted" style="position:absolute;top:12px;left:0;right:0;text-align:center">Loading post…</div><iframe class="libplay" style="position:relative;height:'+hgt+'px;background:transparent" title="'+esc(title)+'" src="'+esc(src)+'" allowfullscreen onload="this.previousSibling.style.display=\'none\'"></iframe></div></div>';}
function pc(){if(window.__pc)return;window.__pc=1;['https://platform.twitter.com','https://syndication.twitter.com','https://www.instagram.com','https://static.cdninstagram.com','https://abs.twimg.com','https://pbs.twimg.com'].forEach(function(u){var l=document.createElement('link');l.rel='preconnect';l.href=u;l.crossOrigin='';document.head.appendChild(l);});}
function resPre(){if(window.RD||window.__rsl)return;window.__rsl=1;var sc=document.createElement('script');sc.src='res.js?v=120';sc.onload=function(){try{resList();}catch(e){}if(view.tab==='sb'||view.tab==='res')render(true);};sc.onerror=function(){window.__rsl=0;};document.head.appendChild(sc);}
setTimeout(function(){try{if(CODE)resPre();}catch(e){}},3000);
function vSb(){
 if(!window.RD){if(!window.__rsl){window.__rsl=1;var sc=document.createElement('script');sc.src='res.js?v=120';sc.onload=function(){render(true);};document.head.appendChild(sc);}return intro('Loading the session builder.')+'<p class="muted">Loading...</p>';}
 var b=sb(),st=view.sbs||1,w=b.weeks[b.week],h=intro('Build a session or a whole block. Pick a topic or type what you want, choose the practices, then share it.');
 h+='<h2 style="margin:6px 0">Session builder</h2><div class="chips" style="margin:6px 0">'+['1 Topic','2 Length','3 Practices','4 Share'].map(function(x,i){return '<button class="chip'+(st===i+1?' on':'')+'" data-act="sbStep" data-i="'+(i+1)+'">'+x+'</button>';}).join('')+'</div>';
 if(st===1){
  h+='<div class="card"><h3 style="margin-top:0">Ready made block</h3><p class="small muted">Six weeks: playing out from the back, transitions, then finishing and receiving. Weeks 2, 3 and 5 split into a defence group (Tim) and an attack group (Deano). Week 6 bridges into the next block. You can still change anything.</p><button class="btn pri block" data-act="sbBlock" data-id="out">Build the 6 week block</button></div>';
  h+='<div class="card"><h3 style="margin-top:0">Block 3: Shape and Transition</h3><p class="small muted">Six Wednesdays from 4 Nov. Split weeks 3 and 5. Week 3 is built from the Win It, Spring pack. Week 6 bridges into the next block.</p><button class="btn pri block" data-act="wbB3">Load Block 3</button></div>';
  h+='<div class="card"><h3 style="margin-top:0">What do you want to work on?</h3><p class="small muted">Type it in your own words, pick a topic, or both.</p><input data-sb="free" placeholder="For example: pressing from the front, or losing the ball at the back" value="'+esc(b.free)+'">';
  h+='<label>Topics</label><div class="chips"><button class="chip'+(b.topic<0?' on':'')+'" data-act="sbTopic" data-i="-1">Any</button>'+window.RT.map(function(x,i){return '<button class="chip'+(b.topic===i?' on':'')+'" data-act="sbTopic" data-i="'+i+'">'+esc(x)+'</button>';}).join('')+'</div>';
  h+='<label>Quick ideas</label><div class="chips">'+FOCUS.map(function(x){return '<button class="chip" data-act="sbIdea" data-v="'+esc(x)+'">'+esc(x)+'</button>';}).join('')+'</div>';
  h+='<button class="btn pri block" style="margin-top:12px" data-act="sbStep" data-i="2">Next: how long</button></div>';}
 if(st===2){
  h+='<div class="card"><h3 style="margin-top:0">How long have we got?</h3><label>Format</label><div class="chips">'+[[1,'One session'],[4,'4 week block'],[6,'6 week block']].map(function(x){return '<button class="chip'+(b.fmt===x[0]?' on':'')+'" data-act="sbFmt" data-i="'+x[0]+'">'+x[1]+'</button>';}).join('')+'</div>';
  h+='<label>Session length</label><div class="chips">'+[45,60,75,90].map(function(m){return '<button class="chip'+(b.mins===m?' on':'')+'" data-act="sbMins" data-i="'+m+'">'+m+' minutes</button>';}).join('')+'</div><p class="small muted">Our usual slot is 60 minutes including setup and review. Plan for 55 of football.</p>';
  h+='<label>First session date</label><input type="date" data-sb="start" value="'+esc(b.start)+'"><div class="row"><div class="grow"><label>Time</label><input data-sb="time" value="'+esc(b.time)+'"></div></div><label>Where</label><input data-sb="place" value="'+esc(b.place)+'">';
  if(b.fmt>1)h+='<label>Next block topic (the last week bridges into it)</label><div class="chips"><button class="chip'+(b.next<0?' on':'')+'" data-act="sbNext" data-i="-1">Not sure yet</button>'+window.RT.map(function(x,i){return '<button class="chip'+(b.next===i?' on':'')+'" data-act="sbNext" data-i="'+i+'">'+esc(x)+'</button>';}).join('')+'</div>';
  h+='<button class="btn pri block" style="margin-top:12px" data-act="sbStep" data-i="3">Next: choose practices</button></div>';}
 if(st===3){
  var WBon=b.fmt>1&&wbPre();
  if(WBon)h+=WB.strip(b)+WB.card(b,b.week);
  else if(b.fmt>1)h+='<div class="chips" style="margin:6px 0">'+b.weeks.map(function(x,i){return '<button class="chip'+(b.week===i?' on':'')+'" data-act="sbWeek" data-i="'+i+'">Week '+(i+1)+(x.split?' (split)':'')+'</button>';}).join('')+'</div><p class="small"><b>Week '+(b.week+1)+': '+esc(b.weeks[b.week].name||SBW[b.fmt][b.week])+'</b>'+(b.week===b.fmt-1&&b.next>-1?' &middot; includes a practice from '+esc(window.RT[b.next]):'')+'</p>';
  h+='<div class="card"><div class="row"><div class="grow"><b>Split this week</b><div class="small muted">Tim takes defence, Deano takes attack, back together for the game.</div></div><button class="btn'+(w.split?' pri':'')+'" data-act="sbSplit">'+(w.split?'On':'Off')+'</button></div></div>';
  h+='<div class="card"><p class="small muted" style="margin-top:0">Theme: <b>'+esc(sbWT(b,b.week))+'</b>. Tick Keep on the ones you like. Search again swaps one. Or let us create the lot.</p><div class="row wrap2"><button class="btn pri grow" data-act="sbAuto">Create it for us</button><button class="btn grow" data-act="sbAutoAll">'+(b.fmt>1?'Create every week':'Start again')+'</button></div></div>';
  sbSlots(w).forEach(function(sl){var it=w.s[sl[0]],pk=view.sbp===sl[0];
   h+='<div class="card"><div class="row"><div class="grow"><b>'+sl[1]+'</b><div class="small muted">'+sbMins(b,sl[2])+' minutes</div></div><select data-sblead="'+sl[0]+'" style="width:auto"><option'+((w.lead[sl[0]]||(/b$/.test(sl[0])?'Deano':'Tim'))==='Tim'?' selected':'')+'>Tim</option><option'+((w.lead[sl[0]]||(/b$/.test(sl[0])?'Deano':'Tim'))==='Deano'?' selected':'')+'>Deano</option></select></div>';
   if(it){h+='<p style="margin:8px 0 2px;font-weight:700">'+esc(it.t)+'</p><p class="small muted" style="margin:0">'+esc(it.src)+(it.age?' &middot; '+esc(it.age):'')+'</p><div class="row wrap2" style="margin-top:8px"><button class="btn'+(it.keep?' pri':'')+' grow" data-act="sbKeep" data-s="'+sl[0]+'">'+(it.keep?'Kept':'Keep')+'</button><button class="btn grow" data-act="sbAgain" data-s="'+sl[0]+'">Search again</button><a class="btn grow" data-ext="1" target="_blank" rel="noopener" href="'+esc(it.u)+'">'+(it.k==='a'?'Play':'Open')+'</a></div>';}
   else h+='<p class="muted small">Nothing picked yet.</p><button class="btn block" data-act="sbAgain" data-s="'+sl[0]+'">Suggest one</button>';
   h+='<div class="row wrap2" style="margin-top:6px"><button class="btn grow" data-act="sbPickOpen" data-s="'+sl[0]+'">'+(pk?'Close search':'Find my own')+'</button>'+(it?'<button class="btn grow" data-act="sbSsp" data-s="'+sl[0]+'">'+(it.ssp?'Planner link added':'Add planner link')+'</button>':'')+'</div>';
   if(pk){h+='<div class="row" style="margin-top:6px"><input id="sbq" placeholder="Search all practices" value="'+esc(view.sbq||'')+'" style="flex:1"><button class="btn pri" data-act="sbSearch">Search</button></div>';
    var q=(view.sbq||'').toLowerCase(),R=q?resList().filter(function(r){return r.t.toLowerCase().indexOf(q)>-1;}).slice(0,12):[];
    h+=R.map(function(r){return '<div class="it"><div class="grow small"><b>'+esc(r.t)+'</b><div class="muted">'+RSRC[r.s]+' &middot; '+esc(window.RA[r.a])+'</div></div><button class="btn sm pri" data-act="sbUse" data-s="'+sl[0]+'" data-k="'+esc(resKey(r))+'">Use</button></div>';}).join('')+'<div class="row" style="margin-top:6px"><input id="sbown" placeholder="Or type your own idea" style="flex:1"><button class="btn" data-act="sbOwn" data-s="'+sl[0]+'">Add</button></div>';}
   if(WBon)h+=WB.slot(b,b.week,sl[0],it);
   h+='</div>';});
  h+='<button class="btn pri block" data-act="sbStep" data-i="4">Next: review and share</button>';}
 if(st===4){
  var ii=b.intro?{intro:b.intro,learn:b.learn}:sbIntro(b),done=sbSlots(w).filter(function(s){return w.s[s[0]];}).length;
  h+='<div class="card"><h3 style="margin-top:0">'+(b.fmt>1?'Week '+(b.week+1)+' of '+b.fmt+': ':'')+esc(sbWT(b,b.week))+'</h3><p class="small muted">'+niceDate(sbDate(b,b.week))+', '+esc(b.time)+'. '+done+' of '+sbSlots(w).length+' practices chosen.</p>';
  h+=sbSlots(w).map(function(sl){var it=w.s[sl[0]];return '<div class="it" style="cursor:default"><div class="grow small"><b>'+sbMins(b,sl[2])+' min &middot; '+sl[1]+'</b><div>'+(it?esc(it.t):'<span class="muted">not chosen</span>')+'</div><div class="muted">Lead: '+esc(w.lead[sl[0]]||(/b$/.test(sl[0])?'Deano':'Tim'))+'</div></div></div>';}).join('')+'</div>';
  h+=headBar(sbRid(b,b.week),sbDate(b,b.week),sbSlots(w).map(function(sl){return sl[1];}))+rvLastCard()+'<div class="card"><h3 style="margin-top:0">Watch it in the planner</h3><p class="small muted">Animation and 3D view of the whole week. Goes in the PDF with a QR code.</p>'+(sbWS(b,b.week)?'<a class="btn pri block" data-ext="1" target="_blank" rel="noopener" href="'+esc(sbWS(b,b.week))+'">Watch the animation and 3D</a>':'<p class="small">No planner link for this week yet.</p>')+'<button class="btn block" style="margin-top:6px" data-act="sbWssp">'+(sbWS(b,b.week)?'Change the planner link':'Add the planner link')+'</button></div>'+sbGroupHtml(b,b.week,w);
  h+='<div class="card"><h3 style="margin-top:0">What the lads and parents see</h3><label>Intro line</label><textarea data-sb="intro" placeholder="'+esc(sbIntro(b).intro)+'">'+esc(b.intro||sbIntro(b).intro)+'</textarea><label>What they will learn (one per line)</label><textarea data-sb="learn" style="min-height:90px">'+esc(b.learn||sbIntro(b).learn)+'</textarea><p class="small muted">No names, scores or ability notes. This goes to parents and players.</p></div>';
  var hasRc=(S.settings.sessions||[]).some(function(x){return x.id===sbRid(b,b.week)&&x.rc;});h+='<div class="card"><button class="btn pri block" style="min-height:54px;font-size:17px" data-act="sbRunMake">'+(hasRc?'Update run card':'Make touchline run card')+'</button><p class="small muted">Puts a phone sized run card for this week in Train, Run, and saves the session to the library.</p></div><div class="card"><div class="row wrap2"><button class="btn grow" data-act="sbPdf">Make the PDF</button><button class="btn grow" data-act="sbSave">Save to session library</button></div>'+(b.fmt>1?'<button class="btn block" style="margin-top:8px" data-act="sbSaveAll">Save the whole block to the library</button>':'')+'<button class="btn pri block" style="margin-top:8px" data-act="sbShare">Confirm and share to parents and players</button><p class="small muted">Share puts this week on the parents and players pages, with the intro and what they will learn, and saves it to the session library. The PDF links open the animations and practices.</p>'+(view.sbShared?'<button class="btn block" data-act="sbAlert">Send a push alert to parents</button><button class="btn block" style="margin-top:6px" data-act="sbAlertP">Send a push alert to the players</button>':'')+'</div>';}
 return h;}

function sbRng(seed){var a=seed|0||1;return function(){a=(a+0x6D2B79F5)|0;var t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function sbShuf(l,seed){var r=sbRng(seed),a=l.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(r()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function sbCat(p){var s=String(p.pos||'').toUpperCase();return /GK|KEEP/.test(s)?0:/CB|LB|RB|DEF|WB|BACK/.test(s)?1:/ST|CF|FW|WING|LW|RW|ATT|STRIK/.test(s)?3:2;}
function sbLab(p){return p.num?'#'+p.num:String(p.name||'?').split(' ').map(function(x){return x.charAt(0);}).join('');}
function sbWho(b,wk){var a=(S.settings.att||{})[sbDate(b,wk)],pl=plist(),on=a?Object.keys(a).filter(function(k){return a[k];}):[];return (on.length?pl.filter(function(p){return a[p.id];}):pl).slice(0,16);}
function sbDeal(list,n,seed){var l=sbShuf(list,seed).sort(function(x,y){return sbCat(x)-sbCat(y);}),g=[];for(var i=0;i<n;i++)g.push([]);l.forEach(function(p,i){g[i%n].push(p);});return g;}
function sbGroups(b,wk){var who=sbWho(b,wk),gk=who.filter(function(p){return sbCat(p)===0;})[0],out=who.filter(function(p){return p!==gk;}),base=sbHash(b.start+'|'+wk+'|'+(b.gs||0)),N=who.length,odd=out.length%2===1;
 function two(seed,n1,n2,jk){var o=out.slice(),jo=null;if(odd){var js=sbShuf(o,seed+9);jo=js[0];o=o.filter(function(p){return p!==jo;});}var g=sbDeal(o,2,seed);var r=[{name:n1,list:g[0]},{name:n2,list:g[1]}];if(jo)r.push({name:'Joker (yellow bib)',list:[jo],note:'Plays for whoever has the ball. Odd number plan.'});return r;}
 var sl=[],W=b.weeks[wk]||{};
 if(W.split){var sp=sbSplit(who,base+5),D=sp.d,A=sp.a;
  var w3=sbDeal(who,3,base+1);sl.push({k:'warm',t:'Arrival activity',g:[{name:'Red group',list:w3[0]},{name:'Orange group',list:w3[1]},{name:'Yellow group',list:w3[2]}]});
  sl.push({k:'s1',t:'Practice one: split',g:[{name:'Defence group with '+(W.lead.s1||'Tim')+' (orange bibs)',list:D,note:'Keeper, backs and the deeper mids. Playing out and defending.'},{name:'Attack group with '+(W.lead.s1b||'Deano')+' (red bibs)',list:A,note:'Forwards, wide players and the higher mids. Receiving and finishing.'}]});
  sl.push({k:'s2',t:'Practice two: split',g:[{name:'Defence group with '+(W.lead.s2||'Tim')+' (orange bibs)',list:D,note:'Same groups as practice one. Swap two players at half way if one side is short.'},{name:'Attack group with '+(W.lead.s2b||'Deano')+' (red bibs)',list:A}]});
  var m2=two(base+4,'Red team','Orange team');if(gk)m2.push({name:'Keeper',list:[gk],note:'Red goal first half, orange goal second half.'});sl.push({k:'game',t:'The game: everyone back together',g:m2,note:'Mix defenders and attackers across both teams.'});
  return {n:N,slots:sl,low:N<12,gk:gk,split:1};}
 var w3=sbDeal(who,3,base+1);sl.push({k:'warm',t:'Arrival activity',g:[{name:'Red group',list:w3[0]},{name:'Orange group',list:w3[1]},{name:'Yellow group',list:w3[2]}]});
 var a=two(base+2,'Attackers (red bibs)','Defenders (orange bibs)');if(gk)a[1].note='Keeper '+sbLab(gk)+' in the big goal for the defenders. If the big goal is not there, use a goal of seven a side size.';sl.push({k:'s1',t:'Practice one: attack v defence',g:a});
 var c=two(base+3,'Team A (red bibs)','Team B (orange bibs)');c[0].note='Swap roles at half way.';sl.push({k:'s2',t:'Practice two: main theme',g:c});
 var m=two(base+4,'Red team','Orange team');if(gk)m.push({name:'Keeper',list:[gk],note:'Red goal first half, orange goal second half. Outfield touches in both practices.'});sl.push({k:'game',t:'The game',g:m});
 return {n:N,slots:sl,low:N<12,gk:gk};}

function sbSplit(who,seed){var l=sbShuf(who,seed),d=[],a=[],m=[];l.forEach(function(p){var c=sbCat(p);if(c<=1)d.push(p);else if(c===3)a.push(p);else m.push(p);});m.forEach(function(p){(d.length<=a.length?d:a).push(p);});while(Math.abs(d.length-a.length)>1){if(d.length>a.length){var q=d.filter(function(p){return sbCat(p)===2;}).pop();if(!q)break;d.splice(d.indexOf(q),1);a.push(q);}else{var q2=a.filter(function(p){return sbCat(p)===2;}).pop();if(!q2)break;a.splice(a.indexOf(q2),1);d.push(q2);}}return {d:d,a:a};}
function sbRoles(b,wk){var w=b.weeks[wk]||{},ro=w.ro;if(!ro)return [];return sbWho(b,wk).map(function(p){var c=sbCat(p),pos=String(p.pos||'').toUpperCase(),k=c===0?'gk':c===1?'def':c===3?'att':(/DM|CDM|PIV|6/.test(pos)?'piv':'mid');return {n:sbLab(p),pos:p.pos||'',t:ro[k]||''};});}
function sbRoleHtml(b,wk){var R=sbRoles(b,wk);if(!R.length)return '';return '<div class="card"><h3 style="margin-top:0">Learning outcomes by player</h3><p class="small muted">Coaches only. Shirt numbers. Update the player profiles and these follow.</p>'+R.map(function(r){return '<div class="small"><b>'+esc(r.n)+(r.pos?' '+esc(r.pos):'')+':</b> '+esc(r.t)+'</div>';}).join('')+'</div>';}
function sbApplyBlock(b,id){var R=SBR.filter(function(x){return x.id===id;})[0];if(!R)return;b.fmt=R.weeks.length;b.rcId=id;b.topic=-1;b.free=R.name;b.next=R.next;b.week=0;b.intro='';b.learn='';b.weeks=R.weeks.map(function(x){return {s:{},i:{},split:x.split,lead:JSON.parse(JSON.stringify(x.lead)),rc:x.rc,name:x.name,lrn:x.lrn,soc:x.soc,cpB:x.cpB,cpT:x.cpT,ro:x.ro,an:x.an};});}
function sbCoachPts(b,wk){if(wk==null)wk=b.week;var w=b.weeks[wk]||{},t=b.topic>-1?SBLRN[b.topic]:SBLRN[4];return {pts:w.cpB||t.slice(0,3),ptsT:w.cpT||null,qs:['What did you see before the ball got to you?','Where was the space, and how did we get the ball there?']};}
function sbGroupHtml(b,wk,w){var G=sbGroups(b,wk),h='<div class="card"><h3 style="margin-top:0">Groups for the night</h3><p class="small muted">Coaches only. '+G.n+' players expected from the attendance list, or the whole squad if nobody is marked yet. Mixed on purpose. No ability bands. Differentiate inside the practice with STEP: space, task, equipment, players.</p>';
 if(G.low)h+='<p class="small"><b>Under 12 turning up:</b> drop to one pitch and one set of teams, rotate a neutral player.</p>';
 G.slots.forEach(function(s){h+='<h4 style="margin:10px 0 4px">'+esc(s.t)+'</h4>'+s.g.map(function(g){return '<div class="small"><b>'+esc(g.name)+':</b> '+g.list.map(function(p){return esc(sbLab(p)+' '+(p.name||'').split(' ')[0]);}).join(', ')+(g.note?'<div class="muted">'+esc(g.note)+'</div>':'')+'</div>';}).join('');});
 h+='<button class="btn block" style="margin-top:8px" data-act="sbGrp">Mix them again</button>';
 var C=sbCoachPts(b,wk),mine=sbSlots(w).filter(function(x){return w.s[x[0]]&&(w.lead[x[0]]||(/b$/.test(x[0])?'Deano':'Tim'))==='Deano';});
 h+='<h4 style="margin:12px 0 4px">Coaching points for Deano'+(mine.length?' ('+mine.map(function(x){return x[1];}).join(', ')+')':'')+'</h4>'+C.pts.map(function(p){return '<div class="small">&bull; '+esc(p)+'</div>';}).join('')+'<div class="small muted" style="margin-top:4px">Ask:</div>'+C.qs.map(function(q){return '<div class="small">? '+esc(q)+'</div>';}).join('');
 if(C.ptsT)h+='<h4 style="margin:12px 0 4px">Coaching points for Tim (defence group)</h4>'+C.ptsT.map(function(p){return '<div class="small">&bull; '+esc(p)+'</div>';}).join('');
 return h+'</div>'+sbRoleHtml(b,wk);}
function sbItems(b,wk){var w=b.weeks[wk];return sbSlots(w).filter(function(s){return w.s[s[0]];}).map(function(s){var it=w.s[s[0]];return {slot:s[1],mins:sbMins(b,s[2]),t:it.t,src:it.src,u:it.u,ssp:it.ssp||'',lead:w.lead[s[0]]||(/b$/.test(s[0])?'Deano':'Tim'),a:it.k==='a'};});}
function sbRecord(b,wk){var id='b'+b.start.replace(/-/g,'')+'w'+wk+(b.fmt>1?'f'+b.fmt:''),ii=b.intro?{intro:b.intro,learn:b.learn}:sbIntro(b,wk),r=sessUser(id);
 r.date=sbDate(b,wk);r.title=(b.fmt>1?'Week '+(wk+1)+': ':'')+sbWT(b,wk);r.block=b.fmt>1?(b.fmt+' week block, week '+(wk+1)+' of '+b.fmt+' ('+SBW[b.fmt][wk]+')'):'Stand alone session';r.theme=sbWT(b,wk);r.intro=ii.intro;r.learn=ii.learn;r.time=b.time;r.place=b.place;r.built=1;r.plan=sbItems(b,wk);r.groups=sbGroups(b,wk).slots.map(function(x){return {t:x.t,g:x.g.map(function(g){return {n:g.name,l:g.list.map(sbLab)};})};});r.coach=sbCoachPts(b,wk);r.roles=sbRoles(b,wk);r.wssp=sbWS(b,wk);r.deleted=false;touch('settings',S.settings);return r;}
function sbRid(b,wk){return 'b'+b.start.replace(/-/g,'')+'w'+wk+(b.fmt>1?'f'+b.fmt:'');}
var B3AN=['06_shape_to_receive_first_pass_forward','07_counter_attack_three_runners','08_five_second_counter_press','09_build_from_keeper_then_break','10_rotate_roles_everyone_every_job','11_shape_and_transition_game'];
function sbAnFile(b,wk){var w=b.weeks[wk]||{};if(!w.an&&b.rcId==='b3'&&B3AN[wk])return B3AN[wk];if(w.an&&ANI.some(function(a){return a[0]===w.an;}))return w.an;var t=(sbWT(b,wk)+' '+(w.name||'')).toLowerCase();var M=[[/transition|win it|counter|spring/,'01_counter_attacking_win_it_and_go'],[/press|trap/,'02_pressing_trap_and_spring'],[/defend|compact|unit|shape/,'03_defending_as_a_unit_shift_squeeze_hold'],[/switch|wide/,'04_switching_play_pull_and_switch'],[/third man|break|line|play|build|out from|keeper/,'05_third_man_run_the_hidden_runner']];for(var i=0;i<M.length;i++)if(M[i][0].test(t))return M[i][1];return '';}
function sbRunCard(b,wk){var w=b.weeks[wk]||{},ii=b.intro?{intro:b.intro,learn:b.learn}:sbIntro(b,wk),th=sbWT(b,wk),ln=String(ii.learn||'').split('\n').map(function(x){return x.replace(/^Team habit:\s*/,'').trim();}).filter(Boolean).slice(0,3),cp=sbCoachPts(b,wk),old=(sessUser(sbRid(b,wk)).rc)||{};
 return {th:th,out:ln,pts:cp.pts,ptsT:cp.ptsT||null,qs:cp.qs||[],prac:sbItems(b,wk).map(function(p){return {slot:p.slot,t:p.t,mins:p.mins,lead:p.lead,u:p.u,a:p.a};}),split:!!w.split,an:sbAnFile(b,wk),pl:w.pl||old.pl||('This week we are working on '+th.toLowerCase()+'. '+(ln[0]||'')),home:old.home||'',clip:old.clip||'',upd:now()};}
function runSess(){var td=isoToday(),e=addDays(td,6),A=sessAll();if(view.rid){var v=A.filter(function(x){return x.id===view.rid;})[0];if(v)return v;}var L=A.filter(function(x){return x.date>=td&&x.date<=e;}).sort(function(a,b){return a.date<b.date?-1:(a.date>b.date?1:((b.rc?1:0)-(a.rc?1:0)));});return L[0]||null;}
function wcPost(s){var o=null;(S.settings.posts||[]).forEach(function(x){if(x.type==='training'&&x.date===s.date&&x.wc&&x.status==='published')o=x;});return o;}
function runPracs(rc){var by={};(rc.prac||[]).forEach(function(p){(by[p.lead]=by[p.lead]||[]).push(p.slot.replace(/^Session (one|two): /,''));});return by;}
function vRun(){
 var s=runSess(),td=isoToday(),h=intro('Tonight on the pitch. Big type, the plan in order, one tap to the animation. No Drive needed.')+ccBtn()+'<a class="btn block" style="margin:0 0 10px" href="../stretch/index.html?v=92&back=%2Fcoach%2F">🧘 Cool down stretching (14 min, voice over)</a>'+tonightCard();
 if(!s)return h+'<div class="card"><h3 style="margin-top:0">No session this week</h3><p class="muted">Build one in Plan, then tap Make touchline run card on the last step.</p><button class="btn pri block" data-act="tmode" data-v="plan">Go to Plan</button><button class="btn block" style="margin-top:8px" data-act="tmode" data-v="lib">Older sessions</button></div>';
 var rc=s.rc;
 var oc=sessAll().filter(function(x){return x.rc&&x.date>=addDays(td,-7);}).sort(function(a,b){return a.date<b.date?-1:1;}).slice(0,6);if(oc.length>1||(oc.length===1&&oc[0].id!==s.id)||view.rid)h+='<div class="chips" style="margin:0 0 8px"><button class="chip'+(!view.rid?' on':'')+'" data-act="runPick" data-id="">Tonight</button>'+oc.map(function(x){return '<button class="chip'+(view.rid===x.id?' on':'')+'" data-act="runPick" data-id="'+esc(x.id)+'">'+esc(niceDate(x.date))+'</button>';}).join('')+'</div>';
 h+='<div class="card runc"><span class="tag">'+(s.date===td?'Tonight':niceDate(s.date))+'</span><h2 style="font-size:26px;line-height:1.15;margin:8px 0 4px">'+esc(s.title)+'</h2><p style="font-size:18px;margin:0"><b>'+niceDate(s.date)+'</b>, '+esc(s.time||'20:00')+(s.place?'<br>'+esc(s.place):'')+'</p>'+(s.block?'<p class="small muted" style="margin:6px 0 0">'+esc(s.block)+'</p>':'')+'</div>';
 if(!rc){return h+'<div class="card"><p>This session has no run card yet.</p><p class="small muted">In Plan, Build, last step, tap Make touchline run card. Or open the full session.</p><div class="row wrap2"><button class="btn pri grow" data-act="tmode" data-v="plan">Go to Plan</button><button class="btn grow" data-act="runFull" data-id="'+esc(s.id)+'">Open full session</button></div></div>';}
 var by=runPracs(rc),leads=Object.keys(by).map(function(k){return '<p style="font-size:19px;margin:4px 0"><b>'+esc(k)+':</b> '+esc(by[k].join(', '))+'</p>';}).join('');
 h+='<div class="card runc"><h3 style="margin-top:0">Who leads</h3>'+leads+(rc.split?'<p class="small muted">Split week: defence group and attack group, back together for the game.</p>':'')+'</div>';
 h+='<div class="card runc"><h3 style="margin-top:0">By the end they can</h3><ol style="font-size:20px;line-height:1.35;padding-left:22px;margin:6px 0">'+rc.out.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ol></div>';
 h+='<div class="card runc"><h3 style="margin-top:0">'+(rc.ptsT?'Deano says':'Say it like this')+'</h3><ul style="font-size:19px;line-height:1.35;padding-left:22px;margin:6px 0">'+(rc.pts||[]).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>'+(rc.ptsT?'<h3>Tim says</h3><ul style="font-size:19px;line-height:1.35;padding-left:22px;margin:6px 0">'+rc.ptsT.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>':'')+(rc.qs&&rc.qs.length?'<h3>Ask</h3><ul style="font-size:18px;padding-left:22px;margin:6px 0">'+rc.qs.map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul>':'')+'</div>';
 h+='<div class="card runc"><h3 style="margin-top:0">In order</h3>'+(rc.prac||[]).map(function(p,i){return '<div class="it" style="cursor:default"><div class="grow" style="font-size:18px"><b>'+p.mins+' min &middot; '+esc(p.slot)+'</b><div>'+esc(p.t)+'</div><div class="small muted">'+esc(p.lead)+'</div></div><a class="btn" data-ext="1" target="_blank" rel="noopener" href="'+esc(p.u)+'">'+(p.a?'Play':'Open')+'</a></div>';}).join('')+'<p class="small muted" style="margin-top:8px">Review at the end, three minutes. One sentence on what we try on Saturday.</p></div>';
 h+=headBar(s.id,s.date,(rc.prac||[]).map(function(p){return p.slot;}));
 var an=s.date===TONIGHT.d?TONIGHT.an:ANSESS[rc.an]&&s.date>='2026-11-01'&&s.date<='2026-11-10'?ANSESS[rc.an]:rc.an;var ai=an?ANI.filter(function(a){return a[0]===an;})[0]:null;
 if(ai){h+='<div class="card runc"><h3 style="margin-top:0">Animation: '+esc(ai[1])+'</h3>'+(view.rcAn?'<iframe class="libplay" style="height:auto;aspect-ratio:auto;min-height:70vh" title="'+esc(ai[1])+'" src="anim/'+esc(ai[0])+'.html?v=90" allow="autoplay; fullscreen" allowfullscreen></iframe><button class="btn block" style="margin-top:8px" data-act="runAn">Close the animation</button>'+(ANPDF[ai[0]]?'<a class="btn block" style="margin-top:8px" data-ext="1" target="_blank" rel="noopener" href="'+ANPDF[ai[0]]+'">Session plan (PDF)</a>':''):'<button class="btn pri block" style="min-height:56px;font-size:18px" data-act="runAn">Play the animation</button>')+'</div>';}
 var wp=wcPost(s);
 h+='<div class="card"><h3 style="margin-top:0">This week for parents and players</h3><p class="small muted">Shirt numbers only. No names, ratings or ability notes. Nothing goes out until you tap Post.</p><label>What they see</label><textarea data-rc="pl" style="min-height:90px">'+esc(rc.pl||'')+'</textarea><label>Try at home (optional)</label><input data-rc="home" value="'+esc(rc.home||'')+'" placeholder="For example: ten minutes of passing against a wall, both feet"><label>Clip link (optional)</label><input data-rc="clip" value="'+esc(rc.clip||'')+'" placeholder="https://"><label>More home links (optional)</label><textarea data-rc="hp" style="min-height:70px" placeholder="One per line: Title | https://">'+esc(rc.hp||'')+'</textarea><button class="btn sm" data-act="wcHpAdd" data-id="'+esc(s.id)+'">Add my shortlist links</button><p class="small muted">Only public web links work for players. Drive files will not open for them.</p><div class="row wrap2" style="margin-top:10px"><button class="btn pri grow" data-act="wcPost" data-id="'+esc(s.id)+'">'+(wp?'Update the card':'Post this week to parents and players')+'</button>'+(wp?'<button class="btn grow" data-act="wcDown" data-id="'+esc(s.id)+'">Take it down</button>':'')+'</div>'+(wp?'<p class="small" style="color:var(--good)">Posted. Parents and players can see it on Home.</p>':'')+'</div>';
 h+='<div class="row wrap2"><button class="btn grow" data-act="runFull" data-id="'+esc(s.id)+'">Open full session</button><button class="btn grow" data-act="sbLibPdf" data-id="'+esc(s.id)+'">Make the PDF</button></div>';
 return h;}
function sbLoadPdf(){return new Promise(function(ok,bad){if(window.jspdf)return ok();var s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';s.onload=ok;s.onerror=function(){bad(new Error('No signal. Try again with a connection.'));};document.head.appendChild(s);});}
function sbAscii(t){return String(t||'').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,', ').replace(/[^\x20-\x7e\n]/g,'');}
function sbLoadQr(){return new Promise(function(ok){if(window.qrcode)return ok();var q=document.createElement('script');q.src='https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';q.onload=ok;q.onerror=ok;document.head.appendChild(q);});}
function sbQr(D,u,x,y,sz){if(!window.qrcode)return;var q=window.qrcode(0,'M');q.addData(u);q.make();var n=q.getModuleCount(),c=sz/n;D.setFillColor(0,0,0);for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k))D.rect(x+k*c,y+r*c,c+0.05,c+0.05,'F');}
function sbImg(u){return fetch(u).then(function(r){return r.blob();}).then(function(b){return new Promise(function(ok){var fr=new FileReader();fr.onload=function(){ok(fr.result);};fr.onerror=function(){ok(null);};fr.readAsDataURL(b);});}).catch(function(){return null;});}
function sbBrand(D,im,n){for(var i=1;i<=n;i++){D.setPage(i);if(i>1){D.setFillColor(15,23,60);D.rect(0,0,210,12,'F');D.setTextColor(255,255,255);D.setFont('helvetica','bold');D.setFontSize(11);D.text('Wigan Junior Latics U15 Blues  |  Training session',16,8);}D.setFillColor(255,184,28);D.rect(0,12,210,1.2,'F');try{if(im[1])D.addImage(im[1],'PNG',190,1.5,9,9);}catch(e){}D.setDrawColor(200,200,210);D.line(16,284,194,284);D.setFont('helvetica','normal');D.setFontSize(8);D.setTextColor(110,110,120);D.text('Proudly sponsored by MFS Limited',16,290);D.text('Page '+i+' of '+n+'  |  Coaches only',194,290,{align:'right'});try{if(im[0])D.addImage(im[0],'PNG',80,285,20,8.6);}catch(e){}}}
function sbPdf(r){return Promise.all([sbLoadPdf(),sbImg('mfs.png'),sbImg('../badge.png'),sbLoadQr()]).then(function(im){im=[im[1],im[2]];var D=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),x=16,y=18,W=178;
 function T(t,sz,b,col){D.setFont('helvetica',b?'bold':'normal');D.setFontSize(sz);D.setTextColor.apply(D,col||[20,20,30]);var L=D.splitTextToSize(sbAscii(t),W);L.forEach(function(l){if(y>276){D.addPage();y=18;}D.text(l,x,y);y+=sz*0.45+1.4;});}
 function LK(t,u){D.setFont('helvetica','normal');D.setFontSize(10);D.setTextColor(0,70,170);D.splitTextToSize(sbAscii(t),W-6).forEach(function(l){if(y>276){D.addPage();y=18;}D.textWithLink(l,x+6,y,{url:u});y+=5;});}
 D.setFillColor(15,23,60);D.rect(0,0,210,12,'F');D.setTextColor(255,255,255);D.setFont('helvetica','bold');D.setFontSize(11);D.text('Wigan Junior Latics U15 Blues  |  Training session',x,8);y=24;
 T(r.title,18,1);T(niceDate(r.date)+', '+(r.time||'20:00')+'. '+(r.place||''),10,0,[90,90,100]);T(r.block,10,0,[90,90,100]);y+=3;
 T('What it is',12,1);T(r.intro,11);y+=2;T('What you will learn',12,1);String(r.learn||'').split('\n').forEach(function(l){if(l.trim())T('  *  '+l.trim(),11);});y+=3;
 if(r.wssp){T('Watch it: animation and 3D view',12,1);LK('Open the planner session: '+r.wssp,r.wssp);if(y>246){D.addPage();y=18;}sbQr(D,r.wssp,x+6,y,22);D.setFont('helvetica','normal');D.setFontSize(8);D.setTextColor(110,110,120);D.text('Scan for the animation and 3D view',x+32,y+11);y+=26;}
 T('Session plan',12,1);(r.plan||[]).forEach(function(p,i){y+=1;T(p.mins+' min  |  '+p.slot+'  |  led by '+p.lead,10,1,[90,60,0]);T(p.t,11,1);T(p.src,9,0,[110,110,120]);LK(p.a?'Watch the animation: '+p.u:'Open the practice: '+p.u,p.u);if(p.ssp){if(y>246){D.addPage();y=18;}LK('Planner version: '+p.ssp,p.ssp);sbQr(D,p.ssp,x+6,y,20);D.setFont('helvetica','normal');D.setFontSize(8);D.setTextColor(110,110,120);D.text('Scan to open the practice diagram',x+30,y+10);y+=24;}});
 if(r.groups){y+=4;T('Groups (shirt numbers)',12,1);r.groups.forEach(function(x){T(x.t,10,1,[90,60,0]);x.g.forEach(function(g){T(g.n+': '+g.l.join(', '),10);});});}
 if(r.coach){y+=3;T('Coaching points for Deano',12,1);r.coach.pts.forEach(function(p){T('  *  '+p,10);});r.coach.qs.forEach(function(q){T('  ?  '+q,10);});}
 y+=4;T('Review: 3 minutes at the end. One sentence on what we try on Saturday.',10,0,[90,90,100]);T('Coaches: shirt numbers only in anything shared. Practices come from our own coaching library and our own animations.',9,0,[130,130,140]);
 sbBrand(D,im,D.getNumberOfPages());
 D.save(sbAscii(r.title).replace(/[^A-Za-z0-9]+/g,'_')+'_'+r.date+'.pdf');});}
function sbAfterPlan(sel){if(!sel.plan||!sel.plan.length)return '';var h='<div class="card"><h3 style="margin-top:0">Built session</h3><p class="small">'+esc(sel.intro||'')+'</p>'+(sel.learn?'<p class="small muted">'+esc(sel.learn).replace(/\n/g,'<br>')+'</p>':'');
 h+=sel.plan.map(function(p){return '<div class="it" style="cursor:default"><div class="grow small"><b>'+p.mins+' min &middot; '+esc(p.slot)+'</b><div>'+esc(p.t)+'</div><div class="muted">'+esc(p.src)+' &middot; '+esc(p.lead)+'</div></div><a class="btn sm" data-ext="1" target="_blank" rel="noopener" href="'+esc(p.u)+'">'+(p.a?'Play':'Open')+'</a></div>';}).join('');
 if(sel.wssp)h+='<a class="btn pri block" style="margin-top:8px" data-ext="1" target="_blank" rel="noopener" href="'+esc(sel.wssp)+'">Watch the animation and 3D</a>';
 return h+'<div class="row wrap2" style="margin-top:8px"><button class="btn grow" data-act="sbLibPdf" data-id="'+esc(sel.id)+'">Make the PDF</button><button class="btn pri grow" data-act="sbLibShare" data-id="'+esc(sel.id)+'">Share to parents and players</button></div></div>';}
function sbPublish(r){var p=planDraft();p.date=r.date;p=planDraft();var pd=p.post;pd.title='Training: '+r.title;pd.time=r.time||'20:00';pd.place=r.place||pd.place;pd.why=(r.intro||'')+'\n\nYou will learn:\n'+String(r.learn||'').split('\n').filter(Boolean).map(function(l){return '- '+l.trim();}).join('\n');return savePost('published');}
document.addEventListener('change',function(e){var t=e.target;if(!t)return;if(t.dataset&&t.dataset.acc){S.settings.access=t.value;touch('settings',S.settings);return;}if(t.dataset&&t.dataset.rc){var rs=runSess();if(rs&&rs.rc){var ur=sessUser(rs.id);if(ur.rc){ur.rc[t.dataset.rc]=t.value;touch('settings',S.settings);}}return;}if(t.dataset&&t.dataset.sb){var b=sb();b[t.dataset.sb]=t.value;if(t.dataset.sb==='start'||t.dataset.sb==='free')b.intro='';touch('settings',S.settings);}
 if(t.dataset&&t.dataset.sblead){var b2=sb();b2.weeks[b2.week].lead[t.dataset.sblead]=t.value;touch('settings',S.settings);}});
function vSessLib(){
 var L=sessAll(),td=isoToday(),sel=L.filter(function(x){return x.id===view.sid;})[0];
 var h=intro('Every session plan in one place. Coaches only. Pick a session, read the plan and watch the clips beside it.');
 if(!sel){
  h+='<h2 style="margin:6px 0">Sessions</h2><p class="small muted">Coaches only. Nothing here goes to players or parents.</p>';
  h+=L.map(function(x){var tn=x.date===td;return '<div class="card"><div class="row"><div class="grow"><h3 style="margin:0">'+esc(x.title)+'</h3><div class="small muted">'+niceDate(x.date)+(x.block?' &middot; '+esc(x.block):'')+(tn?' &middot; <b>Tonight</b>':'')+'</div>'+(x.theme?'<div class="small">'+esc(x.theme)+'</div>':'')+'</div><button class="btn pri" data-act="sessOpen" data-id="'+esc(x.id)+'">Open</button></div></div>';}).join('');
  h+='<div class="card"><h3 style="margin-top:0">Add a session</h3><p class="small muted">Paste the Drive link of the session PDF. Add clips on the session page afterwards.</p><label>Date</label><input type="date" id="ns_d" value="'+td+'"><label>Title</label><input id="ns_t" placeholder="e.g. Two Banks, Five Calls"><label>Block and week (optional)</label><input id="ns_b" placeholder="Block 3, week 1 of 6"><label>Drive link to the plan</label><input id="ns_l" placeholder="https://drive.google.com/file/d/..."><button class="btn pri block" style="margin-top:10px" data-act="sessAdd">Add session</button></div>';
  return h;}
 var fi=view.sf!=null&&sel.files[view.sf]?view.sf:0,f=sel.files[fi],vi=view.sv,vd=vi!=null&&sel.videos[vi]?sel.videos[vi]:null,em=vd?vidEmbed(vd.u):'';
 h+='<button class="btn" data-act="sessBack">All sessions</button><h2 style="margin:8px 0 2px">'+esc(sel.title)+'</h2><p class="small muted">'+niceDate(sel.date)+(sel.block?' &middot; '+esc(sel.block):'')+'</p>';
 h+='<div class="chips" style="margin:8px 0">'+sel.files.map(function(g,i){return '<button class="chip'+(i===fi?' on':'')+'" data-act="sessFile" data-i="'+i+'">'+esc(g.n)+'</button>';}).join('')+'</div>';
 h+=anCard(sel.id);h+=sbAfterPlan(sel);h+='<div class="sesssplit">';
 h+='<div class="card sessbox">'+(f?'<div class="planhost" data-pid="'+esc(f.id)+'" data-pname="'+esc(f.n)+'"><p class="muted">Loading the plan...</p></div>':'<p class="muted">No plan filed yet.</p>')+'</div>';
 h+='<div class="card sessbox"><h3 style="margin-top:0">Clips and animations</h3>'+(em?'<iframe title="Clip" src="'+esc(em)+'" allow="autoplay; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe>':'<p class="muted">'+(sel.videos.length?'Pick a clip below.':'No clips yet. Paste a YouTube, Vimeo or Drive video link below.')+'</p>')+sel.videos.map(function(v,i){return '<div class="it"><div class="grow"><b>'+esc(v.n||'Clip')+'</b></div><button class="btn'+(i===vi?' pri':'')+'" data-act="sessVid" data-i="'+i+'">Play</button><button class="btn" data-act="sessVidDel" data-i="'+i+'">Remove</button></div>';}).join('')+'<label>Add a clip</label><input id="nv_n" placeholder="Name, e.g. Spring Gates demo"><input id="nv_u" placeholder="Paste link" style="margin-top:6px"><button class="btn block" style="margin-top:8px" data-act="sessVidAdd">Add clip</button></div>';
 h+='</div>'+(sel.res&&sel.res.length?'<div class="card"><h3 style="margin-top:0">Coaching resources for this session</h3><p class="small muted">Football DNA links need your Football DNA sign in. They open in the browser.</p>'+sel.res.map(function(r){return '<a class="btn block" style="margin-top:6px;text-align:left" data-ext="1" target="_blank" rel="noopener" href="'+esc(r.u)+'">'+esc(r.n)+'</a>';}).join('')+'</div>':'')+'<div class="card"><h3 style="margin-top:0">Add another file to this session</h3><input id="nf_n" placeholder="Name, e.g. Set up on the pitch"><input id="nf_l" placeholder="Drive link" style="margin-top:6px"><button class="btn block" style="margin-top:8px" data-act="sessFileAdd">Add file</button></div>';
 return h;}
function vSession(){
 var p=planDraft(),b=S.settings.briefs||[];
 var h=(window.GUI?GUI.card():'')+intro('Pick a focus, add context, post the session to parents and make the brief for Claude.')+'<h2 style="margin:6px 0">Plan a session</h2><p class="small muted">Pick what you want to work on, add anything that helps, then make the brief. Shirt numbers only, no names.</p>';
 h+='<div class="card"><h3>Focus (pick one or two)</h3><div class="chips">'+FOCUS.map(function(f){return '<button class="chip'+(p.focus.indexOf(f)>-1?' on':'')+'" data-act="pfocus" data-v="'+esc(f)+'">'+esc(f)+'</button>';}).join('')+'</div>';
 h+='<label>FA four corners (optional)</label><div class="chips">'+CORNERS.map(function(f){return '<button class="chip'+(p.corner.indexOf(f)>-1?' on':'')+'" data-act="pcorner" data-v="'+f+'">'+f+'</button>';}).join('')+'</div></div>';
 h+='<div class="card"><h3>Session details</h3><div class="row"><div class="grow"><label style="margin-top:0">Date</label><input type="date" data-plan="date" value="'+esc(p.date)+'"></div><div style="width:110px"><label style="margin-top:0">Players</label><input type="number" min="4" max="20" data-plan="num" value="'+esc(p.num)+'"></div></div><label>Area</label><input data-plan="pitch" value="'+esc(p.pitch)+'"><label>Equipment</label><textarea data-plan="equip" style="min-height:70px">'+esc(p.equip)+'</textarea><label>Anything else to help the plan or research</label><textarea data-plan="ctx" placeholder="For example: we keep losing the ball under pressure at the back, two players back from injury, Deano wants to lead the main practice, wet night so no big goal">'+esc(p.ctx)+'</textarea></div>';
 h+=fmNeeds();h+=devCard();
 h+=vIdeas();
 h+=vPost();
 h+=vFamNotes();
 h+=vBdays();
 h+='<div class="row"><button class="btn pri grow" data-act="makeBrief">Make the brief</button></div>';
 if(view.brief)h+='<div class="card"><h3>Your brief</h3><textarea id="briefTxt" style="min-height:260px">'+esc(view.brief)+'</textarea><div class="row wrap2" style="margin-top:10px"><button class="btn grow" data-act="copyBrief">Copy</button><a class="btn grow" id="briefClaude" href="'+('https://claude.ai/new?q='+encodeURIComponent(view.brief.slice(0,5000)))+'" target="_blank" rel="noopener">Open in Claude</a></div><p class="small muted">Paste it into the Wigan Junior Latics Blues project in Claude, or send it to the club knowledge agent once that is connected.</p></div>';
 if(b.length)h+='<div class="card"><h3>Earlier briefs</h3><div class="list">'+b.map(function(x,i){return '<div class="it" data-act="openBrief" data-i="'+i+'"><div class="grow"><b>'+esc(niceDate(x.date))+'</b><div class="small muted">'+esc((x.focus||[]).join(', ')||'No focus set')+'</div></div></div>';}).join('')+'</div></div>';
 return h;
}


/* ---------- parents, answers, ask ---------- */
function posts(){return S.settings.posts||(S.settings.posts=[]);}
function ansFor(id){var o={};(view.answers||[]).forEach(function(r){if(r.postId===id)o[r.playerId]=r.answer;});return o;}
function ansSum(id){var a=ansFor(id),r={Y:[],N:[],M:[],none:[]};plist().forEach(function(p){var x=a[p.id];(r[x]||r.none).push(p);});return r;}
function attPoll(id){
 if(!id)return '';var r=ansSum(id),tot=r.Y.length+r.N.length+r.M.length+r.none.length||1;
 var row=function(lab,n,col){var pct=Math.round(100*n/tot);return '<div class="row"><div class="lab">'+lab+'</div><div class="track"><div class="fill" style="width:'+pct+'%;background:'+col+'"></div></div><div class="pct">'+n+' · '+pct+'%</div></div>';};
 return '<div class="tl-poll" aria-label="Attendance poll">'+row('Yes',r.Y.length,'#14532d')+row('No',r.N.length,'#7f1d33')+row('Maybe',r.M.length,'#6b4a0a')+row('Not answered',r.none.length,'#26407a')+'</div>';
}
function ansCard(id){
 if(!id)return '';var r=ansSum(id);
 var names=function(a){return a.length?a.map(function(p){return esc(shortName(p));}).join(', '):'None';};
 return attPoll(id)+'<p class="small"><b>Yes:</b> '+names(r.Y)+'</p><p class="small"><b>Maybe:</b> '+names(r.M)+'</p><p class="small"><b>No:</b> '+(r.N.length?r.N.map(function(p){var w=ansRow(id,p.id);return esc(shortName(p))+(w&&w.reason?' <i>('+esc(w.reason)+')</i>':'');}).join(', '):'None')+'</p><p class="small"><b>Not answered:</b> '+names(r.none)+'</p>';
}
function loadAnswers(quiet){return call('answers').then(function(d){view.answers=d.rows||[];if(!quiet)render(true);}).catch(function(){if(!quiet)toast('Could not load answers');});}
function savePost(status){
 var p=planDraft(),pd=p.post;if(!pd.id)pd.id=uid();var arr=posts(),o=arr.filter(function(x){return x.id===pd.id;})[0];if(!o){o={id:pd.id};arr.push(o);}
 o.type='training';o.date=p.date;o.time=pd.time;o.place=pd.place;o.title=pd.title||('Training: '+(p.focus.join(', ')||'Wednesday session'));o.why=wcClean(pd.why)+wcSent(o);o.bring=pd.bring;o.status=status;if(status==='published'&&!o.publishedAt)o.publishedAt=now();
 pd.status=status;S.settings.posts=arr.filter(function(x){return x.date>=isoDaysAgo(60);});touch('settings',S.settings);return sync(true).then(function(v){if(status==='published')famPush(o.title+', '+ukDay(o.date)+(o.time?' '+o.time:'')+'. Can you make it? Tap Yes or No in Touchline.').then(function(j){toast(pushTxt(j));}).catch(function(e){toast('Push: '+e.message);});return v;});
}
function wcData(s){var rc=s.rc||{};return {h:'This week we are working on '+String(rc.th||s.theme||'training').toLowerCase(),w:rc.pl||'',t:rc.home||'',c:rc.clip||'',th:rc.th||s.theme||'',k:(rc.out||[])[0]||'',hp:wcHp(rc.hp)};}
function wcHp(t){return String(t||'').split('\n').map(function(l){var m=l.split('|'),u=(m.length>1?m[m.length-1]:m[0]).trim(),ti=(m.length>1?m.slice(0,-1).join('|'):'').trim();if(!/^https:\/\/[^\s]+$/.test(u))return null;return {t:(ti||u.replace(/^https:\/\/(www\.)?/,'').slice(0,50)).slice(0,80),u:u};}).filter(Boolean).slice(0,6);}
function wcSent(o){return o&&o.wc?'\n\n[[wc:'+JSON.stringify(o.wc)+']]':'';}
function wcClean(t){return String(t||'').replace(/\n*\[\[wc:[\s\S]*?\]\]/g,'');}
function wcPublish(s){var p=planDraft();p.date=s.date;p=planDraft();var pd=p.post,rc=s.rc;pd.title='Training: '+(rc.th||s.title);pd.time=s.time||'20:00';pd.place=s.place||pd.place;pd.why=(rc.pl||'')+'\n\nYou will learn:\n'+(rc.out||[]).join('\n');
 return savePost('published').then(function(){var o=posts().filter(function(x){return x.id===pd.id;})[0];if(o){o.wc=wcData(s);o.why=wcClean(o.why)+wcSent(o);touch('settings',S.settings);return sync(true);}});}
function isoDaysAgo(n){var d=new Date(Date.now()-n*86400000);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function vPost(){
 var p=planDraft(),pd=p.post,pub=pd.status==='published';
 var h='<div class="card"><h3>This week for parents and players</h3><p class="small muted">Players and parents see this, plus a Yes, No or Maybe button. Never put names, scores or ability notes in it.</p>';
 h+='<label>Headline</label><input data-plan="post.title" value="'+esc(pd.title)+'" placeholder="Training: pressing and winning it back">';
 h+='<div class="row"><div class="grow"><label>Time</label><input data-plan="post.time" value="'+esc(pd.time)+'"></div><div class="grow"><label>Where</label><input data-plan="post.place" value="'+esc(pd.place)+'" placeholder="4G pitch"><div class="chips" style="margin-top:6px"><button class="chip" data-act="planPlace" data-v="'+esc(TRAINADDR)+'">Training ground</button><button class="chip" data-act="planPlace" data-v="'+esc(HOMEADDR)+'">Home ground</button></div></div></div>';
 h+='<label>Why we are doing it</label><textarea data-plan="post.why" placeholder="Two or three plain lines, for example: Saturday showed we lose the ball when a team presses us. This week we practise finding a free player quickly.">'+esc(pd.why)+'</textarea>';
 h+='<label>What to bring</label><input data-plan="post.bring" value="'+esc(pd.bring)+'">';
 h+='<div class="row wrap2" style="margin-top:12px"><button class="btn grow" data-act="draftWhy">Write the why for me</button></div>';
 h+='<div class="row wrap2" style="margin-top:8px"><button class="btn grow" data-act="postSave">Save draft</button><button class="btn pri grow" data-act="postPub">'+(pub?'Update and publish':'Publish')+'</button></div>';
 if(pub)h+='<p class="small" style="color:var(--good)">Published. Parents can see it now.</p><div class="row wrap2"><button class="btn grow" data-act="postUnpub">Take it down</button><button class="btn grow" data-act="printPost">Print or PDF</button></div>';
 h+='</div>';
 if(pub){h+='<div class="card"><h3>Who is coming</h3><div class="row wrap2"><button class="btn grow" data-act="loadAns">Refresh answers</button><button class="btn grow" data-act="useYes">Use Yes count</button></div>'+ansCard(pd.id)+'</div>';}
 return h;
}
function askCtx(){var p=planDraft();return 'Squad of '+plist().length+' players, one goalkeeper. '+(p.focus.length?'Current session focus: '+p.focus.join(', ')+'.':'')+(p.useDev!==false?' '+devBrief():'');}
var ASKEX=['What does playing in the half space mean?','Corner kick routines for U15s','A drill for pressing triggers','How do we stop losing the ball at the back?','Explain a 352 in plain words for the lads'];
function diagSVG(d){
 var o='<svg class="dg" viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg"><defs><marker id="ah" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0,0 L5,2.5 L0,5z" fill="#fff"/></marker></defs><rect width="100" height="70" fill="#1E6B3A"/><rect x="1" y="1" width="98" height="68" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width=".4"/>';
 function pts(a){return Array.isArray(a)?a.filter(function(q){return Array.isArray(q)&&isFinite(q[0])&&isFinite(q[1]);}):[];}
 pts(d.goals).forEach(function(q){o+='<rect x="'+(q[0]-3)+'" y="'+(q[1]-1)+'" width="6" height="2" fill="#fff"/>';});
 pts(d.cones).forEach(function(q){o+='<path d="M'+q[0]+','+(q[1]-1.6)+' l1.4,2.8 h-2.8z" fill="#FF8A1F"/>';});
 (Array.isArray(d.arrows)?d.arrows:[]).forEach(function(a){if(!Array.isArray(a)||a.length<4)return;var st=a[4]==='run'?' stroke-dasharray="2 1.5"':a[4]==='dribble'?' stroke-dasharray="0.6 1.2"':'';o+='<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+a[2]+'" y2="'+a[3]+'" stroke="#fff" stroke-width=".7"'+st+' marker-end="url(#ah)"/>';});
 pts(d.a).forEach(function(q){o+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2.3" fill="#3C6BDD" stroke="#fff" stroke-width=".4"/>';});
 pts(d.d).forEach(function(q){o+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2.3" fill="#FFB81C" stroke="#222" stroke-width=".4"/>';});
 pts(d.n).forEach(function(q){o+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="2.3" fill="#fff" stroke="#222" stroke-width=".4"/>';});
 pts(d.ball).forEach(function(q){o+='<circle cx="'+q[0]+'" cy="'+q[1]+'" r="1.1" fill="#fff" stroke="#000" stroke-width=".3"/>';});
 return o+'</svg><p class="small muted">Blue attackers, yellow defenders, white neutrals. Check the layout against the words.</p>';
}
function renderAns(t){var diag=null;t=String(t||'').replace(/```diagram\s*([\s\S]*?)```/,function(_,j){try{diag=JSON.parse(j);}catch(e){}return '';});
 return '<div class="ans">'+esc(t.trim()).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')+'</div>'+(diag?diagSVG(diag):'');}
function vAsk(){
 var h='<h2 style="margin:6px 0">Ask the coach</h2><p class="small muted">Ask about a term, a practice, set pieces, or ask for a drill and a diagram. It uses the web and answers as a UEFA Pro head of coaching, in our terms.</p>';
 h+='<div class="card"><textarea id="askq" placeholder="For example: what does playing in the half space mean, and give me a practice for it">'+esc(view.askq)+'</textarea><div class="row" style="margin-top:10px"><button class="btn pri grow" data-act="ask"'+(view.askBusy?' disabled':'')+'>'+(view.askBusy?'Thinking':'Ask')+'</button></div><div class="chips" style="margin-top:10px">'+ASKEX.map(function(x,i){return '<button class="chip" data-act="askex" data-i="'+i+'">'+esc(x)+'</button>';}).join('')+'</div></div>';
 if(view.askA)h+='<div class="card">'+renderAns(view.askA)+'<div class="row wrap2" style="margin-top:10px"><button class="btn grow" data-act="copyAns">Copy</button></div></div>';
 return h;
}
function fam(){return S.settings.fam||(S.settings.fam={tips:'',working:''});}
function vFamNotes(){var f=fam();
 return '<div class="card"><h3>Game day tips and what we are working on</h3><p class="small muted">Shown to every parent and player. Keep it short and positive. Personal objectives are set on each player in the Squad tab.</p><label>Game day tips</label><textarea data-fam="tips" placeholder="Eat two to three hours before. Drink water all day. Boots and shin pads in the bag the night before. Talk early and loud.">'+esc(f.tips)+'</textarea><label>What we have been working on</label><textarea data-fam="working" placeholder="This block: finding a free player quickly under pressure, and staying calm when we lose it.">'+esc(f.working)+'</textarea><div class="row" style="margin-top:10px"><button class="btn pri grow" data-act="famSave">Save and publish</button></div></div>';}
function bdays(){var t=new Date(),out=[];plist().forEach(function(p){if(!p.dob)return;var q=p.dob.split('-'),n=new Date(t.getFullYear(),+q[1]-1,+q[2]);if(n<new Date(t.getFullYear(),t.getMonth(),t.getDate()))n=new Date(t.getFullYear()+1,+q[1]-1,+q[2]);var d=Math.round((n-new Date(t.getFullYear(),t.getMonth(),t.getDate()))/86400000);if(d<=21)out.push({p:p,d:d,age:n.getFullYear()-(+q[0])});});out.sort(function(a,b){return a.d-b.d;});return out;}
function vBdays(){var b=bdays();if(!b.length)return '';return '<div class="card"><h3>Birthdays coming up</h3>'+b.map(function(x){return '<p class="small"><b>'+esc(shortName(x.p))+'</b> turns '+x.age+(x.d===0?' today':x.d===1?' tomorrow':' in '+x.d+' days')+'</p>';}).join('')+'<p class="small muted">Parents and players see a happy birthday message when they open their page that day.</p></div>';}
function vHowTo(){var V=[['01-tour','Tour of the coach tabs'],['02-match-day','Match day'],['03-training','Training'],['04-comms','Sending comms']];return '<details class="card" open><summary style="cursor:pointer;font-weight:700">How to videos (coaches only)</summary><p class="small muted">Short guides with sound and captions. Made with made-up players.</p>'+V.map(function(x){return '<p class="small" style="margin:12px 0 4px"><b>'+x[1]+'</b></p><video controls playsinline preload="none" style="width:100%;max-height:70vh;border-radius:10px;background:#000" poster="howto/'+x[0]+'.jpg?v=82"><source src="howto/'+x[0]+'.mp4?v=82" type="video/mp4"><track kind="captions" srclang="en-GB" label="English" src="howto/'+x[0]+'.vtt?v=82" default></video>';}).join('')+'</details>';}
function vHelp(){return '<div class="card"><h3>How to use Touchline</h3><p class="small"><b>Match tab:</b> make a match, post it to parents, pull in their answers, suggest a starting 11, then run the live match with the clock, subs and goals.</p><p class="small"><b>Squad tab:</b> tap a player to set positions, private notes, personal objectives for the lad and his parents, FAN number and birthday.</p><p class="small"><b>Plan tab:</b> choose a focus, write the why, publish the session for parents, then make the brief for Claude. Add game day tips and what we are working on.</p><p class="small"><b>Ask tab:</b> ask about a term, a drill or a set piece and get a diagram.</p><p class="small"><b>More tab:</b> parent and player codes, questions parents asked, role cards, sync and sign out.</p><p class="small"><b>Hub tab:</b> welcome message and reminders for the team home page, events (approve ones parents post), lift requests, phone alerts, pictures, calendar link and WhatsApp sharing.</p><p class="small"><b>Results:</b> tap Add result on the Match tab for games already played. Open a planned match to mark it postponed or set Man of the match.</p><p class="small muted">Everything saves on the phone first, then syncs when there is signal. Share the coach code only with Deano.</p></div>';}

function who(){return lsGet('tl.who')||'';}
function ideas(){return Object.keys(S.ideas||{}).map(function(k){return S.ideas[k];}).filter(function(i){return !i.deleted;}).sort(function(a,b){return (b.at||0)-(a.at||0);});}
function vIdeas(){
 var a=ideas(),pk=view.pick||(view.pick={}),n=Object.keys(pk).filter(function(k){return pk[k];}).length;
 var h='<div class="card"><h3>Ideas board (you and Deano)</h3><p class="small muted">Drop in a drill, a link or a thought. Either of you can pick some and have them built into one session.</p><button class="btn pri block" data-act="ideaNew">Add an idea</button>';
 if(a.length)h+='<div class="list" style="margin-top:10px">'+a.map(function(i){var on=pk[i.id];return '<div class="it"><button class="chip'+(on?' on':'')+'" data-act="ideaPick" data-id="'+i.id+'" style="margin-right:10px">'+(on?'Picked':'Pick')+'</button><div class="grow" data-act="ideaEdit" data-id="'+i.id+'"><b>'+esc(i.title)+'</b>'+(i.used?' <span class="tag good">Used</span>':'')+'<div class="small muted">'+esc(i.by||'')+(i.tags&&i.tags.length?' · '+esc(i.tags.join(', ')):'')+'</div>'+(i.notes?'<div class="small">'+esc(i.notes.slice(0,140))+'</div>':'')+(i.link?'<div class="small">'+esc(i.link.slice(0,60))+'</div>':'')+'</div></div>';}).join('')+'</div>';
 else h+='<p class="small muted" style="margin-top:10px">Nothing here yet.</p>';
 if(a.length)h+='<div class="row wrap2" style="margin-top:10px"><button class="btn pri grow" data-act="ideasBuild"'+(n?'':' disabled')+'>Build a session from '+(n||'the')+' picked</button></div>';
 return h+'</div>';
}
function ideaSheet(id){
 var o=id&&S.ideas[id]?S.ideas[id]:{id:'',title:'',link:'',notes:'',tags:[],by:who()};view.sheet={id:id||'',tags:(o.tags||[]).slice()};
 openSheet('<h2>'+(id?'Idea':'New idea')+'</h2><label style="margin-top:0">What is it</label><input id="itit" value="'+esc(o.title)+'" placeholder="For example: 4v4+2 rondo with a press trigger"><label>Link (optional)</label><input id="ilink" inputmode="url" value="'+esc(o.link||'')+'" placeholder="Paste a YouTube, FA or website link"><label>Notes, rules, why you like it</label><textarea id="inotes">'+esc(o.notes||'')+'</textarea><label>Theme</label><div class="chips" id="itags"></div><label>Your name</label><input id="iby" value="'+esc(o.by||who())+'" placeholder="Tim or Deano"><div class="row" style="margin-top:14px"><button class="btn pri grow" data-act="ideaSave">Save</button><button class="btn grow" data-act="closeSheet">Cancel</button></div>'+(id?'<p style="margin-top:12px"><button class="btn sm bad" data-act="ideaDel">Delete</button></p>':''));
 paintTags();
}
function paintTags(){var el=$('#itags');if(!el)return;var a=view.sheet.tags;el.innerHTML=FOCUS.map(function(f){return '<button class="chip'+(a.indexOf(f)>-1?' on':'')+'" data-act="ideaTag" data-v="'+esc(f)+'">'+esc(f)+'</button>';}).join('');}
function ideasPrompt(){
 var p=planDraft(),pk=ideas().filter(function(i){return view.pick&&view.pick[i.id];}),L=[];
 L.push('Build ONE session for Wednesday '+niceDate(p.date)+', 20:00 to 21:00, from the ideas below. Combine them into the project format: arrival activity, practice one, practice two (main theme), the game, review. Keep the best of each idea, drop or adapt what does not fit 60 minutes and one third of a 4G pitch, and say what you dropped and why. Give Deano a named practice to lead. Credit who suggested each idea and name any outside source.');
 L.push('Players expected: '+(p.num||'about 14')+'. Focus: '+(p.focus.join('; ')||'coach to suggest')+'.');
 if(p.ctx&&p.ctx.trim())L.push('Coach context: '+p.ctx.trim());
 if(p.useDev!==false){var dv=devBrief();if(dv)L.push(dv);}if(p.useMarks!==false){var fb=fmBrief();if(fb)L.push(fb);}
 L.push('');pk.forEach(function(i,n){L.push('Idea '+(n+1)+' from '+(i.by||'a coach')+': '+i.title+(i.link?' ('+i.link+')':'')+(i.notes?'. Notes: '+i.notes:'')+(i.tags&&i.tags.length?'. Theme: '+i.tags.join(', '):''));});
 return L.join('\n');
}

function vCodes(){
 var h='<div class="card" id="tl-codes"><h3>Parent and player codes</h3><p class="small muted">Each lad has a parent code and a player code. Each shows only his own Yes, No or Maybe, the This week post, and Ask. Send each code privately, never in a group chat.</p><div class="row wrap2"><button class="btn grow" data-act="famCodes">Show parent and player codes</button><button class="btn grow" data-act="showLog">Questions asked</button></div>';
 if(view.codes)h+='<div class="list" style="margin-top:10px">'+view.codes.map(function(c,i){return '<div class="it"><div class="grow"><b>'+esc(c.num||'')+' '+esc(c.name)+'</b><div class="small muted">Parent '+esc(c.code)+(c.pname?' ('+esc(c.pname)+')':'')+' · Player '+esc(c.pcode||'')+'</div><div class="row" style="margin-top:6px"><button class="btn sm grow" data-act="copyCode" data-i="'+i+'">Copy parent message</button><button class="btn sm grow" data-act="copyPCode" data-i="'+i+'">Copy player message</button></div><div class="row" style="margin-top:6px"><button class="btn sm grow" data-act="waCode" data-i="'+i+'">Send parent message on WhatsApp</button></div></div></div>';}).join('')+'</div>';
 if(view.log)h+='<div class="list" style="margin-top:10px">'+(view.log.length?view.log.map(function(r){return '<div class="it"><div class="grow"><div class="small muted">'+esc(r.who)+'</div>'+esc(r.q)+'</div></div>';}).join(''):'<p class="small muted">None yet</p>')+'</div>';
 return h+'</div>';
}
function suggestXI(m){
 var pool=availPlayers(m),st={};statsFor().forEach(function(r){st[r.p.id]=r;});
 var slots=slotsOf(m).slice(),lineup={},used={};
 slots.sort(function(a,b){return (a.pos==='GK'?0:1)-(b.pos==='GK'?0:1);});
 function isGK(p){return (p.pos||[]).indexOf('GK')>-1;}
 function pick(s,strict){var best=null,bs=-1e9;pool.forEach(function(p){if(used[p.id])return;
  if(strict){if(s.pos==='GK'&&!isGK(p))return;if(s.pos!=='GK'&&isGK(p)&&(p.pos||[]).length===1)return;}
  var r=st[p.id]||{start:0,mins:0},sc=fit(p,s.pos)*10-r.start*3-r.mins/600;if(sc>bs){bs=sc;best=p;}});return best;}
 slots.forEach(function(s){var b=pick(s,true);if(b){lineup[s.k]=b.id;used[b.id]=true;}});
 slots.forEach(function(s){if(lineup[s.k])return;var b=pick(s,false);if(b){lineup[s.k]=b.id;used[b.id]=true;}});
 return lineup;
}
function printHTML(h){var el=document.getElementById('pr');el.innerHTML=h;window.print();}

/* ---------- sheets ---------- */
function openSheet(html){$('#sheetin').innerHTML=html;$('#sheet').classList.add('on');}
function closeSheet(){$('#sheet').classList.remove('on');view.sheet=null;}

function encLink(u,n){var s='LINK:'+JSON.stringify({u:u,n:n});return 'data:image/jpeg;base64,'+btoa(unescape(encodeURIComponent(s)));}
function resSheet(id){
 var p=P(id);view.sheet={id:id,res:true};
 openSheet('<h2>Resources for '+esc((p.name||'').split(' ')[0])+'</h2><p class="small muted">Links, session ideas or pictures. He and his parents see these on their page.</p><div id="reslist" class="small muted">Loading</div><label>Add a link</label><input id="rtit" placeholder="Title, for example: Scanning drill"><input id="rurl" inputmode="url" placeholder="https://" style="margin-top:6px"><textarea id="rnote" placeholder="One line on why, or what to look for" style="min-height:60px;margin-top:6px"></textarea><button class="btn pri block" style="margin-top:8px" data-act="resAddLink">Save link</button><label>Or add a picture</label><input id="rimgt" placeholder="Title"><input id="rimg" type="file" accept="image/*" style="margin-top:6px"><button class="btn block" style="margin-top:8px" data-act="resAddImg">Save picture</button><div class="row" style="margin-top:14px"><button class="btn grow" data-act="closeSheet">Close</button></div>');
 resPaint(id);
}
function resPaint(id){call('res.list',{playerId:id}).then(function(d){var el=$('#reslist');if(!el)return;var t=d.titles||[];el.innerHTML=t.length?t.map(function(x){return '<div class="it"><div class="grow"><b>'+esc(x)+'</b></div><button class="btn sm bad" data-act="resDel" data-t="'+esc(x)+'">Remove</button></div>';}).join(''):'None yet.';}).catch(function(e){var el=$('#reslist');if(el)el.textContent='Could not load: '+e.message;});}
function resSave(id,title,url){if(!title){toast('Add a title');return;}toast('Saving');call('res.set',{playerId:id,title:title,dataUrl:url}).then(function(){toast('Saved');resSheet(id);}).catch(function(e){toast(e.message);});}
function imgToJpeg(file,cb){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){var w=im.width,h=im.height,s=Math.min(1,1400/Math.max(w,h)),q=0.8,c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);var u=c.toDataURL('image/jpeg',q);while(u.length>380000&&q>0.3){q-=0.1;u=c.toDataURL('image/jpeg',q);}cb(u);};im.src=fr.result;};fr.readAsDataURL(file);}
function playerSheet(id){
 var p=id&&P(id)?P(id):{id:'',num:'',name:'',pos:[],notes:'',active:true};view.sheet={id:id||'',pos:effPos(p).slice()};
 openSheet('<h2>'+(id?'Player':'New player')+'</h2>'+(id?coachPhotoBox(id,'Picture'):'')+'<div class="row"><div style="width:90px"><label style="margin-top:0">Number</label><input id="pn" type="number" value="'+esc(p.num)+'"></div><div class="grow"><label style="margin-top:0">Name</label><input id="pname" value="'+esc(p.name)+'"></div></div>'+(id?'<button class="btn pri block" data-act="profOpen" data-id="'+id+'" style="margin-bottom:6px">Profile, ratings and match day point</button>':'')+'<label>Positions he can play (first tap is his main one)</label><div class="chips" id="pchips"></div><label>Coach notes (private, only you and Deano)</label><textarea id="pnotes">'+esc(p.notes||'')+'</textarea><label>Personal objectives for him and his parents to see</label><textarea id="pobj" placeholder="Two or three short, positive lines. For example: Scan before you receive. Talk louder when you are on the ball.">'+esc(p.obj||'')+'</textarea><p class="small muted">Written for the player and parent to read. Say what to do, never compare him with anyone and never give ratings.</p><div class="row"><div class="grow"><label>Show objectives to him and his parents</label><select id="pobjon"><option value="0"'+(p.objOn?'':' selected')+'>Hidden</option><option value="1"'+(p.objOn?' selected':'')+'>Show</option></select></div></div><div class="row"><div class="grow"><label>Armband</label><select id="pcap"><option value=""'+(p.cap?'':' selected')+'>None</option><option value="C"'+(p.cap==='C'?' selected':'')+'>Captain</option><option value="VC"'+(p.cap==='VC'?' selected':'')+'>Vice captain</option></select></div></div><label>Honours (shown on his profile, one per line)</label><textarea id="phon" style="min-height:60px" placeholder="For example: Players Player of the Year 2025/26">'+esc(p.honours||'')+'</textarea><div class="row"><div class="grow"><label>FAN number</label><input id="pfan" inputmode="numeric" value="'+esc(p.fan||'')+'"></div><div class="grow"><label>Date of birth</label><input id="pdob" type="date" value="'+esc(p.dob||'')+'"></div></div><div class="row" style="margin-top:14px"><button class="btn pri grow" data-act="savePlayer">Save</button><button class="btn grow" data-act="closeSheet">Cancel</button></div>'+(id?'<p style="margin-top:12px"><button class="btn sm" data-act="resOpen">Resources for this player</button></p>':'')+(id?'<p style="margin-top:12px"><button class="btn sm bad" data-act="archivePlayer">'+(p.active===false?'Bring back to squad':'Archive player')+'</button></p>':''));
 paintChips();
}
function paintChips(){var el=$('#pchips');if(!el)return;var a=view.sheet.pos;el.innerHTML=POS.map(function(c){var i=a.indexOf(c);return '<button class="chip'+(i>-1?' on':'')+(i===0?' prim':'')+'" data-act="togPos" data-v="'+c+'">'+c+'</button>';}).join('');}
function pickSheet(m,k){
 var s=slotInfo(m,k),cur=m.lineup[k];view.sheet={slot:k};
 var list=availPlayers(m).map(function(p){return {p:p,f:fit(p,s.pos),inSlot:slotOfPlayer(m,p.id)};}).sort(function(a,b){if((a.p.id===cur)!==(b.p.id===cur))return a.p.id===cur?-1:1;if(!!a.inSlot!==!!b.inSlot)return a.inSlot?1:-1;return b.f-a.f;});
 openSheet('<h2>'+k+'</h2><p class="small muted">'+esc(role(s.pos))+'</p><div class="list">'+list.map(function(x){return '<div class="it" data-act="pick" data-id="'+x.p.id+'"><span class="num">'+esc(x.p.num||'')+'</span><div class="grow"><b>'+esc(x.p.name)+'</b><div class="small muted">'+((x.p.pos||[]).join(', ')||'no positions set')+(x.p.id===cur?' · here now':(x.inSlot?' · now at '+x.inSlot:''))+'</div></div>'+fitTag(x.f)+'</div>';}).join('')+'</div><div class="row" style="margin-top:12px">'+(cur?'<button class="btn grow" data-act="clearSlot">Clear position</button>':'')+'<button class="btn grow" data-act="closeSheet">Close</button></div>');
}
function subSheet(m){
 var off=P(sel.off),on=P(sel.on),t=msec(m),slot=slotOfPlayer(m,sel.off),s=slotInfo(m,slot),f=fit(on,s.pos);
 var warn='',last=(m.stints[on.id]||[]).slice(-1)[0];
 if(everOn(m,on.id)){warn='<div class="banner" style="background:#5a1a2a;border-color:#a33;color:#ffd4dc">'+esc(shortName(on))+' has already been on. He played '+Math.round(mins(m,on.id,t)/60)+' min and came off at '+Math.floor(last.out/60)+"'.</div>";}
 var others=slotsOf(m).filter(function(x){return x.k!==slot&&m.lineup[x.k]&&m.lineup[x.k]!==sel.off&&fit(on,x.pos)>=3;}).map(function(x){return x.k;});
 openSheet('<h2>Confirm change</h2><p><span class="tag bad">Off</span> <b>'+esc(off.name)+'</b> · '+Math.round(mins(m,off.id,t)/60)+' min played</p><p><span class="tag good">On</span> <b>'+esc(on.name)+'</b> · '+Math.round(mins(m,on.id,t)/60)+' min played</p>'+warn+'<p>Going into <b>'+slot+'</b> '+fitTag(f)+'</p><p class="small muted">'+esc(shortName(on))+' usually plays: '+((on.pos||[]).join(', ')||'not set')+'.'+(f<3&&others.length?' Natural for him on the pitch: '+others.join(', ')+'.':'')+'</p><p class="small muted">'+esc(role(s.pos))+'</p><div class="row" style="margin-top:12px"><button class="btn pri grow" data-act="confirmSub">Make the change</button><button class="btn grow" data-act="cancelSel">Cancel</button></div>');
}
function goalSheet(m,step,scorer){
 var on=Object.keys(m.lineup).map(function(k){return P(m.lineup[k]);}).filter(Boolean);view.sheet={goal:step,scorer:scorer};
 if(step===1)openSheet('<h2>Who scored?</h2><div class="chips">'+on.map(function(p){return '<button class="chip" data-act="scorer" data-id="'+p.id+'">'+esc(p.num||'')+' '+esc(shortName(p))+'</button>';}).join('')+'<button class="chip" data-act="scorer" data-id="og">Own goal</button></div><p style="margin-top:12px"><button class="btn grow" data-act="closeSheet">Cancel</button></p>');
 else openSheet('<h2>Assist?</h2><div class="chips">'+on.filter(function(p){return p.id!==scorer;}).map(function(p){return '<button class="chip" data-act="assister" data-id="'+p.id+'">'+esc(p.num||'')+' '+esc(shortName(p))+'</button>';}).join('')+'<button class="chip on" data-act="assister" data-id="">No assist</button></div>');
}
function noteSheet(m,type){
 var all=availPlayers(m);view.sheet={note:type};
 openSheet('<h2>'+(type==='card'?'Card':(type==='ga'?'Goal against':'Note'))+'</h2>'+(type==='ga'?'':'<label>Player (optional)</label><select id="nplayer"><option value="">Team</option>'+all.map(function(p){return '<option value="'+p.id+'">'+esc(p.num||'')+' '+esc(p.name)+'</option>';}).join('')+'</select>')+(type==='card'?'<label>Card</label><select id="ntext"><option>Yellow card</option><option>Red card</option></select>':'<label>'+(type==='ga'?'How did it happen? (optional)':'Note')+'</label><textarea id="ntext" placeholder="Quick note"></textarea>')+'<div class="row" style="margin-top:12px"><button class="btn pri grow" data-act="saveNote">Save</button><button class="btn grow" data-act="closeSheet">Cancel</button></div>');
}

/* ---------- actions ---------- */
function cur(){return view.mid?M(view.mid):null;}
function saveM(m){touch('match',m);}
var ACT={
 sessReady:function(){var sr=sessReadyInfo(isoToday());if(!sr){toast('No session ready today');return;}view.tab='hub';try{setMid(null);}catch(e){}render();setTimeout(function(){var el=$('#pat');if(!el){toast('Open Comms to send');return;}el.value=sr.msg;try{el.dispatchEvent(new Event('input',{bubbles:true}));}catch(e){}el.scrollIntoView({block:'center'});try{el.focus({preventScroll:true});}catch(e){}toast('Check the words, then press Send. Nothing has gone yet.');},60);},
 sessShare:function(){var sr=sessReadyInfo(isoToday());if(sr)sh117Text(sr.msg+'\n'+sr.url);},
 openVoice:function(d){view.tab='hub';try{setMid(null);}catch(e){}render();var id=d&&d.id;setTimeout(function(){var el=(id&&document.getElementById('vq_'+id))||document.getElementById('tl-voice');if(el)el.scrollIntoView({block:'start'});},80);},
 todoPlan:function(){var T=todoSt(),k=weekKey(isoToday());if(T.plan[k])delete T.plan[k];else T.plan[k]=who()||'Coach';touch('settings',S.settings);render(true);},
 todoRef:function(){var T=todoSt(),k=isoToday().slice(0,7);if(T.ref[k])delete T.ref[k];else T.ref[k]=who()||'Coach';touch('settings',S.settings);toast(T.ref[k]?'Ref fees ticked off for this month':'Back on the list');render(true);},
 todoForumAdd:function(){var t=(($('#tf_t')||{}).value||'').trim(),n=(($('#tf_n')||{}).value||'').trim(),w=($('#tf_w')||{}).value||'Both';if(t.length<3){toast('Add a short title first');return;}var T=todoSt();T.forum.push({id:'f'+Date.now().toString(36),t:t.slice(0,80),n:n.slice(0,300),who:w,at:new Date().toISOString(),by:who()||'',done:false});touch('settings',S.settings);toast('Added to Things to do');render(true);},
 todoForumDone:function(d){var T=todoSt();T.forum.forEach(function(x){if(x.id===d.id){x.done=true;x.doneAt=new Date().toISOString();}});T.forum=T.forum.filter(function(x){return !x.done||x.doneAt>new Date(Date.now()-60*864e5).toISOString();});touch('settings',S.settings);render(true);},
 todoForumShare:function(d){var x=todoSt().forum.filter(function(y){return y.id===d.id;})[0];if(x)waShare('Managers forum, for '+x.who+': '+x.t+(x.n?'\n'+x.n:''));},
wcHpAdd:function(d){if(!window.RD){try{resPre();}catch(e){}toast('Loading the library. Tap again in a moment.');return;}var rs=runSess();if(!rs||!rs.rc)return;var ur=sessUser(rs.id);if(!ur.rc)return;var L=resList(),have=String(ur.rc.hp||''),add=[];(S.settings.short||[]).forEach(function(k){var r=L.filter(function(x){return resKey(x)===k;})[0];if(r&&/^https:\/\//.test(r.v||'')&&have.indexOf(r.v)<0)add.push(r.t.replace(/\|/g,' ')+' | '+r.v);});if(!add.length){toast('No public links on your shortlist');return;}ur.rc.hp=(have?have+'\n':'')+add.join('\n');touch('settings',S.settings);render(true);toast('Added '+add.length);},
anPick:function(d){view.an=Number(d.i);render(true);},resGo:function(){resPaint2();},resMore:function(){view.rm=(view.rm||30)+30;resPaint2();},resTile:function(d){var f=resF();f.tp=+d.i;f.q='';view.rm=30;resSaveF();render(true);},resSrcT:function(d){var f=resF();f.src=+d.i;view.rm=30;resSaveF();render(true);},resQ:function(d){var f=resF();f.q=d.q;view.rm=30;resSaveF();render(true);},resAllB:function(){view.rall=1;view.rm=30;render(true);},resHome:function(){var f=resF();f.tp=-1;f.src=-1;f.ty='';f.q='';f.fav=0;view.rall=0;resSaveF();render(true);},resFil:function(){resFilSheet();},resSet:function(d){var f=resF(),v=d.v;f[d.f]=(d.f==='tp'||d.f==='src')?+v:(d.f==='ag'&&/^[0-9]$/.test(v)?+v:v);view.rm=30;resSaveF();resFilSheet();resPaint2();},resX:function(d){var f=resF();if(d.f==='ag')f.ag='all';else if(d.f==='tp'||d.f==='src')f[d.f]=-1;else if(d.f==='ty')f.ty='';else f[d.f]=0;resSaveF();render(true);},resClrAll:function(){view.rf={ag:'all',tp:-1,src:-1,ty:'',sort:'rel',q:''};resSaveF();resFilSheet();resPaint2();},resItem:function(d){resItemSheet(d.k);},favTog:function(d){var r=resByKey(d.k);if(favHas(d.k)){if(favRows(d.k).some(function(x){return x.note;})&&!confirm('Remove this favourite and its notes for both coaches?'))return;favOp({t:'del',key:d.k});}else favOp({t:'set',key:d.k,title:r?r.t:'',note:'',who:favMe()});if(d.sh)resItemSheet(d.k);resPaint2();},favNoteSave:function(d){var r=resByKey(d.k),n=(($('#favnote')||{}).value||'').trim().slice(0,300);favOp({t:'set',key:d.k,title:r?r.t:'',note:n,who:favMe()});toast(favSt().ok?'Saved':'Saved on this device');resItemSheet(d.k);resPaint2();},resStar:function(d){var a=S.settings.short||(S.settings.short=[]),i=a.indexOf(d.k);if(i>-1)a.splice(i,1);else a.push(d.k);touch('settings',S.settings);if(d.sh)resItemSheet(d.k);if(document.getElementById('resout'))resPaint2();else render(true);},resClear:function(){S.settings.short=[];touch('settings',S.settings);render(true);},resCopy:function(){var L=resList(),t='Session brief: practices we want to use\n'+(S.settings.short||[]).map(function(k){var r=L.filter(function(x){return resKey(x)===k;})[0];return r?'- '+r.t+' ('+RSRC[r.s]+', '+window.RA[r.a]+')':'';}).filter(Boolean).join('\n');try{navigator.clipboard.writeText(t);toast('Copied');}catch(e){toast('Could not copy');}},
sbStep:function(d){view.sbs=Number(d.i);render(true);window.scrollTo(0,0);},sbTopic:function(d){var b=sb();b.topic=Number(d.i);b.intro='';b.weeks.forEach(function(w){w.s={};w.i={};});touch('settings',S.settings);render(true);},sbIdea:function(d){var b=sb();b.free=d.v;b.intro='';touch('settings',S.settings);render(true);},sbFmt:function(d){var b=sb();b.fmt=Number(d.i);b.week=0;touch('settings',S.settings);render(true);},sbMins:function(d){var b=sb();b.mins=Number(d.i);touch('settings',S.settings);render(true);},sbNext:function(d){var b=sb();b.next=Number(d.i);touch('settings',S.settings);render(true);},sbWeek:function(d){var b=sb();b.week=Number(d.i);render(true);},
sbBlock:function(d){var b=sb();sbApplyBlock(b,d.id);b.weeks.forEach(function(w,i){sbSlots(w).forEach(function(sl){sbFill(b,i,sl[0],false);});});view.sbs=3;touch('settings',S.settings);render(true);window.scrollTo(0,0);toast('Six week block built');},sbSplit:function(){var b=sb(),w=b.weeks[b.week];w.split=!w.split;if(w.split){w.lead.s1='Tim';w.lead.s1b='Deano';w.lead.s2='Tim';w.lead.s2b='Deano';}else{delete w.s.s1b;delete w.s.s2b;w.lead.s1=w.lead.s1==='Tim'?'Deano':w.lead.s1;}touch('settings',S.settings);render(true);},sbAuto:function(){var b=sb();sbSlots(b.weeks[b.week]).forEach(function(s){sbFill(b,b.week,s[0],false);});touch('settings',S.settings);render(true);},sbAutoAll:function(){var b=sb();b.weeks.forEach(function(w,i){sbSlots(w).forEach(function(s){sbFill(b,i,s[0],false);});});touch('settings',S.settings);render(true);toast('Done');},
sbKeep:function(d){var b=sb(),it=b.weeks[b.week].s[d.s];if(it){it.keep=!it.keep;touch('settings',S.settings);render(true);}},sbAgain:function(d){var b=sb();sbFill(b,b.week,d.s,true);touch('settings',S.settings);render(true);},
sbPickOpen:function(d){view.sbp=view.sbp===d.s?null:d.s;view.sbq='';render(true);},sbSearch:function(){view.sbq=(($('#sbq')||{}).value||'').trim();render(true);},
sbUse:function(d){var b=sb(),r=resList().filter(function(x){return resKey(x)===d.k;})[0];if(!r)return;b.weeks[b.week].s[d.s]={k:'r',t:r.t,src:RSRC[r.s],age:window.RA[r.a],u:r.v||('https://drive.google.com/drive/search?q='+encodeURIComponent(r.t)),keep:true};view.sbp=null;touch('settings',S.settings);render(true);},
sbOwn:function(d){var t=(($('#sbown')||{}).value||'').trim();if(t.length<3){toast('Type your idea first');return;}var b=sb();b.weeks[b.week].s[d.s]={k:'o',t:t.slice(0,120),src:'Our own idea',u:'https://touchline.cipher-training.co.uk/coach/',keep:true};view.sbp=null;touch('settings',S.settings);render(true);},
sbPdf:function(){var b=sb();toast('Making the PDF');sbPdf(sbRecord(b,b.week)).then(function(){toast('PDF saved');}).catch(function(e){toast(e.message);});},
sbSave:function(){var b=sb();sbRecord(b,b.week);sync();toast('Saved to the session library');},sbSaveAll:function(){var b=sb();b.weeks.forEach(function(w,i){if(sbItems(b,i).length)sbRecord(b,i);});sync();toast('Block saved to the session library');},
sbShare:function(){var b=sb(),r=sbRecord(b,b.week);if(!r.plan.length){toast('Choose at least one practice first');return;}sbPublish(r).then(function(){view.sbShared=true;toast('Shared to parents and players');render(true);});},
sbWssp:function(){var b=sb(),w=b.weeks[b.week],u=prompt('Paste the Sport Session Planner link for this whole week. Leave empty to remove it.',sbWS(b,b.week)||'');if(u===null)return;u=u.trim();if(u&&!/^https:\/\//.test(u)){toast('That does not look like a link');return;}w.wssp=u;touch('settings',S.settings);render(true);},sbSsp:function(d){var b=sb(),it=b.weeks[b.week].s[d.s];if(!it)return;var u=prompt('Paste the Sport Session Planner share link for this practice. Leave empty to remove it.',it.ssp||'');if(u===null)return;u=u.trim();if(u&&!/^https:\/\//.test(u)){toast('That does not look like a link');return;}it.ssp=u;touch('settings',S.settings);render(true);},sbGrp:function(){var b=sb();b.gs=(b.gs||0)+1;touch('settings',S.settings);render(true);},sbAlertP:function(){var b=sb(),ii=b.intro?{intro:b.intro}:sbIntro(b),m='Training '+niceDate(sbDate(b,b.week))+': '+sbTheme(b)+'. '+ii.intro;fetch('https://touchline-push.wardyboy11.workers.dev/send',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({code:CODE,title:'Wigan Junior Latics U15 Blues',body:m.slice(0,180),url:'/parents.html',aud:'players'})}).then(function(r){return r.json();}).then(function(j){toast(j.ok?pushTxt(j):'Not sent');}).catch(function(){toast('Not sent');});},sbAlert:function(){var b=sb(),m='Training plan is up for '+niceDate(sbDate(b,b.week))+': '+sbTheme(b)+'. Have a look in the app.';fetch('https://touchline-push.wardyboy11.workers.dev/send',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({code:CODE,title:'Wigan Junior Latics U15 Blues',body:m.slice(0,180),url:'/parents.html'})}).then(function(r){return r.json();}).then(function(j){toast(j.ok?pushTxt(j):'Not sent');}).catch(function(){toast('Not sent');});},
sbLibPdf:function(d){var r=sessAll().filter(function(x){return x.id===d.id;})[0];if(!r)return;toast('Making the PDF');sbPdf(r).then(function(){toast('PDF saved');}).catch(function(e){toast(e.message);});},
sbLibShare:function(d){var r=sessAll().filter(function(x){return x.id===d.id;})[0];if(!r)return;if(!confirm('Share this session to parents and players?'))return;sbPublish(r).then(function(){toast('Shared to parents and players');});},
xTopic:function(d){view.xk=Number(d.i);view.xg=false;view.xc=null;render(true);},xTag:function(d){view.xg=true;view.xc=null;render(true);},igTag:function(d){view.igg=true;view.ic=null;render(true);},xPlay:function(d){view.xc=d.id;render(true);},igTopic:function(d){view.ik=Number(d.i);view.igg=false;view.ic=null;render(true);},igPlay:function(d){view.ic=d.id;render(true);},libTopic:function(d){view.lk=Number(d.i);view.lc=null;render(true);},
 libPlay:function(d){view.lc=Number(d.i);render(true);},
 libAdd:function(){var u=($('#lb_u').value||'').trim(),n=($('#lb_n').value||'').trim()||'Clip',m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);if(!m){toast('Use a YouTube link');return;}var L=libAll(),t=L[view.lk||0];var x=S.settings.libx=S.settings.libx||[];x.push({k:t.k,id:m[1],n:n});touch('settings',S.settings);render(true);},
 libDel:function(d){S.settings.libx=(S.settings.libx||[]).filter(function(x){return x.id!==d.id;});touch('settings',S.settings);view.lc=null;render(true);},
anPick:function(d){anStop();anS.id=d.id;anS.i=0;render(true);},
 anPlay:function(){if(anS.play){anStop();return;}anS.play=true;$('#an_pp').textContent='Pause';var a=anOf(anS.id);if(anS.i>=a.steps.length-1)anShow(0,true);setTimeout(function(){anS.tm=setTimeout(anTick,300);},50);},
 anVoice:function(){anS.voice=!anS.voice;if(!anS.voice)sayStop();else say('Voice on.');render(true);},
 anScript:function(){anStop();var a=anOf(anS.id);if(a&&a.script)say(a.script);},
 anNext:function(){anStop();anShow(anS.i+1);},
 anPrev:function(){anStop();anShow(anS.i-1);},
 anRestart:function(){anStop();anShow(0,true);},
todaySess:function(d){view.tm='run';view.tab='sess';view.mid=null;ACT.sessOpen(d);},
 sessOpen:function(d){anS.id=null;view.sid=d.id;view.sf=0;view.sv=null;render();window.scrollTo(0,0);},
 planOpen:function(d){driveView(d.id,d.n,false);},
 planRetry:function(d){var el=document.querySelector('.planhost[data-pid="'+d.id+'"]');if(el){el.innerHTML='<p class="muted">Loading the plan...</p>';}delete PLANS[d.id];planInit();},
 sessBack:function(){view.sid=null;render();},
 sessFile:function(d){view.sf=Number(d.i);render(true);},
 sessVid:function(d){view.sv=Number(d.i);render(true);},
 sessAdd:function(){var t=($('#ns_t').value||'').trim(),dt=$('#ns_d').value,l=$('#ns_l').value,id=driveId(l);if(!t||!dt){toast('Add a date and title');return;}var sid='u'+dt.replace(/-/g,'')+now().toString(36),r=sessUser(sid);r.date=dt;r.title=t;r.block=($('#ns_b').value||'').trim();if(id)r.files.push({n:'Session plan',id:id});S.settings.sessions=S.settings.sessions;touch('settings',S.settings);view.sid=sid;view.sf=0;render();},
 sessFileAdd:function(){var id=driveId($('#nf_l').value),n=($('#nf_n').value||'').trim()||'File';if(!id){toast('Paste a Drive file link');return;}var r=sessUser(view.sid);if(!r.date){var b=sessAll().filter(function(x){return x.id===view.sid;})[0];r.date=b.date;r.title=b.title;}r.files.push({n:n,id:id});touch('settings',S.settings);render(true);},
 sessVidAdd:function(){var u=($('#nv_u').value||'').trim(),n=($('#nv_n').value||'').trim()||'Clip';if(!vidEmbed(u)){toast('Use a YouTube, Vimeo or Drive video link');return;}var r=sessUser(view.sid);if(!r.date){var b=sessAll().filter(function(x){return x.id===view.sid;})[0];r.date=b.date;r.title=b.title;}r.videos.push({n:n,u:u});touch('settings',S.settings);view.sv=sessAll().filter(function(x){return x.id===view.sid;})[0].videos.length-1;render(true);},
 sessVidDel:function(d){var all=sessAll().filter(function(x){return x.id===view.sid;})[0],v=all.videos[Number(d.i)],r=sessUser(view.sid);r.videos=r.videos.filter(function(x){return x.u!==v.u;});if(!r.date){r.date=all.date;r.title=all.title;}touch('settings',S.settings);view.sv=null;render(true);},
 ideaNew:function(){ideaSheet('');},
 ideaEdit:function(d){ideaSheet(d.id);},
 ideaTag:function(d){var a=view.sheet.tags,i=a.indexOf(d.v);if(i>-1)a.splice(i,1);else a.push(d.v);paintTags();},
 ideaSave:function(){var t=$('#itit').value.trim();if(!t){toast('Say what it is');return;}var id=view.sheet.id,o=id&&S.ideas[id]?S.ideas[id]:{id:uid(),at:now()};o.title=t;o.link=$('#ilink').value.trim();o.notes=$('#inotes').value.trim().slice(0,1500);o.tags=view.sheet.tags.slice();o.by=$('#iby').value.trim();lsSet('tl.who',o.by);S.ideas[o.id]=o;touch('idea',o);closeSheet();render(true);},
 ideaDel:function(){var o=S.ideas[view.sheet.id];if(o&&confirm('Delete this idea?')){o.deleted=true;touch('idea',o);}closeSheet();render(true);},
 ideaPick:function(d){view.pick=view.pick||{};view.pick[d.id]=!view.pick[d.id];render(true);},
 ideasBuild:function(){var txt=ideasPrompt();view.askq=txt;view.askA='';view.askBusy=true;view.tab='ask';render();window.scrollTo(0,0);var used=ideas().filter(function(i){return view.pick&&view.pick[i.id];});
  call('ask',{q:txt,ctx:askCtx()}).then(function(d){view.askBusy=false;view.askA=d.text;used.forEach(function(i){i.used=true;touch('idea',i);});view.pick={};render(true);}).catch(function(e){view.askBusy=false;view.askA='Could not build it: '+e.message+'. Your picked ideas are still saved.';render(true);});},
 famSave:function(){touch('settings',S.settings);sync(true).then(function(){toast('Saved for parents');});},
 ask:function(){var q=($('#askq')||{}).value||'';if(q.trim().length<3){toast('Type your question first');return;}view.askq=q;view.askBusy=true;render(true);call('ask',{q:q,ctx:askCtx()}).then(function(d){view.askBusy=false;view.askA=d.text;render(true);}).catch(function(e){view.askBusy=false;view.askA='Could not answer: '+e.message;render(true);});},
 askex:function(d){view.askq=ASKEX[Number(d.i)];render(true);},
 copyAns:function(){var t=view.askA||'';if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('Copied');});},
 draftWhy:function(){var p=planDraft();var q='Write two or three short plain lines for parents and players explaining why we are working on '+(p.focus.join(' and ')||'this theme')+' at training this week. No jargon, no names, no scores. Start with what we noticed, then what we will practise.';toast('Writing');call('ask',{q:q,ctx:askCtx()}).then(function(d){p.post.why=String(d.text).replace(/```[\s\S]*?```/g,'').trim().slice(0,600);touch('settings',S.settings);render(true);}).catch(function(e){toast('Could not write it');});},
 postSave:function(){savePost('draft').then(function(){toast('Draft saved');render(true);});},
 postPub:function(){var p=planDraft();if(!p.post.why||p.post.why.trim().length<10){toast('Add the why first');return;}savePost('published').then(function(){toast('Published');render(true);loadAnswers(true).then(function(){render(true);});});},
 postUnpub:function(){savePost('draft').then(function(){toast('Taken down');render(true);});},
 loadAns:function(){loadAnswers().then(function(){toast('Updated');});},
 useYes:function(){var p=planDraft(),r=ansSum(p.post.id);p.num=String(r.Y.length+r.M.length);touch('settings',S.settings);toast('Session set for '+p.num+' players (Yes and Maybe)');render(true);},
 printPost:function(){var p=planDraft(),pd=p.post;printHTML('<h1>'+esc(pd.title||'Training')+'</h1><p><b>'+esc(niceDate(p.date))+'</b> '+esc(pd.time)+' '+esc(pd.place)+'</p><h2>Why we are doing it</h2><p>'+esc(pd.why).replace(/\n/g,'<br>')+'</p><h2>Bring</h2><p>'+esc(pd.bring)+'</p><p>Wigan Junior Latics U15 Blues</p>');},
 matchPost:function(){var m=cur();var id=m.postId||(m.postId=uid());var arr=posts(),o=arr.filter(function(x){return x.id===id;})[0];if(!o){o={id:id};arr.push(o);}
  o.type='match';o.date=m.date;o.time=m.ko;o.place=m.addr||m.venue||(m.ha==='H'?'Home':'Away');o.title='Match '+(m.ha==='A'?'at ':'v ')+(m.opp||'opponent');o.why='';o.bring=kitBring(m);o.status='published';o.publishedAt=now();
  S.settings.posts=arr;touch('settings',S.settings);saveM(m);sync(true).then(function(){toast('Posted');render(true);famPush(gameMsg(m).replace(/https:\/\/\S+/,'').trim()).then(function(j){toast(pushTxt(j));}).catch(function(e){toast(e.message);});});},
 matchUnpost:function(){var m=cur(),o=posts().filter(function(x){return x.id===m.postId;})[0];if(o){o.status='draft';touch('settings',S.settings);}sync(true).then(function(){render(true);});},
 matchAns:function(){var m=cur();loadAnswers(true).then(function(){var r=ansSum(m.postId);r.Y.forEach(function(p){if(!ccRec(p.id))m.avail[p.id]=true;});r.N.forEach(function(p){m.avail[p.id]=false;var k=slotOfPlayer(m,p.id);if(k)delete m.lineup[k];});saveM(m);toast('Yes '+r.Y.length+', No '+r.N.length+', Maybe '+r.M.length+', waiting '+r.none.length);render(true);});},
 suggest:function(){var m=cur();m.lineup=suggestXI(m);saveM(m);toast('Suggested from who is in, positions and minutes so far. Change anything.');render(true);},
 rcFill:function(){var m=cur();m.rc=m.rc||{pub:false,cards:{}};m.rc.cards={};slotsOf(m).forEach(function(s){var pid=m.lineup[s.k],p=pid&&P(pid);if(p&&p.num)m.rc.cards[String(p.num)]=rcDef(s.pos);});saveM(m);render(true);toast('Reset');},
 rcPub:function(){var m=cur();m.rc={pub:true,at:now(),by:who()||'Coach',cards:rcRead(m)};saveM(m);var st=$('#rcst');if(st)st.textContent='Saving';sync(true).then(function(){toast('Published');render(true);fetch('https://touchline-push.wardyboy11.workers.dev/send',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({code:CODE,title:'Wigan Junior Latics U15 Blues',body:'Your position for the next game is in the app. Have a look before the game.',url:'/family.html'})}).catch(function(){});});},
 rcDown:function(){var m=cur();if(m.rc)m.rc.pub=false;saveM(m);sync(true).then(function(){toast('Taken down');render(true);});},
 fmPull:function(){loadFm(true);toast('Pulling in player marks');},
 fmTog:function(){var p=planDraft();p.useMarks=(p.useMarks===false);touch('settings',S.settings);render(true);},
 fmConfirm:function(){var n=0,ps=plist();if(!confirm('Give each player up to three work ons from their lowest marks? They see the words, never the scores. You can change it any time.'))return;
  ps.forEach(function(p){var l=fmPlayer(p).filter(function(x){return x.v<4;}).slice(0,3);if(!l.length){if(p.workon){p.workon.pub=false;touch('player',p);}return;}p.workon={pub:true,at:now(),by:who()||'Coach',items:l.map(function(x){return {k:x.k,txt:FMTIP[x.k].split('.')[0]+'.'};})};touch('player',p);n++;});
  S.settings.workonAt=now();touch('settings',S.settings);sync(true).then(function(){toast('Work ons published for '+n+' players');render(true);});},
 pqOk:function(d){call('photo.q.ok',{id:d.id}).then(function(){PQ.at=0;pqLoad(true);toast('Approved');}).catch(function(e){toast(e.message||'Not done');});},
 pqNo:function(d){if(!confirm('Reject this photo?'))return;call('photo.q.no',{id:d.id}).then(function(){PQ.at=0;pqLoad(true);toast('Rejected');}).catch(function(e){toast(e.message||'Not done');});},
 printXI:function(){var m=cur(),rows=slotsOf(m).map(function(s){var pid=m.lineup[s.k],p=pid&&P(pid);return '<tr><td>'+s.k+'</td><td>'+(p?esc((p.num||'')+' '+p.name):'')+'</td></tr>';}).join('');var b=benchOf(m).map(function(p){return esc((p.num||'')+' '+p.name);}).join(', ');
  printHTML('<h1>Team sheet: '+(m.ha==='A'?'at ':'v ')+esc(m.opp||'opponent')+'</h1><p>'+esc(niceDate(m.date))+', kick off '+esc(m.ko)+'. Formation '+esc(m.formation)+'</p><table><tr><th>Position</th><th>Player</th></tr>'+rows+'</table><p><b>Subs:</b> '+(b||'none')+'</p><p>For coaches only.</p>');},
 voteToggle:function(d){var v=vt(),k=d.k,c=v[k];if(c.open){c.open=false;}else{c.open=true;c.label=d.label||'';if(k==='motm')c.matchId=d.key;else c.season=c.season||('s'+new Date().getFullYear());}touch('settings',S.settings);toast(c.open?'Voting is open to parents':'Voting closed');render(true);},
 saveCoachVote:function(d,b){var sel=[].slice.call(b.parentNode.querySelectorAll('select.cb')).map(function(x){return x.value;});var need=d.kind==='motm'?1:3;if(sel.length!==need||sel.some(function(x){return !x;})||new Set(sel).size!==need){toast(need===1?'Pick one player':'Pick three different players');return;}call('vote.coach',{kind:d.kind,key:d.key,picks:sel}).then(function(){toast('Coaches vote saved');return call('votes');}).then(function(r){view.votes=r.rows||[];render(true);}).catch(function(e){toast(e.message);});},
 loadVotes:function(){call('votes').then(function(d){view.votes=d.rows||[];render(true);}).catch(function(e){toast(e.message);});},
 copySummary:function(){var el=$('#sumTxt');function done(){toast('Copied. Paste into WhatsApp.');}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(el.value).then(done,function(){el.select();document.execCommand('copy');done();});}else{el.select();document.execCommand('copy');done();}},
 famCodes:function(){call('fam.codes').then(function(d){view.codes=d.rows;render(true);}).catch(function(e){toast(e.message);});},
 showLog:function(){call('asklog').then(function(d){view.log=d.rows;render(true);}).catch(function(e){toast(e.message);});},
 msgOf:function(c,kind){var f=String(c.name).split(' ')[0],inst=' To put it on your phone: iPhone, open the link in Safari, tap Share, then Add to Home Screen. Android, open the link in Chrome, tap the three dots, then Install app.';if(kind==='p')return 'Hi '+f+', it is Tim from Wigan Junior Latics U15 Blues. This is your own player page.\nLink: https://touchline.cipher-training.co.uk/parents\nYour player code: '+c.pcode+'\n'+inst.trim()+'\nYou can say if you are in for training and matches, see your objectives and the resources we send you, and use the Ask box for football questions. Keep your code to yourself. Tim';return 'Hi, it is Tim from Wigan Junior Latics U15 Blues. This is the team page for '+f+'.\nLink: https://touchline.cipher-training.co.uk/parents\nYour parent code: '+c.code+'\n'+inst.trim()+'\nIt shows the session for the week, lets you say if '+f+' is in, has lifts, news and the fixtures, and an Ask box for football questions. Please keep the code private. Tim';},
 copyPCode:function(d){var t=ACT.msgOf(view.codes[Number(d.i)],'p');if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('Message copied. Send it privately.');});},
 copyCode:function(d){var t=ACT.msgOf(view.codes[Number(d.i)],'a');if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('Message copied. Paste it privately.');});},
 waCode:function(d){window.open('https://wa.me/?text='+encodeURIComponent(ACT.msgOf(view.codes[Number(d.i)],'a')),'_blank');},
 waPCode:function(d){window.open('https://wa.me/?text='+encodeURIComponent(ACT.msgOf(view.codes[Number(d.i)],'p')),'_blank');},
 pfocus:function(d){var p=planDraft(),i=p.focus.indexOf(d.v);if(i>-1)p.focus.splice(i,1);else p.focus.push(d.v);touch('settings',S.settings);render(true);},
 pcorner:function(d){var p=planDraft(),i=p.corner.indexOf(d.v);if(i>-1)p.corner.splice(i,1);else p.corner.push(d.v);touch('settings',S.settings);render(true);},
 makeBrief:function(){var p=planDraft();view.brief=buildBrief();var b=S.settings.briefs||[];b.unshift({at:now(),date:p.date,focus:p.focus.slice(),text:view.brief});S.settings.briefs=b.slice(0,8);touch('settings',S.settings);render(true);setTimeout(function(){var el=$('#briefTxt');if(el)el.scrollIntoView({behavior:'smooth',block:'center'});},50);},
 openBrief:function(d){view.brief=S.settings.briefs[Number(d.i)].text;render(true);},
 copyBrief:function(){var t=($('#briefTxt')||{}).value||view.brief||'';function done(){toast('Copied');}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,function(){$('#briefTxt').select();document.execCommand('copy');done();});}else{$('#briefTxt').select();document.execCommand('copy');done();}},

 helpDone:function(d){call('hub.help.done',{id:d.id}).then(function(){view.hub.help=(view.hub.help||[]).filter(function(x){return x.id!==d.id;});render(true);toast('Done');}).catch(function(){toast('Could not update');});},
 runPick:function(d){view.rid=d.id||null;view.rcAn=false;render(true);},
 runAn:function(){view.rcAn=!view.rcAn;render(true);},
 runFull:function(d){view.tm='run';view.tab='sess';ACT.sessOpen(d);},
 sbRunMake:function(){var b=sb(),r=sbRecord(b,b.week);r.rc=sbRunCard(b,b.week);touch('settings',S.settings);sync();view.tm='run';view.tab='run';view.rid=r.id;view.rcAn=false;render();window.scrollTo(0,0);toast('Run card ready');},
 wcPost:function(d){var s=sessAll().filter(function(x){return x.id===d.id;})[0];if(!s||!s.rc)return;if(!confirm('Post this week to parents and players? Shirt numbers only.'))return;wcPublish(s).then(function(){toast('Posted');render(true);});},
 wcDown:function(d){var s=sessAll().filter(function(x){return x.id===d.id;})[0],o=s&&wcPost(s);if(!o)return;if(!confirm('Take the weekly card down?'))return;delete o.wc;o.why=wcClean(o.why);o.status='draft';touch('settings',S.settings);sync(true);toast('Taken down');render(true);},
 tmode:function(d){view.tm=d.v;if(d.v==='run')view.rid=null;view.tab=d.v==='run'?'run':TM[d.v].l[0][0];setMid(null);render();},
 tab:function(d){if(d.v==='match'&&!d.list){var mt=mdToday();if(mt){view.tab='match';view.tm=null;closeSheet();ACT.openMatch({id:mt.id});return;}}if(d.v==='train'){var L=trainLanding();view.tm=L.m;d.v=L.t;}else if(d.m)view.tm=d.m;else if(grpOf(d.v)!=='train')view.tm=null;view.tab=d.v;setMid(null);closeSheet();render();},
 login:function(){var v=$('#code').value.trim();if(!v)return;/* r116: a parent or player code typed on the coach login (the main web address opens here) now opens the family page, instead of 'That code did not work'. It is checked with who.am.i first, so a family code never counts towards the coach lockout. */if(/^[A-HJKMNP-Z2-9]{6}$/.test(v.toUpperCase().replace(/[^A-Z0-9]/g,''))&&!ACT.login._ok){var el=$('#lerr');el.textContent='Checking';fetch(API,{method:'POST',body:JSON.stringify({code:v,action:'who.am.i'}),headers:{'Content-Type':'text/plain;charset=utf-8'},redirect:'follow'}).then(function(r){return r.json();}).then(function(j){var ro=j&&j.ok&&j.data&&j.data.role;if(ro==='parent'||ro==='player'){lsSet(CKEY,'');try{localStorage.setItem('fam.code',v);localStorage.removeItem('fam.cache');}catch(x){}el.textContent='That is your '+ro+' code. Opening your page.';location.href='../parents.html';return;}if(ro==='coach'){ACT.login._ok=1;try{ACT.login();}finally{ACT.login._ok=0;}return;}el.textContent=(j&&j.error)||'That code did not work.';}).catch(function(e){el.textContent=/Failed to fetch|NetworkError/i.test(e.message)?'No signal. Try again.':e.message;});return;}CODE=v;lsSet(CKEY,v);$('#lerr').textContent='Checking';S.lastSync=0;call('sync',{docs:[],since:0}).then(function(d){d.docs.forEach(function(r){try{var o=JSON.parse(r.json);if(r.kind==='player')S.players[r.id]=o;else if(r.kind==='match')S.matches[r.id]=o;else if(r.kind==='idea')S.ideas[r.id]=o;else applySettings(o);}catch(e){}});S.lastSync=d.serverTime;persist();try{var mt=mdToday();if(mt){view.tab='match';setMid(mt.id);lsSet('tl.mdOpen',isoToday());}}catch(x){}render();}).catch(function(e){CODE='';lsSet(CKEY,'');var el=$('#lerr');if(el)el.textContent=/Failed to fetch|NetworkError/i.test(e.message)?'No signal. Try again.':e.message;});},
 logout:function(){if(Object.keys(S.dirty).length&&!confirm('Some changes have not synced yet. Sign out anyway?'))return;try{indexedDB.deleteDatabase('tl.pdf');}catch(e){}FAP={};try{if(SQP.url)URL.revokeObjectURL(SQP.url);}catch(e){}SQP={id:"",url:"",blob:null,busy:0,err:"",doc:null,docId:""};PV={ct:null,sq:null,busy:0,err:'',ld:0};emClear();ccClear();view.gl=null;view.pv=null;CODE='';lsSet(CKEY,'');S=blank();persist();render();},
 sync:function(){sync(true);},
 vtFromMatch:function(d){view.vt={name:'',id:d.id};setMid(null);view.tab='hub';render();window.scrollTo(0,0);},
 rfSave:function(d){var n=($('#rfn')||{}).value.trim();if(!n){toast('Add a name');return;}var a=refsList(),o=d.id&&a.filter(function(r){return r.id===d.id;})[0];if(!o){o={id:uid(),at:Date.now()};a.push(o);}o.name=n.slice(0,60);o.role=($('#rfr').value||'').trim().slice(0,80);o.phone=($('#rfp').value||'').trim().slice(0,24);o.email=($('#rfe').value||'').trim().slice(0,80);o.notes=($('#rfno').value||'').trim().slice(0,400);S.settings.refs=a;view.rfEdit='';touch('settings',S.settings);toast('Saved');render(true);},
 rfEdit:function(d){view.rfEdit=d.id;render(true);window.scrollTo(0,document.body.scrollHeight);},
 rfCancel:function(){view.rfEdit='';render(true);},
 rfDel:function(d){S.settings.refs=(S.settings.refs||[]).filter(function(r){return r.id!==d.id;});touch('settings',S.settings);render(true);},
 vtSave:function(){var tp=$('#vttpl');if(!tp||tp.value.indexOf('[LINK]')<0){toast('Keep [LINK] in the wording');return;}S.settings.vtTpl=tp.value.slice(0,900);touch('settings',S.settings);toast('Saved for both of us');},
 vtWa:function(){window.open('https://wa.me/?text='+encodeURIComponent(vtMsg()),'_blank');},
 vtCopy:function(){var t=vtMsg();if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(function(){toast('Copied');});}else{toast('Copy not available here');}},
 shAdd:function(){var t=($('#shpaste')||{}).value;if(shPush(t,'Pasted'))render(true);else toast('Paste a message first');},
 shDel:function(d){S.settings.shared=(S.settings.shared||[]).filter(function(x){return x.id!==d.id;});touch('settings',S.settings);render(true);},
 evPlace:function(d){var e=document.getElementById('evp');if(e)e.value=d.v;},
 planPlace:function(d){planDraft().post.place=d.v;touch('settings',S.settings);render(true);},
 newMatch:function(){var m=newMatch();S.matches[m.id]=m;touch('match',m);setMid(m.id);render();window.scrollTo(0,0);},
 fairSet:function(d){var f=S.settings.fair=S.settings.fair||{},c=fairCfg();f[d.k]=Math.min(d.k==='pct'?90:10,Math.max(d.k==='pct'?10:1,c[d.k]+(+d.d)));touch('settings',S.settings);render(true);},headSet:function(d){var all=headAll(),o=all[d.sid]||(all[d.sid]={date:d.date,d:{}});o.date=d.date;var cur=Number(o.d[d.slot])||0,i=HEAD_STEPS.indexOf(cur);o.d[d.slot]=HEAD_STEPS[(i+1)%HEAD_STEPS.length];touch('settings',S.settings);render(true);},pvRefresh:function(){pvLoad(true);render(true);},pvErase:function(d){if(!confirm('Erase the family app data for this child? This cannot be undone. Squad registration stays.'))return;call('datareq.erase',{id:d.id}).then(function(r){toast('Erased '+(r.removed||0)+' entries');pvLoad(true);}).catch(function(e){toast(e.message);});},pvClose:function(d){call('datareq.close',{id:d.id,note:'Closed by a coach'}).then(function(){toast('Closed');pvLoad(true);}).catch(function(e){toast(e.message);});},glRefresh:function(){glLoadC(true);render(true);},glAgree:function(d){call('goals.decide',{id:d.id,act:'agree'}).then(function(){toast('Agreed');glLoadC(true);}).catch(function(e){toast(e.message);});},glEdit:function(d){var g=glGoal(d.id);if(!g)return;openSheet('<h2>Goal</h2><p class="small muted">Change the words if they need tightening, then agree. Or say no kindly and give a reason they will read.</p><label>Words</label><textarea id="glt" maxlength="140">'+esc(g.txt)+'</textarea><label>Note to the player (optional)</label><input id="gln" maxlength="140" placeholder="For example: great idea, let us start smaller"><button class="btn pri block" style="margin-top:10px" data-act="glSheet" data-id="'+d.id+'" data-a="agree">Agree with these words</button><button class="btn block" style="margin-top:8px" data-act="glSheet" data-id="'+d.id+'" data-a="decline">Decline with this note</button><button class="btn block" style="margin-top:8px" data-act="cancelSel">Cancel</button>');},glSheet:function(d){call('goals.decide',{id:d.id,act:d.a,txt:$('#glt').value,note:$('#gln').value}).then(function(){closeSheet();toast(d.a==='agree'?'Agreed':'Declined');glLoadC(true);}).catch(function(e){toast(e.message);});},ccOpen:function(d){ccSheet(d.m?cur():null);},ccPick:function(d){ccSheet(d.m?cur():null,d.id);},ccGo:function(d){var m=d.m?cur():null;ccStart(d.id,!!m);closeSheet();render(true);toast('Logged. Replace him now if you are playing.');},ccVoid:function(d){var c=ccGet();c.rows=c.rows.filter(function(r){return r.id!==d.id;});c.gone=(c.gone||[]).concat([d.id]);ccSet(c);ccSync(true);render(true);},emRefresh:function(){emLoad(true);render(true);},faPick:function(d){view.fam=d.id;render(true);},mtab:function(d){view.mtab=d.v;render();window.scrollTo(0,0);},
 openFA:function(d){setMid(d.id);view.mtab='fa';sel={off:null,on:null,mode:'sub'};render();window.scrollTo(0,0);},
 faShowApp:function(){view.faApp=true;render(true);},faRemove:function(){var m=faMatch();if(!m||!confirm('Remove the team sheet PDF from this phone?'))return;faDel('m:'+m.id).then(function(){if(FAP[m.id])URL.revokeObjectURL(FAP[m.id]);FAP[m.id]=null;view.faApp=false;render(true);});},
 printFA:function(){ACT.sqpFs();},
 goLive:function(d){var m=S.matches[d.id];if(!m)return;if(m.status==='plan'){startM(m);saveM(m);}setMid(d.id);view.mtab='plan';sel={off:null,on:null,mode:'sub'};render();window.scrollTo(0,0);},
 mdSheet:function(){view.mdsh=!view.mdsh;render(true);},
 openMatch:function(d){view.mtab='plan';setMid(d.id);sel={off:null,on:null,mode:'sub'};render();window.scrollTo(0,0);},
 back:function(){view.mtab='plan';setMid(null);render();},
 delMatch:function(){var m=cur();if(!confirm('Delete this match for good?'))return;m.deleted=true;touch('match',m);setMid(null);render();toast('Deleted');},
 avail:function(d){var m=cur();if(ccRec(d.id)){toast('Not available. Head injury plan is open.');return;}m.avail[d.id]=m.avail[d.id]===false?true:false;var k=slotOfPlayer(m,d.id);if(m.avail[d.id]===false&&k)delete m.lineup[k];saveM(m);render(true);},
 slot:function(d){pickSheet(cur(),d.k);},
 pick:function(d){var m=cur(),k=view.sheet.slot,old=slotOfPlayer(m,d.id),prev=m.lineup[k];if(old)delete m.lineup[old];if(old&&prev)m.lineup[old]=prev;m.lineup[k]=d.id;saveM(m);closeSheet();render(true);},
 clearSlot:function(){var m=cur();delete m.lineup[view.sheet.slot];saveM(m);closeSheet();render(true);},
 closeSheet:function(){closeSheet();},
 resOpen:function(d){resSheet(view.sheet.id);},
 resAddLink:function(){var t=$('#rtit').value.trim(),u=$('#rurl').value.trim();if(!/^https?:\/\//.test(u)){toast('Link must start with https://');return;}resSave(view.sheet.id,t,encLink(u,$('#rnote').value.trim().slice(0,200)));},
 resAddImg:function(){var t=$('#rimgt').value.trim(),f=$('#rimg').files[0];if(!f){toast('Choose a picture');return;}if(!t){toast('Add a title');return;}var id=view.sheet.id;imgToJpeg(f,function(u){resSave(id,t,u);});},
 resDel:function(d){var id=view.sheet.id;call('res.del',{playerId:id,title:d.t}).then(function(){toast('Removed');resPaint(id);}).catch(function(e){toast(e.message);});},

 start:function(){var m=cur(),n=Object.keys(m.lineup).length;if(n<11&&!confirm('Only '+n+' players in the line up. Start anyway?'))return;startM(m);saveM(m);render();window.scrollTo(0,0);},
 pause:function(){var m=cur();pause(m);saveM(m);render(true);},
 resume:function(){var m=cur();resume(m);saveM(m);render(true);},
 ht:function(){var m=cur();pause(m);m.status='ht';m.events.push({id:uid(),t:msec(m),type:'ht'});saveM(m);render(true);},
 second:function(){var m=cur();m.status='live';m.period=2;resume(m);m.events.push({id:uid(),t:msec(m),type:'second'});saveM(m);render(true);},
 full:function(){if(!confirm('End the match now?'))return;var m=cur();finish(m);saveM(m);sel={off:null,on:null,mode:'sub'};render();window.scrollTo(0,0);},
 packTog:function(d){var s=view.pack=view.pack||{};s[d.k]=!s[d.k];render(true);},
 packGo:function(){var s=view.pack||{},L=packItems().filter(function(x){return s[x.k];});if(!L.length){toast('Tick something first');return;}
  var pl=plist(),w=document.createElement('div');w.className='r81m';w.id='pack-sheet';w.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:flex-end;justify-content:center';
  w.innerHTML='<div class="card" style="max-width:520px;width:100%;max-height:85vh;overflow:auto;margin:0"><h2>Send the pack</h2><p class="small muted">Goes into the player feed in Touchline. Players see it on their profile, parents on the same page. No messages, no WhatsApp.</p>'+L.map(function(x,i){return '<div class="it" style="cursor:default;flex-wrap:wrap"><div class="grow small"><b>'+esc(x.t)+'</b> <span class="muted">'+esc(x.g)+'</span>'+(x.scout?'<textarea data-pki="'+i+'" rows="4" style="margin-top:6px">'+esc(x.note)+'</textarea><span class="muted">Check every line. Take out anything you would not say to the whole squad.</span>':'')+'</div></div>';}).join('')+'<label class="small" style="display:flex;gap:6px;align-items:center;margin-top:8px"><input type="checkbox" id="pk_all" checked style="width:auto;min-height:0"> Whole squad</label><div id="pk_pl" class="chips">'+pl.map(function(p){return '<button class="chip" data-pid="'+esc(p.id)+'">#'+esc(String(p.num||'?'))+' '+esc(shortName(p))+'</button>';}).join('')+'</div><div style="display:flex;gap:8px;margin-top:8px"><button class="btn pri" id="pk_go">Send</button><button class="btn sec" id="pk_x">Cancel</button></div></div>';
  document.body.appendChild(w);
  w.addEventListener('click',function(e){var c=e.target.closest('[data-pid]');if(c){c.classList.toggle('on');w.querySelector('#pk_all').checked=false;return;}if(e.target.id==='pk_x'||e.target===w){w.remove();return;}
   if(e.target.id!=='pk_go')return;var all=w.querySelector('#pk_all').checked,ids=[].map.call(w.querySelectorAll('[data-pid].on'),function(b){return b.getAttribute('data-pid');});
   if(!all&&!ids.length){toast('Pick a player or the whole squad');return;}
   L.forEach(function(x,i){var ta=w.querySelector('[data-pki="'+i+'"]');if(ta)x.note=ta.value.trim();});
   e.target.disabled=true;var ok=0;L.reduce(function(p,x){return p.then(function(){return call('feed.send',{all:all,pids:ids,item:{t:x.t,u:x.u||'',kind:x.kind,note:(x.note||'').slice(0,600)}}).then(function(){ok++;});});},Promise.resolve()).then(function(){w.remove();view.pack={};toast('Sent '+ok+' to '+(all?'the whole squad':ids.length+' player profile'+(ids.length===1?'':'s')));render(true);}).catch(function(er){e.target.disabled=false;toast((ok?ok+' sent. ':'')+(/fetch|network/i.test(er.message)?'No signal. Try again when you have signal.':er.message));});});},
 ttlEdit:function(d){view.ttl={k:d.k,id:d.id};openSheet('<h2>Edit title</h2><p class="small muted">Families see the new title. Keep children\'s names out of it.</p><input id="ttl_in" maxlength="80" value="'+esc(d.t||'')+'"><div class="row wrap2" style="margin-top:10px"><button class="btn pri grow" data-act="ttlSave">Save title</button><button class="btn grow" data-act="closeSheet">Cancel</button></div>');setTimeout(function(){var i=$('#ttl_in');if(i)i.focus();},50);},
 ttlSave:function(){var x=view.ttl,t=(($('#ttl_in')||{}).value||'').trim();if(!x)return;if(t.length<3){toast('Give it a title of 3 letters or more');return;}
  var apply=function(){var L=x.k==='clip'?(view.hub.clips||[]):(view.hub.media||[]);L.forEach(function(r){if(r.id===x.id)r.title=t;});};
  ttlSend(x.k,x.id,t).then(function(){var o=ttlQ();delete o[x.k+':'+x.id];ttlQSet(o);apply();closeSheet();toast('Title saved');render(true);}).catch(function(e){var o=ttlQ();o[x.k+':'+x.id]=t;ttlQSet(o);closeSheet();toast(/unknown/i.test(e.message)?'Saved on this phone. Families see it once the backend update is in.':'No signal. Saved on this phone and tried again later.');render(true);});},
 cmtSet:function(d){call('cmt.set',{id:d.id,status:d.st}).then(function(){cmtRows().forEach(function(r){if(r.id===d.id)r.status=d.st;});lsSet('tl.cmts',JSON.stringify(view.cmts));toast(d.st==='removed'?'Removed':'Put back');render(true);}).catch(function(e){toast(/fetch|network/i.test(e.message)?'No signal. Try again when you have signal.':e.message);});},
 cmtDel:function(d){if(!confirm('Delete this comment for good?'))return;call('cmt.del',{id:d.id}).then(function(){view.cmts=cmtRows().filter(function(r){return r.id!==d.id;});lsSet('tl.cmts',JSON.stringify(view.cmts));toast('Deleted');render(true);}).catch(function(e){toast(/fetch|network/i.test(e.message)?'No signal. Try again when you have signal.':e.message);});},
 prevqToggle:function(){var e=document.getElementById('c-prevq');if(!e)return;e.open=!e.open;view.prevq=e.open;},
 mdUse:function(d){var m=cur(),o=((view.mdOpts||{})[d.w]||[])[+d.i];if(!m||!o)return;view.mdPick={w:d.w,ch:o.ch};
  openSheet('<h2>Make these changes?</h2>'+o.ch.map(function(x){return '<p><span class="tag bad">Off</span> <b>'+esc(shortName(P(x.off)))+'</b> &nbsp; <span class="tag good">On</span> <b>'+esc(shortName(P(x.on)))+'</b> at '+esc(x.slot)+'</p>';}).join('')+'<p class="small muted">Check with the referee first. Nothing changes until you tap Yes.</p><div class="row wrap2"><button class="btn pri grow" data-act="mdDoIt">Yes</button><button class="btn grow" data-act="closeSheet">Cancel</button></div>');},
 mdYes:function(d){var m=cur(),o=((view.mdOpts||{})[d.w]||[])[+d.i];if(!m||!o||!o.ch.length)return;var n=mdDo(m,o.ch,d.w);toast(n?(n===1?'Change made. Minutes updated.':n+' changes made. Minutes updated.'):'Nothing changed. The players have moved since.');render(true);},
 mdDoIt:function(){var m=cur(),pk=view.mdPick;if(!m||!pk)return;var n=mdDo(m,pk.ch,pk.w);view.mdPick=null;closeSheet();toast(n?(n===1?'1 change made':n+' changes made'):'Nothing changed. The players have moved since.');render(true);},
 mdSkip:function(d){var m=cur();if(!m)return;(m.subw=m.subw||{})[d.w]='skip';saveM(m);render(true);},
 mdQ:function(){view.mdqOpen=true;render(true);setTimeout(function(){var e=document.getElementById('md-q');if(e)e.scrollIntoView({block:'start',behavior:'smooth'});},50);},
 mdQToggle:function(){var e=document.getElementById('md-q');if(!e)return;e.open=!e.open;view.mdqOpen=e.open;},
 mdqP:function(d){var m=cur();if(!m)return;var q=m.mdq=m.mdq||{},p=q.p=q.p||{};if(p[d.id]&&p[d.id].v===d.v)delete p[d.id];else p[d.id]={v:d.v,t:Math.floor(msec(m)/60)};view.mdqOpen=true;saveM(m);render(true);},
 mdqO:function(d){var m=cur();if(!m)return;var q=m.mdq=m.mdq||{},o=q.o=q.o||{};if(o[d.v])delete o[d.v];else{o[d.v]=Math.floor(msec(m)/60)||1;if(d.v==='us')delete o.top;if(d.v==='top')delete o.us;}view.mdqOpen=true;saveM(m);render(true);},
 dismissWin:function(){var m=cur();m.lastWin=Math.floor(msec(m)/(S.settings.subEvery*60));saveM(m);render(true);},
 mode:function(d){sel={off:null,on:null,mode:d.v};render(true);},
 pslot:function(d){var m=cur(),pid=m.lineup[d.k];if(!pid)return;
  if(sel.mode==='swap'){if(!sel.off){sel.off=pid;render(true);return;}if(sel.off===pid){sel.off=null;render(true);return;}var k1=slotOfPlayer(m,sel.off);doSwap(m,k1,d.k);sel.off=null;saveM(m);render(true);toast('Positions swapped');return;}
  sel.off=sel.off===pid?null:pid;if(sel.off&&sel.on){subSheet(m);}render(true);},
 bench:function(d){var m=cur();if(sel.mode==='swap')return;sel.on=sel.on===d.id?null:d.id;if(sel.off&&sel.on){subSheet(m);}render(true);},
 confirmSub:function(){var m=cur();doSub(m,sel.off,sel.on);sel.off=null;sel.on=null;m.lastWin=Math.floor(msec(m)/(S.settings.subEvery*60));saveM(m);closeSheet();render(true);toast('Change made');},
 cancelSel:function(){sel.off=null;sel.on=null;closeSheet();render(true);},
 goal:function(){goalSheet(cur(),1);},
 scorer:function(d){goalSheet(cur(),2,d.id);},
 assister:function(d){var m=cur();var sc=view.sheet.scorer;addEv(m,{type:'goal',pid:sc==='og'?'':sc,aid:d.id||''});saveM(m);closeSheet();render(true);toast('Goal recorded');},
 ga:function(){noteSheet(cur(),'ga');},
 card:function(){noteSheet(cur(),'card');},
 note:function(){noteSheet(cur(),'note');},
 saveNote:function(){var m=cur(),type=view.sheet.note,pl=$('#nplayer'),tx=$('#ntext');addEv(m,{type:type==='ga'?'ga':type,pid:pl?pl.value:'',text:tx?tx.value:''});saveM(m);closeSheet();render(true);},
 undo:function(){var m=cur(),e=m.events[m.events.length-1];if(!e||e.type==='ko')return;if(e.type==='sub'){if(!confirm('Undo the last change? Minutes will be corrected.'))return;var on=m.stints[e.pid],a=on.pop();if(!on.length)delete m.stints[e.pid];var off=m.stints[e.aid];off[off.length-1].out=null;m.lineup[e.slot]=e.aid;}
  else if(e.type==='swap'){toast('Swap again to undo it');return;}
  m.events.pop();saveM(m);render(true);},


 clPlay:function(d){clipPlay(d.id,view.hub.cpt);},
 clSet:function(d){call('clip.set',{id:d.id,status:d.s}).then(function(){toast(d.s==='live'?'Published':'Hidden');loadHub(true);}).catch(function(e){toast(e.message);});},
 clDel:function(d){if(!confirm('Delete this clip for good?'))return;call('clip.del',{id:d.id}).then(function(x){return fetch(CLIPW+'/u/'+d.id+'?t='+x.up,{method:'DELETE'}).catch(function(){});}).then(function(){toast('Deleted');loadHub(true);}).catch(function(e){toast(e.message);});},
 mdShirt:function(d){var m=view.mdsel=view.mdsel||{},a=m[d.id]=m[d.id]||[],i=a.indexOf(d.n);if(i>-1)a.splice(i,1);else a.push(d.n);render(true);},mdSet:function(d){call('media.set',{id:d.id,status:d.s,shirts:((view.mdsel&&view.mdsel[d.id])||[]).join(',')}).then(function(){toast(d.s==='published'?'Approved':'Removed');loadHub(true);}).catch(function(e){toast(e.message);});},
 mdLink:function(){call('media.save',{kind:'link',title:$('#mdt').value,link:$('#mdl').value,who:'Coaches'}).then(function(){toast('Added');loadHub(true);}).catch(function(e){toast(e.message);});},
ctPaste:function(){var t=(($('#ctbulk')||{}).value||'').split('\n'),cs=(S.settings.contacts=S.settings.contacts||[]),n=0;t.forEach(function(l){l=l.replace(/^[\s*\-\u2022]+/,'').replace(/\[([^\]]+)\]\([^)]*\)/g,'$1').trim();if(l.length<5)return;var em=(l.match(/[\w.+-]+@[\w-]+\.[\w.-]+/)||[''])[0],ph=(l.match(/(\+?\d[\d ]{9,}\d)/)||[''])[0].trim(),i=l.indexOf(':'),role=i>0&&i<45?l.slice(0,i).trim():'',rest=(i>0&&i<45?l.slice(i+1):l),nm=rest.replace(/\(.*$/,'').replace(em,'').replace(ph,'').replace(/Email:?|Phone:?/gi,'').replace(/\s+/g,' ').trim();if(!nm||(!em&&!ph))return;if(cs.some(function(c){return c.n===nm&&c.r===role;}))return;cs.push({id:uid(),n:nm.slice(0,60),r:role.slice(0,60),e:em.slice(0,80),p:ph.slice(0,30)});n++;});if(!n){toast('Could not find any new people');return;}touch('settings',S.settings);sync();render(true);toast('Added '+n);},
 ctAdd:function(){var n=$('#ctn').value.trim(),e=$('#cte').value.trim();if(!n||(!e&&!$('#ctp').value.trim())){toast('Add a name and an email or phone');return;}(S.settings.contacts=S.settings.contacts||[]).push({id:uid(),n:n.slice(0,60),r:$('#ctr').value.trim().slice(0,60),e:e.slice(0,80),p:$('#ctp').value.trim().slice(0,30)});touch('settings',S.settings);sync();render(true);toast('Added');},
 ctDel:function(d){S.settings.contacts=(S.settings.contacts||[]).filter(function(c){return c.id!==d.id;});touch('settings',S.settings);render(true);},
newsSubs:function(){news().unshift({id:uid(),t:'Subs reminder for the U15s Blues: pay on TeamFeePay and pick U15s Blues',d:''});touch('settings',S.settings);sync(true).then(function(){return famPush('Subs reminder for the U15s Blues: pay on TeamFeePay and pick U15s Blues');}).then(function(j){toast('Added. '+pushTxt(j));}).catch(function(e){toast('Added. Push: '+e.message);});render(true);},news100:function(){news().unshift({id:uid(),t:'Join the Wigan Junior Latics 100 Club: £3 a month, monthly cash draw',d:''});touch('settings',S.settings);sync(true).then(function(){return famPush('Join the Wigan Junior Latics 100 Club: £3 a month, monthly cash draw');}).then(function(j){toast('Added. '+pushTxt(j));}).catch(function(e){toast('Added. Push: '+e.message);});render(true);},waSubs:function(){waShare('Subs reminder for the U15s Blues. Please pay through TeamFeePay and pick U15s Blues when it asks for the team: https://app.teamfeepay.com/s/bUWW7Chcsw Thank you. Tim and Deano');},wa100:function(){waShare('Wigan Junior Latics 100 Club. £3 a month gets you into a monthly cash prize draw, and half of everything raised goes back into the club for kit, pitches and equipment. Please share it with family, friends and work colleagues. Join here: https://app.teamfeepay.com/5590/fundraisers/prize_draw_campaigns/4407');},
 newsAdd:function(){var t=($('#newst')||{}).value||'';t=t.trim();if(t.length<3){toast('Type the reminder first');return;}news().unshift({id:uid(),t:t.slice(0,160),d:($('#newsd')||{}).value||''});touch('settings',S.settings);sync(true).then(function(){return famPush(t);}).then(function(j){toast('Added. '+pushTxt(j));}).catch(function(e){toast('Added. Push: '+e.message);});render(true);},
 voiceAns:function(d){voiceDo('voice.answer',d.id,{answer:($('#va_'+d.id).value||'').trim(),pub:!!$('#vp_'+d.id).checked,att:vaAtt(d.id)});},
 voiceRead:function(d){voiceDo('voice.read',d.id);},
 voiceDel:function(d){if(confirm('Delete this?'))voiceDo('voice.del',d.id);},
 newsDel:function(d){news().forEach(function(n){if(n.id===d.id)n.gone=true;});S.settings.news=news().filter(function(n){return !n.gone;});touch('settings',S.settings);render(true);},
 evAdd:function(){var ask=!!($('#evatt')&&$('#evatt').checked),t0=$('#evh').value||'',t1=$('#eve')?$('#eve').value:'',time=t0+(t1&&t0?' to '+t1:(t1||''));
 var b={title:$('#evt').value,date:$('#evd').value,time:time,timeEnd:t1,place:$('#evp').value,link:$('#evl').value,note:$('#evn').value,askAtt:ask,type:ask?'event-att':'event'};
 call('ev.save',b).then(function(d){try{var id=(d&&d.id)||'';if(ask&&id){S.settings.eventAtt=S.settings.eventAtt||{};S.settings.eventAtt[id]=1;touch('settings',S.settings);}}catch(e){}
 loadHub(true);return famPush('New event: '+b.title+(b.date?', '+ukDay(b.date):'')+(ask?'. Please tap Yes or No in Touchline.':'')).then(function(j){toast('Posted. '+pushTxt(j));},function(e){toast('Posted. Push: '+e.message);});}).catch(function(e){toast(e.message);});},
 evSet:function(d){call('ev.set',{id:d.id,status:d.s}).then(function(){toast(d.s==='published'?'Approved':'Removed');loadHub(true);}).catch(function(e){toast(e.message);});},
 evShare:function(d){var e=view.hub.ev.filter(function(x){return x.id===d.id;})[0];if(e)sh117Text(e.title+'\n'+niceDate(e.date)+(e.time?' at '+e.time:'')+(e.place?'\n'+e.place:'')+(e.link?'\n'+e.link:'')+'\n\nMore in the Touchline app: https://touchline.cipher-training.co.uk/parents');},
 liftDone:function(d){call('lift.close',{id:d.id}).then(function(){loadHub(true);}).catch(function(e){toast(e.message);});},
 remTrain:function(){var r=remind(),m=nextTrain(),t=remFill(r.trainTpl,m);if(!m){toast('No upcoming training found');return;}if(r.changeNote&&m.notes)t+=' Change: '+String(m.notes).slice(0,80);news().unshift({id:uid(),t:t.slice(0,160),d:m.date||''});touch('settings',S.settings);sync(true).then(function(){return famPush(t);}).then(function(j){toast('Training reminder sent. '+pushTxt(j));}).catch(function(e){toast('Saved. Phone alerts: '+e.message);});render(true);},
 remGame:function(){var r=remind(),m=nextGame(),t=remFill(r.gameTpl,m);if(!m){toast('No upcoming game found');return;}if(r.changeNote&&m.notes)t+=' Change: '+String(m.notes).slice(0,80);news().unshift({id:uid(),t:t.slice(0,160),d:m.date||''});touch('settings',S.settings);sync(true).then(function(){return famPush(t);}).then(function(j){toast('Game reminder sent. '+pushTxt(j));}).catch(function(e){toast('Saved. Phone alerts: '+e.message);});render(true);},
 remSave:function(){var r=remind();r.trainEve=!!(document.querySelector('[data-rem="trainEve"]')||{}).checked;r.gameEve=!!(document.querySelector('[data-rem="gameEve"]')||{}).checked;r.changeNote=!!(document.querySelector('[data-rem="changeNote"]')||{}).checked;var a=document.querySelector('[data-remt="trainTpl"]'),b=document.querySelector('[data-remt="gameTpl"]');if(a)r.trainTpl=a.value.slice(0,280);if(b)r.gameTpl=b.value.slice(0,280);S.settings.remind=r;touch('settings',S.settings);sync(true).then(function(){toast('Reminder settings saved');}).catch(function(e){toast(e.message);});},
 mpSave:function(){var p=matchPack();p.on=!!($('#mpOn')||{}).checked;p.weekNote=(($('#mpNote')||{}).value||'').slice(0,400);p.video=(($('#mpVid')||{}).value||'').trim();p.anim=(($('#mpAnim')||{}).value||p.anim);p.cardNote=(($('#mpCard')||{}).value||'').slice(0,300);if(p.video&&!/^https:\/\//.test(p.video)){toast('Video link must start with https://');return;}p.savedAt=Date.now();S.settings.matchPack=p;touch('settings',S.settings);sync(true).then(function(){toast(p.on?'Pack saved. Auto send is ON (needs backend timer).':'Pack saved. Auto send is OFF.');render(true);}).catch(function(e){toast(e.message);});},
 mpPreview:function(){var p=matchPack(),a=(ANI.filter(function(x){return x[0]===p.anim;})[0]||[p.anim,p.anim])[1],ng=nextGame();var msg='Match morning pack\nAnimation: '+a+'\nThis week: '+(p.weekNote||'(not set)')+'\nVideo: '+(p.video||'(not set)')+'\nCard note: '+(p.cardNote||'(use role cards)')+'\nKit: '+(ng?kitText(ng):'(set on the next fixture)');alert(msg);},
 draftSeed:function(){function findPid(hint){var L=plist(),h=String(hint||'').toLowerCase();for(var i=0;i<L.length;i++){var n=(L[i].name||'').toLowerCase();if(n.indexOf(h)>-1)return L[i].id;}return '';}
 var map={sq8:findPid('ellery')||'sq8',sq4:findPid('daven')||findPid('jacob')||'sq4',sq5:findPid('penistone')||findPid('tom p')||'sq5',sq6:findPid('rohan')||'sq6',sq3:findPid('tobias')||findPid('methley')||'sq3'};
 S.settings.drafts=draftSeedData().map(function(d){var x=Object.assign({},d);x.pid=map[d.pid]||d.pid;var pl=P(x.pid);if(pl)x.toName=(pl.name||x.toName)+' #'+(pl.num||'?');x.status='draft';x.id=uid();return x;});touch('settings',S.settings);toast('Drafts loaded for '+(S.settings.drafts.length)+' items. Nothing sent.');render(true);},
 draftDel:function(d){var D=drafts();D.splice(+d.i,1);S.settings.drafts=D;touch('settings',S.settings);render(true);},
 draftSend:function(d){var D=drafts(),it=D[+d.i];if(!it||it.status==='sent'){toast('Already sent or missing');return;}if(!confirm('Send to '+ (it.toName||it.pid)+' profile now? This cannot be undone from here.'))return;call('feed.send',{pids:[it.pid],item:{t:it.t,u:it.u,kind:it.kind||'link',note:it.note}}).then(function(){it.status='sent';it.sentAt=Date.now();S.settings.drafts=D;touch('settings',S.settings);return famPush('New for you on your profile: '+it.t, '/family.html');}).then(function(j){toast('Sent. '+pushTxt(j));render(true);}).catch(function(e){toast(e.message);});},
 pushParents:function(){var m=($('#pat')||{}).value||'';if(m.trim().length<5){toast('Type a short message first');return;}if(!confirm('Send this alert now to everyone with alerts on?\n\n'+m.trim().slice(0,180)+'\n\nOK sends it. Cancel stops it.'))return;var el=$('#pst');if(el)el.textContent='Sending';fetch('https://touchline-push.wardyboy11.workers.dev/send',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({code:CODE,title:'Wigan Junior Latics U15 Blues',body:m.trim().slice(0,180),url:'/parents.html'})}).then(function(r){return r.json();}).then(function(j){if(!j.ok)throw new Error(j.error==='code'?'Code not accepted':'Not sent');var t=pushTxt(j);if(el)el.textContent=t;toast(t);}).catch(function(e){if(el)el.textContent=e.message;toast(e.message);});},
 alertSend:function(d){var m=($('#alt')||{}).value||'';if(m.trim().length<3){toast('Type a short message first');return;}if(d.l==='urgent'&&!confirm('Send an URGENT alert to Tim and Deano?'))return;call('alert.send',{title:'Latics '+(d.l==='urgent'?'URGENT':'alert'),msg:m,level:d.l}).then(function(r){toast(r.sent?'Sent to '+r.sent+' phone(s)':(r.note||'Not sent'));}).catch(function(e){toast(e.message);});},
 copyCal:function(){if(navigator.clipboard)navigator.clipboard.writeText(calUrl()).then(function(){toast('Link copied');});},
 waSend:function(){var t=($('#wat')||{}).value||'';if(t.trim().length<2){toast('Type a message first');return;}sh117Text(t);},
 newResult:function(){view.sheet={res2:1};openSheet('<h2>Add a result</h2><p class="small muted">For games already played. Pick Man of the match if you know it.</p><label style="margin-top:0">Opponent</label><input id="rop"><div class="row"><div class="grow"><label>Date</label><input id="rdt" type="date"></div><div class="grow"><label>Type</label><select id="rcm"><option>League</option><option>Cup</option><option>Friendly</option></select></div></div><div class="row"><div class="grow"><label>Home or away</label><select id="rha"><option value="H">Home</option><option value="A">Away</option></select></div><div class="grow"><label>Latics goals</label><input id="rus" type="number" min="0" max="30"></div><div class="grow"><label>Their goals</label><input id="rth" type="number" min="0" max="30"></div></div><label>Man of the match</label><select id="rmm"><option value="">Not known</option>'+plist(true).map(function(p){return '<option value="'+p.id+'">'+esc(shortName(p))+'</option>';}).join('')+'</select><button class="btn pri block" style="margin-top:12px" data-act="saveResult">Save result</button>');},
 saveResult:function(){var op=$('#rop').value.trim(),dt=$('#rdt').value;if(!op||!dt){toast('Add the opponent and date');return;}var m=newMatch();m.opp=op;m.date=dt;m.comp=$('#rcm').value;m.ha=$('#rha').value;m.status='done';m.motm=$('#rmm').value;var us=Math.max(0,Number($('#rus').value)||0),th=Math.max(0,Number($('#rth').value)||0);for(var i=0;i<us;i++)m.events.push({id:uid(),t:0,type:'goal'});for(var j=0;j<th;j++)m.events.push({id:uid(),t:0,type:'ga'});S.matches[m.id]=m;touch('match',m);closeSheet();render(true);toast('Result saved');},
 delMatchX:function(){},
 newPlayer:function(){playerSheet('');},
 editPlayer:function(d){playerSheet(d.id);},
 rmPhoto:function(d){call('photo.del',{playerId:d.id}).then(function(){delete view.photos[d.id];try{localStorage.setItem('tl.photos',JSON.stringify(view.photos));}catch(x){}toast('Picture removed');render(true);if(view.sheet&&view.sheet.id===d.id)playerSheet(d.id);}).catch(function(er){toast(er.message);});},
 togPos:function(d){var a=view.sheet.pos,i=a.indexOf(d.v);if(i>-1)a.splice(i,1);else a.push(d.v);paintChips();},
 savePlayer:function(){var name=$('#pname').value.trim();if(!name){toast('Add a name');return;}var id=view.sheet.id,p=id?P(id):{id:uid(),active:true};p.num=$('#pn').value;p.name=name;p.pos=view.sheet.pos.slice();p.profAt=now();p.notes=$('#pnotes').value;p.obj=$('#pobj').value.trim().slice(0,400);p.objOn=$('#pobjon').value==='1';p.fan=$('#pfan').value.trim();p.dob=$('#pdob').value;p.cap=$('#pcap').value;p.honours=$('#phon').value.trim().slice(0,300);S.players[p.id]=p;touch('player',p);closeSheet();render(true);},
 archivePlayer:function(){var p=P(view.sheet.id);p.active=p.active===false;touch('player',p);closeSheet();render(true);}
};

var BD={pitch:'full',land:false,sz:1,bg:null,tm:{b:{n:'Blue',c:'#1d3fb5'},r:{n:'Red',c:'#c01616'}},items:[],draw:[],frames:[],fi:0,tool:'move',col:'#ffffff',sel:null,drag:null,cur:null,play:false,lock:false,name:''};
var BFORM={'352':[[.5,.93],[.28,.80],[.5,.82],[.72,.80],[.1,.62],[.9,.62],[.3,.56],[.5,.6],[.7,.56],[.38,.34],[.62,.34]],
'4231':[[.5,.93],[.12,.76],[.37,.8],[.63,.8],[.88,.76],[.38,.6],[.62,.6],[.15,.42],[.5,.45],[.85,.42],[.5,.25]],
'433':[[.5,.93],[.12,.76],[.37,.8],[.63,.8],[.88,.76],[.5,.62],[.3,.52],[.7,.52],[.15,.3],[.5,.25],[.85,.3]],
'442':[[.5,.93],[.12,.76],[.37,.8],[.63,.8],[.88,.76],[.12,.52],[.37,.56],[.63,.56],[.88,.52],[.38,.3],[.62,.3]]};
function bPos(p){return (effPos(p)[0]||'');}
function bSquad(){var L=plist();if(!L.length)return '';var on={};BD.items.forEach(function(i){if(i.pid&&i.team==='b')on[i.pid]=1;});
 function chip(p,isOn){var u=view.photos[p.id],ring=BD.bench===p.id?'#FFB81C':(isOn?'#4ADE80':'#fff');return '<button data-ba="sq" data-pid="'+p.id+'" class="bdg-chip" style="flex:0 0 auto;width:66px;background:none;border:0;color:var(--ink);padding:0;text-align:center;opacity:'+(isOn?'.5':'1')+'">'+(u?'<img src="'+u+'" alt="" style="width:52px;height:52px;border-radius:50%;object-fit:cover;border:3px solid '+ring+'">':'<span style="display:inline-flex;width:52px;height:52px;border-radius:50%;background:#1d3fb5;border:3px solid '+ring+';align-items:center;justify-content:center;font-weight:700">'+esc(p.num||'')+'</span>')+'<div class="small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(shortName(p))+'</div><div class="small muted" style="font-size:11px">'+esc(bPos(p))+'</div></button>';}
 var bench=L.filter(function(p){return !on[p.id];}),pit=L.filter(function(p){return on[p.id];});
 var h='<div class="card" style="padding:10px"><b>Your squad</b><div class="small muted" style="margin:2px 0 8px">Pick a shape above and the best fit players go on the pitch. Drag a picture onto the pitch, or tap a bench player then tap the counter he replaces. Or tap a counter first, then the bench player.</div>';
 h+='<div class="small muted" style="margin:4px 0">Bench ('+bench.length+')</div><div style="display:flex;flex-wrap:wrap;gap:6px;padding-bottom:6px">'+(bench.length?bench.map(function(p){return chip(p,false);}).join(''):'<span class="small muted">Everyone is on the pitch.</span>')+'</div>';
 if(pit.length)h+='<div class="small muted" style="margin:4px 0">On the pitch ('+pit.length+')</div><div style="display:flex;flex-wrap:wrap;gap:6px;padding-bottom:6px">'+pit.map(function(p){return chip(p,true);}).join('')+'</div>';
 h+='<div class="row" style="margin-top:6px"><button class="btn" data-ba="lineup">Use my Builder lineup</button><button class="btn'+(BD.chem?' pri':'')+'" data-ba="chem">Chemistry lines: '+(BD.chem?'On':'Off')+'</button></div><div class="small muted" style="margin-top:6px">Chemistry lines need a shape from the list. Green fits, amber is a stretch, red needs a rethink. Coaches only, never in a shared picture.</div></div>';return h;}
function bAssign(c,pid){var p=P(pid);if(!p)return;var ex=BD.items.filter(function(i){return i.pid===pid&&i.team==='b'&&i!==c;})[0];if(ex){ex.pid=c.pid||'';var q=P(ex.pid);if(q&&Number(q.num))ex.n=Number(q.num);}c.pid=pid;if(Number(p.num))c.n=Number(p.num);}
function bSqClick(pid){var p=P(pid);if(!p)return;bSnap();var ex=BD.items.filter(function(i){return i.pid===pid&&i.team==='b';})[0];var sel=BD.items.filter(function(i){return i.id===BD.sel&&i.t==='p'&&i.team==='b';})[0];
 if(sel){bAssign(sel,pid);BD.sel=null;BD.bench='';}
 else if(ex){BD.sel=ex.id;BD.bench='';}
 else if(!BD.items.some(function(i){return i.t==='p'&&i.team==='b';})){var it={id:'b'+Date.now(),t:'p',team:'b',n:Number(p.num)||1,pid:pid,x:.5,y:.72};BD.items.push(it);BD.bench='';}
 else{BD.bench=(BD.bench===pid)?'':pid;}
 render(true);setTimeout(function(){bDraw();},60);}
function bAuto(form){var f=FORMS[form];if(!f){bPlace('b',form);return;}
 var m0=labM(),av=(m0&&m0.avail)||{},tm={formation:form,avail:av,lineup:{}};var pl=plist().filter(function(p){return av[p.id]!==false;}),used={},lu={};
 var order=f.s.slice().sort(function(a,b){return (a.pos==='GK'?0:1)-(b.pos==='GK'?0:1);});
 order.forEach(function(s){var best=null,bs=-1;pl.forEach(function(p){if(used[p.id])return;var ft=fit(p,s.pos);if(s.pos==='GK'&&ft<3)return;if(s.pos!=='GK'&&effPos(p).length===1&&effPos(p)[0]==='GK')return;var rr=roleRate(p,LINE[s.pos]);var sc=ft*10+(rr===null?4:rr)+nodeScore(p,s).v*4;if(sc>bs){bs=sc;best=p;}});if(best){lu[s.k]=best.id;used[best.id]=1;}});
 BD.items=BD.items.filter(function(i){return i.t==='ball'||i.team!=='b';});
 f.s.forEach(function(s,idx){var pid=lu[s.k]||'',p=pid?P(pid):null;BD.items.push({id:'b'+s.k,t:'p',team:'b',k:s.k,n:p?(Number(p.num)||idx+1):idx+1,pid:pid,x:s.x/100,y:(s.y*.97+1)/100});});
 BD.bform=form;BD.sel=null;BD.bench='';}
function bChemDraw(g,W){if(!BD.bform||!FORMS[BD.bform])return;var tm={formation:BD.bform,avail:{},lineup:{}},pos={};BD.items.forEach(function(i){if(i.team==='b'&&i.k){pos[i.k]=i;if(i.pid&&P(i.pid))tm.lineup[i.k]=i.pid;}});
 var ch=labChem(tm);g.save();g.lineCap='round';ch.L.forEach(function(l){var a=pos[l.a.k],b=pos[l.b.k];if(!a||!b)return;g.strokeStyle=l.c==='g'?'#4ADE80':l.c==='a'?'#FFB81C':'#F87171';g.globalAlpha=.75;g.lineWidth=Math.max(3,W.w/130);g.beginPath();g.moveTo(a.x*W.w,a.y*W.h);g.lineTo(b.x*W.w,b.y*W.h);g.stroke();});g.restore();}
function bLineup(){var m=labM(),f=FORMS[m.formation]||FORMS['4231'];if(!m.lineup||!Object.keys(m.lineup).length){toast('Pick your side in Builder first');return;}bSnap();BD.items=BD.items.filter(function(i){return i.t==='ball'||i.team!=='b';});
 f.s.forEach(function(sl){var pid=m.lineup[sl.k];var p=pid&&S.players[pid]?S.players[pid]:null;BD.items.push({id:'b'+sl.k,t:'p',team:'b',k:sl.k,n:p?(Number(p.num)||1):1,pid:p?pid:'',x:sl.x/100,y:(sl.y*.97+1)/100});});
 BD.bform=m.formation;BD.sel=null;BD.bench='';render(true);setTimeout(function(){bDraw();},60);toast('Lineup loaded');}
function bNew(){BD.items=[];BD.bform='';BD.bench='';BD.draw=[];BD.frames=[];BD.fi=0;BD.sel=null;BD.name='';BD.items.push({id:'ball',t:'ball',x:.5,y:.5});}
if(!BD.items.length)bNew();
function bPlace(team,form){BD.items=BD.items.filter(function(i){return i.t==='ball'||i.team!==team;});var P=BFORM[form];P.forEach(function(p,i){var x=p[0],y=p[1];if(team==='r'){x=1-x;y=1-y;}BD.items.push({id:team+(i+1),t:'p',team:team,n:i+1,x:x,y:y});});}
function bCanvas(){return document.getElementById('bdc');}
var BPART={full:[0,1],top:[0,.5],bottom:[.5,1],third:[0,.34],box:[0,.2],blank:[0,1]};
function bDims(w){var f=BPART[BD.pitch]||[0,1],k=1.45*(f[1]-f[0]);return BD.land?{w:w,h:Math.round(w/k)}:{w:w,h:Math.round(w*k)};}
function bPitch(c,g){var f=BPART[BD.pitch]||[0,1],W=c.width,H=c.height;g.fillStyle='#3f8f1f';g.fillRect(0,0,W,H);
 if(BD.bg){var im=BD.bg,sc=Math.max(W/im.width,H/im.height),dw=im.width*sc,dh=im.height*sc;g.drawImage(im,(W-dw)/2,(H-dh)/2,dw,dh);return;}
 g.save();var w,h;if(BD.land){w=H;h=W/(f[1]-f[0]);g.translate(0,H);g.rotate(-Math.PI/2);}else{w=W;h=H/(f[1]-f[0]);}
 g.translate(0,-f[0]*h);for(var i=0;i<10;i++){g.fillStyle=i%2?'rgba(0,0,0,.08)':'rgba(255,255,255,.04)';g.fillRect(0,i*h/10,w,h/10);}
 if(BD.pitch!=='blank'){var m=w*.04,L=m,T=m,R=w-m,B=h-m,pw=R-L,ph=B-T;g.strokeStyle='#fff';g.lineWidth=Math.max(2,w/190);g.strokeRect(L,T,pw,ph);g.beginPath();g.moveTo(L,h/2);g.lineTo(R,h/2);g.stroke();g.beginPath();g.arc(w/2,h/2,pw*.13,0,7);g.stroke();
 var bw=pw*.6,bh=ph*.16,sw=pw*.3,sh=ph*.06;[[T,1],[B,-1]].forEach(function(e){var y=e[0],d=e[1];g.strokeRect(w/2-bw/2,d>0?y:y-bh,bw,bh);g.strokeRect(w/2-sw/2,d>0?y:y-sh,sw,sh);g.beginPath();g.arc(w/2,y+d*bh*.7,pw*.1,d>0?.2*Math.PI:1.2*Math.PI,d>0?.8*Math.PI:1.8*Math.PI);g.stroke();g.fillStyle='#fff';g.fillRect(w/2-pw*.06,d>0?y-w*.012:y-w*.004,pw*.12,w*.016);});}
 g.restore();}
function bArrow(g,a,b,dash,col,wd){g.strokeStyle=col;g.fillStyle=col;g.lineWidth=wd;g.setLineDash(dash?[wd*2.5,wd*2]:[]);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.setLineDash([]);var an=Math.atan2(b.y-a.y,b.x-a.x),s=wd*4.5;g.beginPath();g.moveTo(b.x,b.y);g.lineTo(b.x-s*Math.cos(an-.45),b.y-s*Math.sin(an-.45));g.lineTo(b.x-s*Math.cos(an+.45),b.y-s*Math.sin(an+.45));g.closePath();g.fill();}
function bItem(g,i,w,sel){var x=i.x*w.w,y=i.y*w.h,r=Math.min(w.w,w.h*.69)*.04*BD.sz;if(i.t==='ball'){g.fillStyle='#fff';g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.arc(x,y,r*.62,0,7);g.fill();g.stroke();g.fillStyle='#000';g.beginPath();g.arc(x,y,r*.22,0,7);g.fill();return;}
 g.fillStyle=BD.tm[i.team].c;g.strokeStyle=sel?'#FFB81C':'#fff';g.lineWidth=sel?4:2.5;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.stroke();
 var im=(!BNOPH&&i.pid)?bImg(i.pid):null;
 if(im){g.save();g.beginPath();g.arc(x,y,r-1.5,0,7);g.clip();var iw=im.naturalWidth||1,ih=im.naturalHeight||1,sc=Math.max(2*r/iw,2*r/ih);g.drawImage(im,x-iw*sc/2,y-ih*sc/2,iw*sc,ih*sc);g.restore();g.strokeStyle=sel?'#FFB81C':'#fff';g.lineWidth=sel?4:2.5;g.beginPath();g.arc(x,y,r,0,7);g.stroke();
  var br=r*.42;g.fillStyle=BD.tm[i.team].c;g.beginPath();g.arc(x+r*.72,y+r*.72,br,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=1.5;g.stroke();g.fillStyle='#fff';g.font='bold '+Math.round(br*1.15)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(i.n||''),x+r*.72,y+r*.72+1);return;}
 g.fillStyle='#fff';g.font='bold '+Math.round(r*1.05)+'px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(i.n||''),x,y+1);}
var BNOPH=0,BIMG={};
function bImg(pid){var u=view.photos&&view.photos[pid];if(!u)return null;var e=BIMG[pid];if(e&&e.u===u)return e.i.complete&&e.i.naturalWidth?e.i:null;var im=new Image();BIMG[pid]={u:u,i:im};im.onload=function(){bDraw();};im.src=u;return null;}
function bDraw(){var c=bCanvas();if(!c)return;var g=c.getContext('2d'),W={w:c.width,h:c.height};bPitch(c,g);var wd=Math.max(3,Math.min(c.width,c.height)/110);
 BD.draw.concat(BD.cur?[BD.cur]:[]).forEach(function(d){var P=d.p.map(function(q){return {x:q.x*W.w,y:q.y*W.h};}),a=P[0],b=P[P.length-1];g.strokeStyle=d.c;g.fillStyle=d.c;g.lineWidth=wd;
  if(d.k==='arrow'||d.k==='dash')bArrow(g,a,b,d.k==='dash',d.c,wd);else if(d.k==='line'){g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();}
  else if(d.k==='pen'){g.lineJoin='round';g.beginPath();P.forEach(function(q,i){i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y);});g.stroke();}
  else if(d.k==='box'){g.strokeRect(Math.min(a.x,b.x),Math.min(a.y,b.y),Math.abs(b.x-a.x),Math.abs(b.y-a.y));}
  else if(d.k==='zone'){var x=Math.min(a.x,b.x),y=Math.min(a.y,b.y),ww=Math.abs(b.x-a.x),hh=Math.abs(b.y-a.y);g.save();g.globalAlpha=.28;g.fillRect(x,y,ww,hh);g.restore();g.setLineDash([wd*2,wd*2]);g.strokeRect(x,y,ww,hh);g.setLineDash([]);}
  else if(d.k==='text'){g.font='bold '+Math.round(c.width*.045)+'px system-ui,sans-serif';g.textAlign='left';g.textBaseline='middle';g.lineWidth=4;g.strokeStyle='#000';g.strokeText(d.t,a.x,a.y);g.fillStyle=d.c;g.fillText(d.t,a.x,a.y);}});
 if(BD.chem&&!BNOPH)bChemDraw(g,W);
 BD.items.forEach(function(i){bItem(g,i,W,BD.sel===i.id);});}
function bSize(){var c=bCanvas();if(!c)return;var maxW=Math.min(c.parentNode.clientWidth||520,BD.land?640:520),maxH=Math.round((window.innerHeight||700)*.7),d=bDims(maxW);
 /* r94: keep the pitch inside ~70vh so Frames and Saved boards sit below without a huge scroll trap. */
 if(d.h>maxH&&d.h>0){var sc=maxH/d.h;d={w:Math.max(220,Math.round(d.w*sc)),h:maxH};}
 c.style.width=d.w+'px';c.style.height=d.h+'px';c.width=d.w*2;c.height=d.h*2;bDraw();}
function bPt(e){var c=bCanvas(),r=c.getBoundingClientRect();return {x:Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),y:Math.min(1,Math.max(0,(e.clientY-r.top)/r.height))};}
function bHit(p){var c=bCanvas(),best=null,bd=1e9;BD.items.forEach(function(i){var dx=(i.x-p.x)*c.width,dy=(i.y-p.y)*c.height,d=Math.sqrt(dx*dx+dy*dy);if(d<c.width*.06&&d<bd){bd=d;best=i;}});return best;}
var BUNDO=[];
function bSnap(){BUNDO.push(JSON.stringify({i:BD.items,d:BD.draw}));if(BUNDO.length>30)BUNDO.shift();}
function bInit(){var c=bCanvas();if(!c)return;bSize();window.onresize=bSize;
 /* r94: pan-y by default so a finger or trackpad can scroll past the pitch. touch-action:none
    and preventDefault only kick in once we hit a token or start a draw. Locked board never captures. */
 function bFree(){try{c.style.touchAction=BD.lock?'pan-y':'pan-y';}catch(x){}}
 bFree();
 c.onpointerdown=function(e){if(BD.play||BD.lock)return;var p=bPt(e);
  if(BD.tool==='move'){var h=bHit(p);
   if(h&&h.t==='p'&&h.team==='b'&&BD.bench){e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(x){}c.style.touchAction='none';bSnap();bAssign(h,BD.bench);BD.bench='';BD.sel=null;render(true);setTimeout(function(){bDraw();},60);return;}
   if(!h){BD.sel=null;BD.tap=null;BD.drag=null;bDraw();return;}
   e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(x){}c.style.touchAction='none';
   var pv=BD.items.filter(function(i){return i.id===BD.sel;})[0];BD.tap={x:p.x,y:p.y,pv:pv,h:h};BD.sel=h?h.id:null;if(h){bSnap();BD.drag=h;}bDraw();return;}
  if(BD.tool==='text'){e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(x){}c.style.touchAction='none';var t=prompt('Text on the board');if(t){bSnap();BD.draw.push({k:'text',c:BD.col,p:[p],t:t.slice(0,24)});}bDraw();bFree();return;}
  e.preventDefault();try{c.setPointerCapture(e.pointerId);}catch(x){}c.style.touchAction='none';BD.cur={k:BD.tool,c:BD.col,p:[p,p]};};
 c.onpointermove=function(e){if(BD.lock)return;var p=bPt(e);if(BD.drag){BD.drag.x=p.x;BD.drag.y=p.y;bDraw();}else if(BD.cur){if(BD.cur.k==='pen')BD.cur.p.push(p);else BD.cur.p[1]=p;bDraw();}};
 c.onpointerup=function(e){var tp=BD.tap;BD.tap=null;if(BD.drag&&tp&&tp.pv&&tp.h&&tp.pv!==tp.h&&tp.pv.t==='p'&&tp.h.t==='p'&&tp.pv.team===tp.h.team){var q=bPt(e);if(Math.abs(q.x-tp.x)+Math.abs(q.y-tp.y)<.02){var a=tp.pv,b=tp.h,ax=a.x,ay=a.y,ak=a.k;a.x=b.x;a.y=b.y;a.k=b.k;b.x=ax;b.y=ay;b.k=ak;BD.sel=null;BD.drag=null;toast('Swapped');}}if(BD.drag){BD.drag=null;}if(BD.cur){var d=BD.cur;BD.cur=null;var a=d.p[0],b=d.p[d.p.length-1];if(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)>.02){bSnap();BD.draw.push(d);}}bFree();bDraw();};
 c.onpointercancel=function(){BD.drag=null;BD.cur=null;BD.tap=null;bFree();};
 bTools();}
function bTools(){var els=document.querySelectorAll('[data-bt]');for(var i=0;i<els.length;i++){els[i].classList.toggle('on',els[i].dataset.bt===BD.tool);}var cs=document.querySelectorAll('[data-bc]');for(var j=0;j<cs.length;j++){cs[j].style.outline=cs[j].dataset.bc===BD.col?'3px solid #FFB81C':'none';}var f=document.getElementById('bfi');if(f)f.textContent=BD.frames.length?('Frame '+(BD.fi+1)+' of '+BD.frames.length):'No frames yet';}
function bSnapFrame(){return {i:JSON.parse(JSON.stringify(BD.items)),d:JSON.parse(JSON.stringify(BD.draw))};}
function bLoadFrame(n){var f=BD.frames[n];if(!f)return;BD.items=JSON.parse(JSON.stringify(f.i));BD.draw=JSON.parse(JSON.stringify(f.d));BD.fi=n;BD.sel=null;bDraw();bTools();}
function bPlay(){if(BD.frames.length<2){toast('Add at least two frames');return;}if(BD.play){BD.play=false;return;}BD.play=true;var n=0,t0=performance.now(),dur=1100;bLoadFrame(0);
 function step(t){if(!BD.play)return;var a=BD.frames[n],b=BD.frames[n+1];if(!b){BD.play=false;bTools();return;}var k=Math.min(1,(t-t0)/dur);BD.items=a.i.map(function(it){var o=b.i.filter(function(q){return q.id===it.id;})[0];var c=JSON.parse(JSON.stringify(it));if(o){c.x=it.x+(o.x-it.x)*k;c.y=it.y+(o.y-it.y)*k;}return c;});BD.draw=b.d;bDraw();if(k>=1){n++;t0=t;BD.fi=n;bTools();if(!BD.frames[n+1]){BD.play=false;bLoadFrame(n);return;}}requestAnimationFrame(step);}requestAnimationFrame(step);}
function bJpeg(max){var c=bCanvas(),o=document.createElement('canvas');o.width=BD.land?480:360;o.height=Math.round(360*c.height/c.width);o.getContext('2d').drawImage(c,0,0,o.width,o.height);var q=.7,u=o.toDataURL('image/jpeg',q);while(u.length>(max||44000)&&q>.25){q-=.1;u=o.toDataURL('image/jpeg',q);}return u;}
function bLib(){try{return JSON.parse(localStorage.getItem('tl.boards'))||[];}catch(e){return [];}}
function bRot(dir){function m(q){var x=q.x,y=q.y;if(dir>0){q.x=y;q.y=1-x;}else{q.x=1-y;q.y=x;}}function fx(it){it.forEach(m);}function fd(d){d.forEach(function(o){o.p.forEach(m);});}fx(BD.items);fd(BD.draw);BD.frames.forEach(function(f){fx(f.i);fd(f.d);});}
function bClick(e){var b=e.target.closest('[data-bt],[data-bc],[data-ba]');if(!b)return;
 if(b.dataset.bt){BD.tool=b.dataset.bt;bTools();return;}
 if(b.dataset.bc){BD.col=b.dataset.bc;bTools();return;}
 var a=b.dataset.ba;
 if(a==='pb'||a==='pr'){bSnap();var team=a==='pb'?'b':'r',n=BD.items.filter(function(i){return i.team===team;}).length+1;BD.items.push({id:team+Date.now(),t:'p',team:team,n:n,x:.5,y:team==='b'?.7:.3});bDraw();}
 else if(a==='sq'){bSqClick(b.dataset.pid);}
 else if(a==='lineup'){bLineup();}
 else if(a==='chem'){BD.chem=!BD.chem;if(BD.chem&&!BD.bform)toast('Pick a shape first');render(true);setTimeout(function(){bDraw();},60);}
 else if(a==='lock'){BD.lock=!BD.lock;toast(BD.lock?'Board locked. Scroll freely.':'Board unlocked for editing');render(true);setTimeout(function(){bDraw();},60);}
 else if(a==='undo'){var u=BUNDO.pop();if(u){var o=JSON.parse(u);BD.items=o.i;BD.draw=o.d;BD.sel=null;bDraw();}}
 else if(a==='clear'){if(!confirm('Clear the board?'))return;bSnap();bNew();bDraw();bTools();}
 else if(a==='del'){if(BD.sel&&BD.sel!=='ball'){bSnap();BD.items=BD.items.filter(function(i){return i.id!==BD.sel;});BD.sel=null;bDraw();}else toast('Tap a player first, with Move chosen');}
 else if(a==='cleard'){bSnap();BD.draw=[];bDraw();}
 else if(a==='fadd'){BD.frames.push(bSnapFrame());BD.fi=BD.frames.length-1;bTools();toast('Frame '+BD.frames.length+' saved');}
 else if(a==='fupd'){if(BD.frames.length){BD.frames[BD.fi]=bSnapFrame();toast('Frame updated');}}
 else if(a==='fprev'){if(BD.fi>0)bLoadFrame(BD.fi-1);}
 else if(a==='fnext'){if(BD.fi<BD.frames.length-1)bLoadFrame(BD.fi+1);}
 else if(a==='fdel'){if(BD.frames.length){BD.frames.splice(BD.fi,1);BD.fi=Math.max(0,BD.fi-1);if(BD.frames.length)bLoadFrame(BD.fi);bTools();}}
 else if(a==='play'){bPlay();}
 else if(a==='png'){var l=document.createElement('a');l.download=(BD.name||'board')+'.png';l.href=bCanvas().toDataURL('image/png');l.click();}
 else if(a==='save'){var nm=prompt('Name this board',BD.name||'');if(!nm)return;BD.name=nm.slice(0,40);var L=bLib().filter(function(x){return x.n!==BD.name;});L.unshift({n:BD.name,i:BD.items,d:BD.draw,f:BD.frames});localStorage.setItem('tl.boards',JSON.stringify(L.slice(0,30)));toast('Saved on this phone');render(true);}
 else if(a==='share'){var t=prompt('Title for Media (no children\'s names)',BD.name||'Tactics');if(!t||t.trim().length<3)return;BNOPH=1;bDraw();var jp=bJpeg();BNOPH=0;bDraw();call('media.save',{kind:'image',title:t.slice(0,80),dataUrl:jp,who:'Coaches'}).then(function(){toast('Shared to Media');}).catch(function(er){toast(er.message);});}
 else if(a==='szr'){BD.sz=1;var z=document.getElementById('bsz');if(z)z.value=1;bDraw();}
 else if(a==='orient'){bRot(BD.land?-1:1);BD.land=!BD.land;b.textContent=BD.land?'Switch to portrait':'Switch to landscape';bSize();}
 else if(a==='bgoff'){BD.bg=null;bDraw();}
 else if(a==='lib'){var L2=bLib(),x=L2[+b.dataset.i];if(x){BD.items=x.i;BD.draw=x.d;BD.frames=x.f||[];BD.fi=0;BD.name=x.n;BD.sel=null;bDraw();bTools();window.scrollTo(0,0);}}
 else if(a==='libdel'){var L3=bLib();L3.splice(+b.dataset.i,1);localStorage.setItem('tl.boards',JSON.stringify(L3));render(true);}
}
document.addEventListener('click',bClick);
/* r89: drag a bench picture onto the pitch (pointer events). Chrome/dnd-kit pattern:
 * primary button only, ~5px move threshold (no long-press), setPointerCapture, touch-action:none
 * on the chip, ghost image, pitch drop highlight, cancel/lost capture cleanup. Tap-to-pick stays
 * as the single-pointer / keyboard alternative (WCAG 2.5.7). */
var BDG={src:null,g:null,sx:0,sy:0,pid:0,active:false,just:0,over:false};
var BDG_THRESH=5;
function bdgGhostAt(x,y){if(BDG.g){BDG.g.style.left=x+'px';BDG.g.style.top=y+'px';return;}if(!BDG.src)return;var g=document.createElement('div');g.className='bdg';g.setAttribute('aria-hidden','true');var img=BDG.src.querySelector('img'),sp=BDG.src.querySelector('span');g.innerHTML=img?img.outerHTML:(sp?sp.outerHTML:'');g.style.cssText='position:fixed;left:'+x+'px;top:'+y+'px;transform:translate(-50%,-50%);pointer-events:none;z-index:9999;opacity:.92;filter:drop-shadow(0 4px 10px rgba(0,0,0,.45))';document.body.appendChild(g);BDG.g=g;BDG.src.classList.add('bdg-src');}
function bdgHi(on){var c=bCanvas();if(!c)return;if(on){c.classList.add('bdg-over');BDG.over=true;}else if(BDG.over){c.classList.remove('bdg-over');BDG.over=false;}}
function bdgClean(){if(BDG.g){BDG.g.remove();BDG.g=null;}if(BDG.src){BDG.src.classList.remove('bdg-src');try{if(BDG.pid&&BDG.src.hasPointerCapture&&BDG.src.hasPointerCapture(BDG.pid))BDG.src.releasePointerCapture(BDG.pid);}catch(x){}}bdgHi(false);BDG.src=null;BDG.active=false;BDG.pid=0;}
function bdgDrop(x,y,pid){var c=bCanvas();if(!c)return false;var r=c.getBoundingClientRect();if(x<r.left||x>r.right||y<r.top||y>r.bottom)return false;var p={x:Math.min(1,Math.max(0,(x-r.left)/r.width)),y:Math.min(1,Math.max(0,(y-r.top)/r.height))};var h=bHit(p),pl=P(pid);if(!pl)return false;bSnap();
 if(h&&h.t==='p'&&h.team==='b'){bAssign(h,pid);BD.sel=null;BD.bench='';toast('Placed #'+(pl.num||'?'));}
 else if(h&&h.t==='ball'){var it={id:'b'+Date.now(),t:'p',team:'b',n:Number(pl.num)||1,pid:pid,x:p.x,y:p.y};BD.items.push(it);BD.bench='';toast('Added #'+(pl.num||'?'));}
 else{var ex=BD.items.filter(function(i){return i.pid===pid&&i.team==='b';})[0];if(ex){ex.x=p.x;ex.y=p.y;BD.sel=ex.id;BD.bench='';toast('Moved #'+(pl.num||'?'));}else{var it2={id:'b'+Date.now(),t:'p',team:'b',n:Number(pl.num)||1,pid:pid,x:p.x,y:p.y};BD.items.push(it2);BD.bench='';toast('Added #'+(pl.num||'?'));}}
 render(true);setTimeout(function(){bDraw();},60);return true;}
function bdgOverPitch(x,y){var c=bCanvas();if(!c)return false;var r=c.getBoundingClientRect();return x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;}
document.addEventListener('pointerdown',function(e){var el=e.target.closest&&e.target.closest('[data-ba="sq"]');if(!el||!bCanvas())return;if(e.button!==0)return;
 BDG.src=el;BDG.sx=e.clientX;BDG.sy=e.clientY;BDG.active=false;BDG.pid=e.pointerId;try{el.setPointerCapture(e.pointerId);}catch(x){}});
document.addEventListener('pointermove',function(e){if(!BDG.src||e.pointerId!==BDG.pid)return;if(!BDG.active){var dx=e.clientX-BDG.sx,dy=e.clientY-BDG.sy;if(dx*dx+dy*dy<BDG_THRESH*BDG_THRESH)return;BDG.active=true;bdgGhostAt(e.clientX,e.clientY);try{if(navigator.vibrate)navigator.vibrate(10);}catch(x){}}
 if(BDG.g){BDG.g.style.left=e.clientX+'px';BDG.g.style.top=e.clientY+'px';}bdgHi(bdgOverPitch(e.clientX,e.clientY));e.preventDefault();},{passive:false});
document.addEventListener('pointerup',function(e){if(!BDG.src||e.pointerId!==BDG.pid)return;var was=BDG.active,pid=BDG.src.dataset.pid;bdgClean();if(was){BDG.just=1;setTimeout(function(){BDG.just=0;},320);bdgDrop(e.clientX,e.clientY,pid);}});
document.addEventListener('pointercancel',function(e){if(!BDG.src||(e&&e.pointerId&&e.pointerId!==BDG.pid))return;bdgClean();});
document.addEventListener('lostpointercapture',function(e){if(BDG.src&&e.target===BDG.src)bdgClean();});
document.addEventListener('click',function(e){if(BDG.just&&e.target.closest&&e.target.closest('[data-ba="sq"]')){e.stopPropagation();e.preventDefault();}},true);
document.addEventListener('input',function(e){var t=e.target;if(t.id==='bsz'){BD.sz=+t.value;bDraw();}if(t.dataset&&t.dataset.bk){BD.tm[t.dataset.bk].c=t.value;bDraw();}if(t.dataset&&t.dataset.bn){BD.tm[t.dataset.bn].n=t.value.slice(0,16)||BD.tm[t.dataset.bn].n;}});
document.addEventListener('change',function(e){var t=e.target;if(t.id==='bpt'){BD.pitch=t.value;bSize();}if(t.id==='bbg'&&t.files&&t.files[0]){var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){BD.bg=im;bDraw();};im.src=fr.result;};fr.readAsDataURL(t.files[0]);}if(t.dataset&&t.dataset.bn){render(true);}if(t.id==='bfb'&&t.value){bSnap();bAuto(t.value);render(true);setTimeout(function(){bDraw();},60);}if(t.id==='bfr'&&t.value){bSnap();if(t.value==='off')BD.items=BD.items.filter(function(i){return i.team!=='r';});else bPlace('r',t.value);bDraw();t.value='';}});
function vBoard(){var T=[['move','Move'],['arrow','Arrow'],['dash','Dashed'],['line','Line'],['pen','Pen'],['box','Box'],['zone','Zone'],['text','Text']];
 var h='<h2 style="margin:6px 0">Tactics board</h2><p class="small muted">Pick Move to drag players and the ball. Drag a picture from the bench onto the pitch, or tap to pick then tap a spot. Pick a tool to draw. Frames let you animate a move.</p><div class="chips" style="margin-bottom:8px">'+T.map(function(t){return '<button class="chip" style="min-height:44px" data-bt="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div>';
 h+='<div class="row" style="margin:6px 0"><button class="btn" data-ba="pb" style="background:'+BD.tm.b.c+'">Add '+esc(BD.tm.b.n)+'</button><button class="btn" data-ba="pr" style="background:'+BD.tm.r.c+'">Add '+esc(BD.tm.r.n)+'</button><button class="btn" data-ba="del">Remove</button><button class="btn" data-ba="undo">Undo</button></div>';
 h+='<div class="row" style="align-items:center;margin:6px 0"><span class="small muted">Colour</span>'+['#ffffff','#FFB81C','#FFF200','#4ADE80','#60A5FA','#1d3fb5','#FB7185','#ff0000','#444444','#000000'].map(function(c){return '<button aria-label="Colour" data-bc="'+c+'" style="width:36px;height:36px;border-radius:50%;border:2px solid #fff;background:'+c+'"></button>';}).join('')+'</div>';
 h+='<div class="row" style="margin:6px 0"><div class="grow"><label class="small" style="margin:0">'+esc(BD.tm.b.n)+' shape</label><select id="bfb" class="pl" style="width:100%;min-height:48px;background:#0A173A;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px"><option value="">'+(BD.bform?'Shape: '+BD.bform+' (pick to change)':'Choose')+'</option><option>352</option><option>4231</option><option>433</option><option>442</option><option>4141</option><option>343</option></select></div><div class="grow"><label class="small" style="margin:0">'+esc(BD.tm.r.n)+' shape</label><select id="bfr" class="pl" style="width:100%;min-height:48px;background:#0A173A;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px"><option value="">Choose</option><option>352</option><option>4231</option><option>433</option><option>442</option><option value="off">None</option></select></div></div>';
  h+='<details class="pl" style="margin:10px 0"><summary>Board settings</summary>'+
 ['b','r'].map(function(t,i){return '<label class="small">Team '+(i+1)+' name</label><div class="row"><input data-bn="'+t+'" value="'+esc(BD.tm[t].n)+'" maxlength="16" style="flex:1"><input type="color" data-bk="'+t+'" value="'+BD.tm[t].c+'" aria-label="Team '+(i+1)+' colour" style="width:64px;min-height:48px;padding:2px"></div>';}).join('')+
 '<label class="small">Player size</label><div class="row" style="align-items:center"><input type="range" id="bsz" min="0.6" max="1.6" step="0.1" value="'+BD.sz+'" style="flex:1"><button class="btn" data-ba="szr">Reset</button></div>'+
 '<label class="small">Pitch</label><select id="bpt" class="pl" style="width:100%;min-height:48px;background:#0A173A;color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:8px">'+[['full','Full pitch'],['top','Top half'],['bottom','Bottom half'],['third','Attacking third'],['box','Penalty area'],['blank','Plain grass']].map(function(o){return '<option value="'+o[0]+'"'+(BD.pitch===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select>'+
 '<div class="row" style="margin-top:8px"><button class="btn" data-ba="orient">'+(BD.land?'Switch to portrait':'Switch to landscape')+'</button></div>'+
 '<label class="small">Your own picture as the background (a photo of your pitch, say)</label><div class="row"><label class="btn" style="cursor:pointer">My image<input type="file" accept="image/*" id="bbg" style="display:none"></label><button class="btn" data-ba="bgoff">Remove picture</button></div><p class="small muted">The picture stays on this phone and is not saved with boards.</p></details>';
 h+='<div class="row" style="margin:6px 0"><button class="btn'+(BD.lock?' pri':'')+'" data-ba="lock" style="min-height:44px">'+(BD.lock?'Board locked. Tap to edit':'Lock board to scroll')+'</button></div>';h+='<div class="tl-board-wrap" style="margin:8px 0"><canvas id="bdc" style="border-radius:12px;display:block;margin:0 auto;max-width:100%" aria-label="Tactics pitch"></canvas></div>';h+='<div class="card tl-board-gutter" id="tl-board-past" style="margin:4px 0 10px;padding:14px;text-align:center"><p class="small" style="margin:0"><b>Scroll past the board</b></p><p class="small muted" style="margin:4px 0 0">Empty grass lets the page scroll. Or lock the board above so your finger never sticks on the pitch.</p></div>';h+=bSquad();
 h+='<div class="card"><h3 style="margin-top:0">Frames</h3><div class="row"><button class="btn" data-ba="fadd">Add frame</button><button class="btn" data-ba="fupd">Update frame</button><button class="btn" data-ba="fdel">Delete</button></div><div class="row" style="align-items:center"><button class="btn" data-ba="fprev">Back</button><span id="bfi" class="grow small" style="text-align:center"></span><button class="btn" data-ba="fnext">Next</button></div><button class="btn pri block" style="margin-top:8px" data-ba="play">Play or stop</button></div>';
 h+='<div class="row"><button class="btn" data-ba="cleard">Clear lines</button><button class="btn" data-ba="clear">Clear all</button></div><div class="row"><button class="btn pri" data-ba="save">Save on phone</button><button class="btn" data-ba="png">Save picture</button><button class="btn" data-ba="share">Share to Media</button></div><p class="small muted">Share to Media puts the picture on the team page with numbers only, never photos. Check the title has no children\'s names.</p>';
 var L=bLib();h+='<div class="card"><h3 style="margin-top:0">Saved boards</h3>'+(L.length?L.map(function(x,i){return '<div class="it"><div class="grow"><b>'+esc(x.n)+'</b><div class="small muted">'+(x.f&&x.f.length?x.f.length+' frames':'one frame')+'</div></div><button class="btn" data-ba="lib" data-i="'+i+'">Open</button><button class="btn" data-ba="libdel" data-i="'+i+'">Delete</button></div>';}).join(''):'<p class="muted">Nothing saved yet.</p>')+'</div>';
 return h;}

(function(){
function yt(u){var m=u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/))([\w-]{11})/);return m?'https://www.youtube-nocookie.com/embed/'+m[1]+'?rel=0&playsinline=1':null;}
function vm(u){var m=u.match(/vimeo\.com\/(?:video\/)?(\d+)/);return m?'https://player.vimeo.com/video/'+m[1]:null;}
function esc2(t){return String(t).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function show(url,title){var dv=window.driveId&&window.driveId(url);if(dv){window.driveView(dv.id,title||'',dv.folder);return true;}var emb=yt(url)||vm(url),img=/\.(jpe?g|png|gif|webp)(\?|$)/i.test(url);if(!emb&&!img)return false;
 var d=document.createElement('div');d.id='lnkview';d.setAttribute('role','dialog');d.setAttribute('aria-label','Viewer');
 d.style.cssText='position:fixed;inset:0;z-index:2000;background:#000;display:flex;flex-direction:column';
 d.innerHTML='<div style="display:flex;gap:8px;padding:8px;background:#111"><button id="lvx" style="min-height:48px;flex:1;font:inherit;font-weight:700;border-radius:12px;border:1px solid #444;background:#222;color:#fff">Close</button><a href="'+esc2(url)+'" target="_blank" rel="noopener" data-ext="1" style="min-height:48px;flex:1;display:flex;align-items:center;justify-content:center;font-weight:700;border-radius:12px;border:1px solid #444;color:#fff;text-decoration:none">Open in browser</a></div><div style="flex:1;display:flex;align-items:center;justify-content:center;overflow:auto">'+(emb?'<iframe src="'+esc2(emb)+'" style="width:100%;aspect-ratio:16/9;border:0;max-height:100%" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="Video"></iframe>':'<img src="'+esc2(url)+'" alt="" style="max-width:100%;max-height:100%">')+'</div>';
 document.body.appendChild(d);document.getElementById('lvx').onclick=function(){d.remove();};return true;}
window.viewLink=show;
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a||a.dataset.drive)return;var h=a.getAttribute('href')||'';if(!/^https?:/i.test(h))return;if(a.dataset.ext&&!(window.driveId&&window.driveId(h)))return;if(show(h,a.dataset.title||(a.closest('.it')&&(a.closest('.it').querySelector('b')||{}).textContent)||'')){e.preventDefault();e.stopPropagation();}},true);
})();


/* r98: kit choice per fixture. Home default colours from the club kit; Away and Third take free-text colours (no Away colour list in the repo). Falls back to home/away until backend v35 publishes kit fields. */
function kitKey(m){if(!m)return 'H';if(m.kit==='A'||m.kit==='T'||m.kit==='H')return m.kit;return m.ha==='A'?'A':'H';}
function kitText(m){var k=kitKey(m),note=String((m&&m.kitColours)||'').trim();if(k==='A')return note?('Away kit: '+note):'Away kit';if(k==='T')return note?('Third kit: '+note):'Third kit';return note?('Home kit: '+note):'Home kit: dark blue and white stripes, black shorts';}
function kitBring(m){var s=m&&m.surface==='grass'?'Grass pitch, bring studs.':(m&&(m.surface==='3G'||m.surface==='astro')?(m.surface+' pitch, bring moulded boots or astro shoes.'):'');return kitText(m)+(s?'. '+s:'')+(m&&m.bring?'. '+String(m.bring).trim():'')+'. Shin pads and a water bottle.';}
function meetBy(ko){var m=String(ko||'').match(/(\d{1,2}):(\d{2})/);if(!m)return '';var t=(+m[1])*60+(+m[2])-30;if(t<0)t+=1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');}
function destC(m){var v=m.vi;var base=m.addr||m.venue||'';return (v&&v.pc)?(v.pc+' '+base).trim():base;}
function waC(t){if(navigator.share){navigator.share({text:t}).catch(function(){});}else{window.open('https://wa.me/?text='+encodeURIComponent(t));}}
function spine(m){var n=Object.keys(m.lineup||{}).length,rc=!!(m.rc&&m.rc.pub),live=m.status==='live'||m.status==='done',done=m.status==='done';
 var st=[['1 Team sheet',n>=11,'openMatch'],['2 Role cards',rc,'openMatch'],['3 Go live',live,'openMatch'],['4 Review',done,'openMatch']];
 return '<div class="seg" style="margin:6px 0 10px" aria-label="Match day steps">'+st.map(function(x){return '<button class="'+(x[1]?'on':'')+'" data-act="'+x[2]+'" data-id="'+m.id+'">'+(x[1]?'\u2713 ':'')+x[0]+'</button>';}).join('')+'</div>';}
function mdCard(m){var d=new Date(),mm=String(m.ko||'').match(/(\d{1,2}):(\d{2})/),left='';if(mm){var k=new Date(d.getFullYear(),d.getMonth(),d.getDate(),+mm[1],+mm[2]),mins=Math.round((k-d)/60000);left=mins>0?('Kick off in '+(mins>=60?Math.floor(mins/60)+'h ':'')+(mins%60)+'m'):(mins>-100?'Game time':'Full time soon');}
 var v=m.vi,q=destC(m),op=m.ha==='A'?'at '+m.opp:'v '+m.opp;
 var _meetC=(window.TLCD&&TLCD.meetChip)?TLCD.meetChip(m.ko,m.meet):(meetBy(m.ko)?'<span class="tl-meet-chip">Meet by '+esc(meetBy(m.ko))+'</span>':'');
 var h='<div class="card kcard md" id="tl-md-pin"><span class="tag" style="background:#FFB81C;color:#1b1200">Match day</span><h2 style="margin-top:8px">'+esc(op)+'</h2>'+(_meetC?'<div class="tl-cd-meet">'+_meetC+'</div>':'')+'<div class="mdbig">'+esc(left||m.ko)+'</div><p>Kick off <b>'+esc(m.ko)+'</b></p><p class="small"><b>Kit:</b> '+esc(kitText(m))+'</p>'+coachLateBannerHtml();
 if(v&&(v.pc||v.pk||v.tp))h+='<div class="vi">'+(v.pc?'<div>Postcode: <b>'+esc(v.pc)+'</b></div>':'')+(v.pk?'<div>Parking: '+esc(v.pk)+'</div>':'')+(v.tp?'<div>Good to know: '+esc(v.tp)+'</div>':'')+'</div>';
 var nl=Object.keys(m.lineup||{}).length;h+='<div class="row"><button class="btn pri" style="min-height:54px;font-size:18px" data-act="'+(m.status==='plan'&&nl>=11?'goLive':'openMatch')+'" data-id="'+m.id+'">'+(m.status==='plan'&&nl>=11?'Go live':'Open match day')+'</button>'+(m.status==='plan'&&nl>=11?'<button class="btn" data-act="openMatch" data-id="'+m.id+'">Line up</button>':'')+'<button class="btn" data-act="openFA" data-id="'+m.id+'">FA squad list</button>'+(q?'<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(q)+'">Directions</a>':'')+'</div>';
 if(q)h+='<div class="row"><a class="btn" target="_blank" rel="noopener" href="https://waze.com/ul?q='+encodeURIComponent(q)+'&navigate=yes">Waze</a><a class="btn" target="_blank" rel="noopener" href="https://one.network/" data-ext="1">Roadworks</a></div>';
 h+='<h3>Match day alerts</h3><p class="small muted">One tap push to everyone with alerts on, parents and players. You see the words first and can edit them.</p><div class="row wrap2"><button class="btn sm pri" data-act="mdPush" data-k="ko" data-id="'+m.id+'">Kick off reminder</button><button class="btn sm pri" data-act="mdPush" data-k="team" data-id="'+m.id+'">Team is up</button><button class="btn sm" data-act="mdPush" data-k="late" data-id="'+m.id+'">Running late</button><button class="btn sm" data-act="mdPush" data-k="change" data-id="'+m.id+'">Time or pitch change</button><button class="btn sm" data-act="mdPush" data-k="cancel" data-id="'+m.id+'">Postponed</button><button class="btn sm" data-act="mdPush" data-k="ft" data-id="'+m.id+'">Full time</button></div><p id="mdst" class="small muted" role="status"></p>'+
 '<h3>Or WhatsApp</h3><div class="row wrap2"><button class="btn sm" data-act="tell" data-k="late">Running late</button><button class="btn sm" data-act="tell" data-k="change">Time or pitch change</button><button class="btn sm" data-act="tell" data-k="cancel">Postponed</button></div><p class="small muted">Opens WhatsApp with the message ready. Pick the group and send.</p></div>';return h;}
function viCard(m){var v=m.vi||{};return '<div class="card"><h3>Venue tips for parents</h3><p class="small muted">Shows on the team page for this game. Sat nav postcode, where to park, anything useful.</p><label style="margin-top:0">Sat nav postcode</label><input data-vi="pc" value="'+esc(v.pc||'')+'" maxlength="12" placeholder="WN5 0UE"><label>Parking</label><input data-vi="pk" value="'+esc(v.pk||'')+'" maxlength="200" placeholder="On site car park"><label>Good to know</label><input data-vi="tp" value="'+esc(v.tp||'')+'" maxlength="240" placeholder="3G pitch, no metal studs"><button class="btn block" style="margin-top:10px" data-act="viAll">Use for every game at this ground</button></div>';}
function mdMsg(k,m){var o=m?(m.ha==='A'?'at ':'v ')+(m.opp||'opponent'):'today',ko=m&&m.ko?m.ko:'',mb=m&&m.ko?meetBy(m.ko):'',pc=m&&m.vi&&m.vi.pc?m.vi.pc:'',sc=m&&m.events?score(m):null;
 var kit=m?kitText(m):'';var T={ko:'Match day: Latics U15 Blues '+o+'. Kick off '+ko+(mb?', players there by '+mb:'')+(pc?'. Sat nav '+pc:'')+(kit?'. Kit: '+kit:'')+'. See the team page for details.',team:'The team is up for Latics U15 Blues '+o+(kit?'. Kit: '+kit:'')+'. Check the team page.',late:'Latics U15 Blues '+o+': we are running a few minutes late. We will update you as soon as we know more.',change:'Latics U15 Blues '+o+': there is a change to the time or pitch. Please check the team page.',cancel:'Latics U15 Blues '+o+': the game is postponed. The new date will be on the team page.',ft:'Full time, Latics U15 Blues '+o+(sc?': '+sc[0]+'-'+sc[1]+'. ':'. ')+'Thanks for the support.'};
 if(k==='ft'&&sc)T.ft='Full time, Latics U15 Blues '+o+': Latics '+sc[0]+', them '+sc[1]+'. Thanks for the support.'+(m&&m.motm&&S.players[m.motm]&&S.players[m.motm].num?' Man of the match: number '+S.players[m.motm].num+'.':'');return T[k]||'';}
Object.assign(ACT,{
 mdPush:function(d){var m=S.matches[d.id],t=mdMsg(d.k,m),u=prompt('Check the message. Edit it if you like, then press OK to send to everyone with alerts on.',t);if(u===null||u.trim().length<5)u=t;var el=$('#mdst');if(el)el.textContent='Sending';fetch('https://touchline-push.wardyboy11.workers.dev/send',{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({code:CODE,title:'Wigan Junior Latics U15 Blues',body:u.trim().slice(0,180),url:'/parents.html'})}).then(function(r){return r.json();}).then(function(j){if(!j.ok)throw new Error('no');if(el)el.textContent=pushTxt(j);toast('Sent');}).catch(function(){if(el)el.textContent='Not sent. Check your signal and try again.';toast('Not sent');});},
 tell:function(d){var m=Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(x){return !x.deleted&&x.status==='plan'&&x.date>=isoToday();}).sort(function(a,b){return a.date<b.date?-1:1;})[0];var o=m?(m.ha==='A'?'at ':'v ')+m.opp:'today';var T={late:'Latics U15 Blues '+o+': we are running a few minutes late. We will update you as soon as we know more. Tim.',change:'Latics U15 Blues '+o+': there is a change to the time or pitch. Please check the team page for details.',cancel:'Latics U15 Blues '+o+': the game is postponed. We will post the new date on the team page.'};waC(T[d.k]||'');},
 viAll:function(){var m=cur();if(!m||!m.vi){toast('Add a tip first');return;}var key=String(m.addr||m.venue||'').trim().toLowerCase();if(!key){toast('Add the venue name first');return;}var n=0;Object.keys(S.matches).forEach(function(k){var o=S.matches[k];if(!o.deleted&&String(o.addr||o.venue||'').trim().toLowerCase()===key){o.vi=JSON.parse(JSON.stringify(m.vi));touch('match',o);n++;}});toast('Saved for '+n+' game'+(n===1?'':'s'));},
 ps:function(){var on=localStorage.getItem('tl.ps')==='1';try{localStorage.setItem('tl.ps',on?'0':'1');}catch(e){}render(true);}
});
document.addEventListener('change',function(e){var t=e.target,m=cur();if(m&&t.dataset&&t.dataset.vi){m.vi=m.vi||{};m.vi[t.dataset.vi]=t.value.trim();saveM(m);}});

var SK=[
 {k:'pass',g:'Ball skills',n:'Passing',d:'Finding a teammate with your pass'},
 {k:'touch',g:'Ball skills',n:'First touch',d:'Getting the ball under control first time'},
 {k:'drib',g:'Ball skills',n:'Dribbling',d:'Beating a player and keeping the ball'},
 {k:'shot',g:'Ball skills',n:'Finishing',d:'Hitting the target when you get a chance'},
 {k:'head',g:'Ball skills',n:'Heading',d:'Winning headers and heading it safely'},
 {k:'weak',g:'Ball skills',n:'Weaker foot',d:'Using your other foot with confidence'},
 {k:'iq',g:'Game brain',n:'Decisions',d:'Knowing what to do before the ball gets to you'},
 {k:'posn',g:'Game brain',n:'Positioning',d:'Being in the right place with and without the ball'},
 {k:'comm',g:'Game brain',n:'Talking',d:'Helping the team with your voice'},
 {k:'cool',g:'Game brain',n:'Staying calm',d:'Keeping your head when things go wrong'},
 {k:'work',g:'Game brain',n:'Work rate',d:'Pressing, tracking back and going again'},
 {k:'pace',g:'Body',n:'Pace',d:'How quick you are over short and long distances'},
 {k:'fit',g:'Body',n:'Fitness',d:'Still running hard in the last ten minutes'},
 {k:'str',g:'Body',n:'Strength and balance',d:'Staying on your feet in a challenge'},
 {k:'gkh',g:'Keeper',n:'Handling',d:'Catching, parrying and holding on',gk:1},
 {k:'gkd',g:'Keeper',n:'Distribution',d:'Throwing and kicking to a teammate',gk:1}
];
var POSN={GK:'Goalkeeper',RB:'Right back',CB:'Centre back',LB:'Left back',RWB:'Right wing back',LWB:'Left wing back',CDM:'Holding midfield',CM:'Central midfield',CAM:'Attacking midfield',RM:'Right midfield',LM:'Left midfield',RW:'Right wing',LW:'Left wing',ST:'Striker'};
var POSL=['GK','RB','CB','LB','RWB','LWB','CDM','CM','CAM','RM','LM','RW','LW','ST'];
function skWord(v){v=Number(v)||0;return !v?'Slide to rate':v<=3?'Working on it':v<=6?'Getting there':v<=8?'Strong':'A real strength';}

/* ================= profiles, ratings, scouting, development needs ================= */
var SELFD=(function(){try{return JSON.parse(localStorage.getItem('tl.self'))||{};}catch(e){return {};}})();
var labS={mid:'',sel:'',at:0};
var LABACT={};
function loadSelfAll(force){if(!CODE)return;if(!force&&now()-labS.at<60000)return;labS.at=now();call('self.list').then(function(d){SELFD=(d&&d.rows)||{};try{localStorage.setItem('tl.self',JSON.stringify(SELFD));}catch(e){}if(view.tab==='lab'||(view.sheet&&view.sheet.prof))render(true);}).catch(function(){labS.at=0;});}
function sf(p){return SELFD[p.id]||{};}
function profNewer(p){return (sf(p).at||0)>(p.profAt||0);}
function effPos(p){var s=sf(p);return (profNewer(p)&&s.pos&&s.pos.length)?s.pos:(p.pos&&p.pos.length?p.pos:(s.pos||[]));}
function effFoot(p){var s=sf(p);return (profNewer(p)&&s.foot)?s.foot:(p.foot||s.foot||'');}
function nickOf(p){var s=sf(p);return (profNewer(p)&&s.nick)?s.nick:(p.nick||s.nick||'');}
function crOf(p,k){var v=p.cr&&p.cr[k];return v>=1?Number(v):null;}
function srOf(p,k){var v=sf(p).sr&&sf(p).sr[k];return v>=1?Number(v):null;}
function rateAny(p,k){var c=crOf(p,k);return c!==null?c:srOf(p,k);}
function hasCoach(p){return !!(p.cr&&Object.keys(p.cr).length);}
function skList(p){var gk=effPos(p).indexOf('GK')>-1;return SK.filter(function(x){return !x.gk||gk;});}
function skName(k){var o=SK.filter(function(x){return x.k===k;})[0];return o?o.n:k;}
function nextMatchFor(){var td=isoToday();return Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&m.status==='plan'&&!m.pp&&m.date>=td;}).sort(function(a,b){return a.date<b.date?-1:1;})[0]||null;}
function profPairs(p){var out=[];skList(p).forEach(function(x){var v=rateAny(p,x.k);if(v!==null)out.push({k:x.k,n:x.n,v:v});});return out;}
function profSummary(p){var a=profPairs(p).sort(function(x,y){return y.v-x.v;});if(a.length<3)return '<div class="intro">Add a few ratings and this fills in with strengths and what to work on.</div>';
 var top=a.slice(0,3).map(function(x){return x.n+' '+x.v;}).join(', '),low=a.slice(-3).reverse().filter(function(x){return x.v<=6;}).map(function(x){return x.n+' '+x.v;}).join(', ');
 return '<div class="intro"><b>Strengths:</b> '+esc(top)+'.'+(low?'<br><b>Work on:</b> '+esc(low)+'.':'')+(hasCoach(p)?'':'<br><span class="muted">Based on his own scores until you rate him.</span>')+'</div>';}
function profOpen(id){var p=P(id);if(!p)return;loadSelfAll(true);view.sheet={prof:id};var s=sf(p),nx=nextMatchFor();
 var h='<h2>'+esc(p.name)+(nickOf(p)?' ('+esc(nickOf(p))+')':'')+'</h2><p class="small muted">Coaches only. Players and parents never see your ratings or notes.</p>'+profSummary(p);
 h+='<div class="row"><div class="grow"><label style="margin-top:0">Known as</label><input id="pf_nick" maxlength="20" value="'+esc(nickOf(p))+'" placeholder="Nickname"></div><div style="width:130px"><label style="margin-top:0">Foot</label><select id="pf_foot">'+[['','Not set'],['R','Right'],['L','Left'],['B','Both']].map(function(o){return '<option value="'+o[0]+'"'+(effFoot(p)===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></div></div>';
 var mp=(p.mdp&&nx&&p.mdp.mid===nx.id)?p.mdp.txt:'';
 h+='<div class="card" style="border-color:#4ADE80"><h3 style="margin-top:0">Match day point</h3>'+(nx?'<p class="small muted">For the game '+(nx.ha==='A'?'at ':'v ')+esc(nx.opp||'next')+', '+esc(niceDate(nx.date))+'. Shows on his page and his parent\'s page on match day only, then it clears. One thing to do, said positively. For example: Scan before you receive.</p><textarea id="pf_mdp" maxlength="120" style="min-height:60px">'+esc(mp)+'</textarea>':'<p class="small muted">No game in the diary yet to attach a point to.</p>')+'</div>';
 var last='';h+='<h3>Ratings (1 to 10)</h3><p class="small muted">Slide to rate. Leave a slider alone to leave it unrated. His own score shows underneath, only to you.</p>';
 skList(p).forEach(function(x){if(x.g!==last){h+='<div class="small" style="margin:12px 0 0;color:var(--amber);font-weight:700">'+x.g+'</div>';last=x.g;}
  var c=crOf(p,x.k),me=srOf(p,x.k),gap=(c!==null&&me!==null&&Math.abs(c-me)>=3);
  h+='<label style="margin-top:8px"><b>'+x.n+'</b> <span id="rtv_'+x.k+'" class="small" style="color:'+(c?'var(--amber)':'#8fa0cf')+'">'+(c?c+' · '+skWord(c):'Not rated')+'</span></label><input type="range" min="1" max="10" step="1" data-sk="'+x.k+'" data-set="'+(c?1:0)+'" value="'+(c||5)+'" style="width:100%;margin:2px 0">'+(me!==null?'<div class="small muted">Own score '+me+(gap?'. Big gap, worth a chat.':'')+'</div>':'');});
 h+='<h3>Notes</h3><textarea id="pf_note" style="min-height:70px" placeholder="What you saw, what to work on. For example: needs to receive on the back foot to switch play."></textarea>';
 var pn=(p.pn||[]).slice().reverse().slice(0,6);
 if(pn.length)h+='<div class="list" style="margin-top:8px">'+pn.map(function(n,i){return '<div class="it"><div class="grow small"><b>'+esc(new Date(n.at).toLocaleDateString('en-GB',{day:'numeric',month:'short'}))+(n.by?' · '+esc(n.by):'')+'</b><br>'+esc(n.txt)+'</div><button class="btn sm" data-act="pnDel" data-at="'+n.at+'">Remove</button></div>';}).join('')+'</div>';
 h+='<div class="row" style="margin-top:14px"><button class="btn pri grow" data-act="profSave">Save profile</button><button class="btn" data-act="profClose">Close</button></div>';
 openSheet(h);}
LABACT.profOpen=function(d){profOpen(d.id);};
LABACT.profClose=function(){closeSheet();};
LABACT.profSave=function(){var id=view.sheet&&view.sheet.prof,p=P(id);if(!p)return;
 p.nick=($('#pf_nick').value||'').trim().slice(0,20);p.foot=$('#pf_foot').value;p.profAt=now();
 var cr={};[].slice.call(document.querySelectorAll('#sheetin input[data-sk]')).forEach(function(el){if(el.dataset.set==='1')cr[el.dataset.sk]=Number(el.value);});p.cr=cr;p.crAt=now();
 var nt=($('#pf_note').value||'').trim();if(nt){p.pn=(p.pn||[]).concat([{at:now(),by:who()||'Coach',txt:nt.slice(0,300)}]).slice(-40);}
 var nx=nextMatchFor(),mp=$('#pf_mdp');if(mp&&nx){var t=mp.value.trim().slice(0,120);if(t)p.mdp={mid:nx.id,txt:t,by:who()||'Coach',at:now()};else if(p.mdp&&p.mdp.mid===nx.id)delete p.mdp;}
 touch('player',p);closeSheet();toast('Profile saved');render(true);};
LABACT.pnDel=function(d){var p=P(view.sheet&&view.sheet.prof);if(!p)return;var id=view.sheet.prof;p.pn=(p.pn||[]).filter(function(n){return String(n.at)!==d.at;});touch('player',p);profOpen(id);};
document.addEventListener('input',function(e){var t=e.target;if(t.dataset&&t.dataset.sk&&t.type==='range'){t.dataset.set='1';var el=document.getElementById('rtv_'+t.dataset.sk);if(el){el.textContent=t.value+' · '+skWord(t.value);el.style.color='var(--amber)';}}});
/* nickname aware short name */
var _shortName=shortName;shortName=function(p){var n=nickOf(p);return n||_shortName(p);};
/* ---- scouting ---- */
var SCT={danger:'Danger',weak:'Weakness',style:'How they play',set:'Set pieces',other:'Other'};
/* r114: oppKey is defined once, further down, and takes a match or a name. */
function scoutHist(m){var k=oppKey(m);if(!k)return [];var out=[];Object.keys(S.matches).forEach(function(id){var x=S.matches[id];if(x.deleted||x.id===m.id||oppKey(x)!==k)return;(x.scout||[]).forEach(function(n){out.push({n:n,date:x.date});});});return out.sort(function(a,b){return b.date<a.date?-1:1;});}
function scoutLine(n){return '<div class="it"><div class="grow small"><span class="tag">'+esc(SCT[n.tag]||'Note')+'</span> '+(n.num?'<b>#'+esc(n.num)+'</b> ':'')+esc(n.txt)+'</div></div>';}
function scoutCard(m){if(!m||!m.id||m===S.settings.lab)return '';var cur_=(m.scout||[]),hist=scoutHist(m);
 var h='<div class="card"><h3 style="margin-top:0">Scouting notes: '+esc(m.opp||'opposition')+'</h3><p class="small muted">Add them after the game while it is fresh. They show up again next time you play them.</p>';
 h+=cur_.length?'<div class="list">'+cur_.map(function(n){return '<div class="it"><div class="grow small"><span class="tag">'+esc(SCT[n.tag]||'Note')+'</span> '+(n.num?'<b>#'+esc(n.num)+'</b> ':'')+esc(n.txt)+'</div><button class="btn sm" data-act="scoutDel" data-mid="'+m.id+'" data-nid="'+n.id+'">Remove</button></div>';}).join('')+'</div>':'<p class="small muted">No notes for this game yet.</p>';
 h+='<div class="row" style="margin-top:8px"><div style="width:130px"><select id="sc_tag_'+m.id+'">'+Object.keys(SCT).map(function(k){return '<option value="'+k+'">'+SCT[k]+'</option>';}).join('')+'</select></div><div style="width:80px"><input id="sc_num_'+m.id+'" inputmode="numeric" placeholder="Shirt #"></div></div><textarea id="sc_txt_'+m.id+'" style="min-height:60px" placeholder="For example: Striker is quick but a poor finisher. Number 6 passes well but is too aggressive."></textarea><button class="btn pri" style="margin-top:8px" data-act="scoutAdd" data-mid="'+m.id+'">Add note</button>';
 if(hist.length)h+='<h3>From earlier games against them</h3><div class="list">'+hist.slice(0,8).map(function(x){return scoutLine(x.n);}).join('')+'</div>';
 try{cmtLoad();h+=cmtOppHtml(m);}catch(e){}
 return h+'</div>';}
LABACT.scoutAdd=function(d){var m=M(d.mid);if(!m)return;var t=($('#sc_txt_'+d.mid).value||'').trim();if(t.length<3){toast('Write the note first');return;}m.scout=(m.scout||[]).concat([{id:uid(),at:now(),by:who()||'Coach',tag:$('#sc_tag_'+d.mid).value,num:($('#sc_num_'+d.mid).value||'').trim().slice(0,3),txt:t.slice(0,240)}]);saveM(m);toast('Note added');render(true);};
LABACT.scoutDel=function(d){var m=M(d.mid);if(!m)return;m.scout=(m.scout||[]).filter(function(n){return n.id!==d.nid;});saveM(m);render(true);};
/* ---- development needs: feeds the training plan ---- */
function devList(){var out=[];plist().forEach(function(p){var a=profPairs(p).filter(function(x){return x.v<=5;}).sort(function(x,y){return x.v-y.v;}).slice(0,2);var nt=(p.pn||[]).slice(-1)[0];if(!a.length&&!nt)return;out.push({p:p,items:a,note:nt?nt.txt:''});});return out;}
function devScrub(p,t){var names=String(p.name||'').split(/\s+/).concat([nickOf(p)]).filter(function(x){return x&&x.length>1;});names.forEach(function(n){t=t.replace(new RegExp('\\b'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b','gi'),'#'+(p.num||'?'));});return t;}
function devBrief(){var l=devList();if(!l.length)return '';return 'Development needs from coach profiles (shirt numbers only): '+l.map(function(x){return '#'+(x.p.num||'?')+(effPos(x.p).indexOf('GK')>-1?' (GK)':'')+' '+(x.items.map(function(i){return i.n+' '+i.v;}).join(', '))+(x.note?(x.items.length?'; ':' ')+'note: '+devScrub(x.p,x.note).slice(0,100):'');}).join(' | ')+'.';}
function devCard(){var l=devList(),pl=planDraft();var h='<div class="card"><h3 style="margin-top:0">Squad needs from profiles</h3><p class="small muted">Lowest scores and your latest notes. Coaches only. Goes into the brief as shirt numbers, never names.</p>';
 h+=l.length?'<div class="list">'+l.slice(0,12).map(function(x){return '<div class="it" data-act="profOpen" data-id="'+x.p.id+'"><div class="grow small"><b>'+esc(shortName(x.p))+'</b>'+(x.items.length?': '+esc(x.items.map(function(i){return i.n+' '+i.v;}).join(', ')):'')+(x.note?'<br><span class="muted">'+esc(x.note.slice(0,110))+'</span>':'')+'</div></div>';}).join('')+'</div>':'<p class="small muted">Rate a few players on the Team builder or in their profile and the needs show here.</p>';
 return h+'<label class="small" style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" data-act="devTog" '+(pl.useDev===false?'':'checked')+'> Include these in the session brief</label></div>';}
LABACT.devTog=function(){var p=planDraft();p.useDev=(p.useDev===false);touch('settings',S.settings);render(true);};

/* ================= team builder: drag, chemistry, selection review ================= */
var LKC={};
function slotSide(s){return /^R/.test(s.k)?'R':/^L/.test(s.k)?'L':'C';}
function posSide(c){return /^R/.test(c)?'R':/^L/.test(c)?'L':'C';}
function labEdges(form){if(LKC[form])return LKC[form];var s=FORMS[form].s,seen={},E=[];
 s.forEach(function(a,i){var d=[];s.forEach(function(b,j){if(i===j)return;var dx=a.x-b.x,dy=(a.y-b.y)*1.1;d.push({j:j,d:Math.sqrt(dx*dx+dy*dy)});});d.sort(function(x,y){return x.d-y.d;});
  d.slice(0,a.pos==='GK'?2:3).forEach(function(o){var k=Math.min(i,o.j)+'-'+Math.max(i,o.j);if(!seen[k]){seen[k]=1;E.push([Math.min(i,o.j),Math.max(i,o.j)]);}});});
 LKC[form]=E;return E;}
function nodeScore(p,s){var f=fit(p,s.pos),ns=f>=4?1:f===3?0.9:f===2?0.6:f===1?0.3:0,why=[];
 if(f===0)why.push('Not usually a '+s.pos+(effPos(p).length?' (plays '+effPos(p).join(', ')+')':' (no positions set)'));
 else if(f===1)why.push('Same line but not a usual '+s.pos);
 else if(f===2)why.push('Close fit for '+s.pos);
 var S_=slotSide(s),pos=effPos(p),foot=effFoot(p);
 if(S_!=='C'&&pos.length){var has=pos.some(function(c){return posSide(c)===S_||posSide(c)==='C';});if(!has){ns-=0.25;why.push('Plays the other side of the pitch');}}
 if(S_==='L'&&foot==='L')ns+=0.1;else if(S_==='R'&&foot==='R')ns+=0.1;
 else if(S_==='L'&&foot==='R'&&s.pos!=='CB'){why.push('Right footed on the left');}
 else if(S_==='R'&&foot==='L'&&s.pos!=='CB'){why.push('Left footed on the right');}
 return {v:Math.max(0,Math.min(1,ns)),why:why,f:f};}
function labChem(m){var sl=slotsOf(m),E=labEdges(m.formation),N={},L=[];
 sl.forEach(function(s){var pid=m.lineup[s.k];if(pid&&P(pid))N[s.k]=nodeScore(P(pid),s);});
 E.forEach(function(e){var a=sl[e[0]],b=sl[e[1]],na=N[a.k],nb=N[b.k];if(!na||!nb)return;var v=0.4*(na.v+nb.v)/2+0.6*Math.min(na.v,nb.v);L.push({a:a,b:b,v:v,c:v>=0.75?'g':v>=0.45?'a':'r'});});
 var per={},tot=0,n=0;sl.forEach(function(s){var nd=N[s.k];if(!nd)return;var mine=L.filter(function(l){return l.a.k===s.k||l.b.k===s.k;}),avg=mine.length?mine.reduce(function(t,l){return t+l.v;},0)/mine.length:nd.v;var c=0.5*nd.v+0.5*avg;per[s.k]={c:c,n:Math.round(c*10),cls:c>=0.75?'g':c>=0.45?'a':'r'};tot+=c;n++;});
 return {N:N,L:L,per:per,team:n?Math.round(tot/n*100):0,n:n};}
function labPool(){return Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&m.status==='plan'&&m.date>=isoToday();}).sort(function(a,b){return a.date<b.date?-1:1;});}
function labM(){var pool=labPool(),id=labS.mid||(pool[0]&&pool[0].id)||'';if(id!=='scratch'){var m=id&&S.matches[id];if(m&&m.status==='plan'&&!m.deleted){labS.mid=id;return m;}}
 var sc=S.settings.lab;if(!sc){sc=S.settings.lab={formation:'352',lineup:{},avail:{}};}if(!sc.v86){sc.v86=1;if(!Object.keys(sc.lineup||{}).length)sc.formation='352';}if(!sc.avail)sc.avail={};labS.mid='scratch';return sc;}
function labSave(m){if(m===S.settings.lab)touch('settings',S.settings);else saveM(m);}
function labAvail(m,p){return m.avail[p.id]!==false&&!ccRec(p.id);}
function labPush(m){labS.und=labS.und||[];labS.und.push({f:m.formation,l:JSON.stringify(m.lineup)});if(labS.und.length>40)labS.und.shift();}
function labPlace(pid,k){var m=labM(),old=slotOfPlayer(m,pid),prev=m.lineup[k];if(old===k)return;labPush(m);if(old){if(prev)m.lineup[old]=prev;else delete m.lineup[old];}m.lineup[k]=pid;labS.sel='';labSave(m);render(true);}
function labRemove(pid){var m=labM(),k=slotOfPlayer(m,pid);if(k){labPush(m);delete m.lineup[k];labS.sel='';labSave(m);render(true);}}
function labRemap(m,f){var old=m.lineup,ids=Object.keys(old).map(function(k){return old[k];}),nl={},used={};m.formation=f;
 slotsOf(m).forEach(function(s){if(old[s.k]){nl[s.k]=old[s.k];used[old[s.k]]=1;}});
 slotsOf(m).forEach(function(s){if(nl[s.k])return;var best=null,bf=0;ids.forEach(function(id){if(used[id]||!P(id))return;var ft=fit(P(id),s.pos);if(ft>bf){bf=ft;best=id;}});if(best){nl[s.k]=best;used[best]=1;}});m.lineup=nl;}
var ROLEW={0:['gkh','gkd','comm','cool','iq','touch'],1:['posn','head','comm','pace','str','cool','pass'],2:['pass','touch','iq','work','fit','posn','drib'],3:['shot','pace','drib','touch','work','iq']};
function roleRate(p,line){var a=ROLEW[line],t=0,n=0;a.forEach(function(k){var v=rateAny(p,k);if(v!==null){t+=v;n++;}});return n?t/n:null;}
function labAuto(){var m=labM(),pl=plist().filter(function(p){return labAvail(m,p);}),used={},lu={};
 var order=slotsOf(m).slice().sort(function(a,b){return (a.pos==='GK'?0:1)-(b.pos==='GK'?0:1);});
 order.forEach(function(s){var best=null,bs=-1;pl.forEach(function(p){if(used[p.id])return;var f=fit(p,s.pos);if(s.pos==='GK'&&f<3)return;if(s.pos!=='GK'&&effPos(p).length===1&&effPos(p)[0]==='GK')return;var rr=roleRate(p,LINE[s.pos]);var sc=f*10+(rr===null?4:rr)+nodeScore(p,s).v*4;if(sc>bs){bs=sc;best=p;}});if(best){lu[s.k]=best.id;used[best.id]=1;}});
 labPush(m);m.lineup=lu;labS.sel='';labSave(m);render(true);}
/* ---- selection review ---- */
function avgOf(list,k){var t=0,n=0;list.forEach(function(p){var v=rateAny(p,k);if(v!==null){t+=v;n++;}});return n?t/n:null;}
function labReview(m,ch){var sl=slotsOf(m),xi=[],bylnes={0:[],1:[],2:[],3:[]};
 sl.forEach(function(s){var pid=m.lineup[s.k];if(pid&&P(pid)){var p=P(pid);xi.push({p:p,s:s});bylnes[LINE[s.pos]].push(p);}});
 if(xi.length<7)return '<div class="card"><h3 style="margin-top:0">Selection review</h3><p class="small muted">Pick at least seven players and the review shows up here.</p></div>';
 var ps=xi.map(function(x){return x.p;}),rated=ps.filter(function(p){return rateAny(p,'pass')!==null||profPairs(p).length>2;}).length;
 var roleVals=xi.map(function(x){return roleRate(x.p,LINE[x.s.pos]);}).filter(function(v){return v!==null;});
 var ability=roleVals.length?roleVals.reduce(function(a,b){return a+b;},0)/roleVals.length:null;
 var overall=ability===null?null:Math.round(0.6*ability*10+0.4*ch.team);
 var keys=SK.filter(function(x){return !x.gk;}).map(function(x){return {k:x.k,n:x.n,v:avgOf(ps,x.k)};}).filter(function(x){return x.v!==null;}).sort(function(a,b){return b.v-a.v;});
 var good=keys.filter(function(x){return x.v>=6.5;}).slice(0,3),weak=keys.slice().reverse().filter(function(x){return x.v<=5;}).slice(0,3);
 var look=[],watch=[],pn=function(p){return shortName(p);};
 /* shape and balance */
 var posn=xi.filter(function(x){return x.s.pos!=='GK'&&fit(x.p,x.s.pos)<=1;});
 if(posn.length)look.push('Out of position: '+posn.map(function(x){return pn(x.p)+' at '+x.s.pos;}).join(', ')+'. Tell them their job in one line before kick off.');
 var Ls=xi.filter(function(x){return slotSide(x.s)==='L'&&x.s.pos!=='CB'}),Rs=xi.filter(function(x){return slotSide(x.s)==='R'&&x.s.pos!=='CB'});
 if(Ls.length&&Ls.every(function(x){return effFoot(x.p)==='R';}))look.push('Nobody left footed down the left. Expect them to cut inside onto the right foot. Use the touchline to help them.');
 if(Rs.length&&Rs.every(function(x){return effFoot(x.p)==='L';}))look.push('Nobody right footed down the right. Same story the other way.');
 if(!xi.some(function(x){return x.s.pos==='GK'&&fit(x.p,'GK')>=3;}))watch.push('No natural keeper in the side. Give him a clear job: talk, and keep it simple.');
 /* line by line */
 var dpace=avgOf(bylnes[1],'pace'),dcomm=avgOf(bylnes[1].concat(bylnes[0]),'comm'),mtouch=avgOf(bylnes[2],'touch'),mwork=avgOf(bylnes[2],'work'),ashot=avgOf(bylnes[3],'shot'),dhead=avgOf(bylnes[1],'head');
 if(dpace!==null&&dpace<=5)watch.push('Back line is not quick ('+dpace.toFixed(1)+'). Do not leave them one v one in space. Hold a deeper line and keep the ball in front of them.');
 if(dcomm!==null&&dcomm<=5)watch.push('Quiet at the back ('+dcomm.toFixed(1)+'). Nobody loud. Ask your best talker to run the line.');
 if(mtouch!==null&&mtouch<=5)look.push('Midfield first touch is a worry ('+mtouch.toFixed(1)+'). Give them a bounce player and tell them to play first time when pressed.');
 if(mwork!==null&&mwork>=7)look.push('Strong engine in midfield ('+mwork.toFixed(1)+'). Use it: press as a unit and win it high.');
 if(ashot!==null&&ashot<=5)look.push('Finishing could be thin up top ('+ashot.toFixed(1)+'). Chances may not go in. Keep making them and praise the movement.');
 if(dhead!==null&&dhead<=5)watch.push('Not strong in the air at the back. Keep the ball on the floor and defend crosses early.');
 /* individuals */
 var calmL=[],fadeL=[];xi.forEach(function(x){var c=rateAny(x.p,'cool'),f=rateAny(x.p,'fit');if(c!==null&&c<=4)calmL.push(pn(x.p));if(f!==null&&f<=4)fadeL.push(pn(x.p));});
 if(calmL.length)watch.push('Can lose their heads: '+calmL.join(', ')+'. Sit them next to a calm player, agree a signal and know who comes on if it boils over.');
 if(fadeL.length)watch.push('May fade late: '+fadeL.join(', ')+'. Plan the changes around the 45th minute.');
 /* opponent */
 var sc=(m.scout||[]).concat(scoutHist(m).map(function(h){return h.n;}));
 sc.forEach(function(n){var t=String(n.txt||'').toLowerCase();
  if(/quick|pace|fast|rapid/.test(t)&&(n.tag==='danger'||/striker|winger|forward|number|#/.test(t))&&dpace!==null&&dpace<=6)watch.push('Their note: "'+n.txt+'". Our back line is not the quickest. Hold a deeper line.');
  if(/tall|big|aerial|strong|physical/.test(t)&&dhead!==null&&dhead<=6)watch.push('Their note: "'+n.txt+'". We are not the strongest in the air. Defend set pieces early.');});
 var h='<div class="card"><h3 style="margin-top:0">Selection review</h3><div class="row" style="gap:8px;text-align:center"><div class="grow it" style="display:block"><div style="font-size:26px;font-weight:800">'+(overall===null?'?':overall)+'</div><div class="small muted">Rating</div></div><div class="grow it" style="display:block"><div style="font-size:26px;font-weight:800;color:'+(ch.team>=75?'#4ADE80':ch.team>=45?'#FFB81C':'#F87171')+'">'+ch.team+'</div><div class="small muted">Chemistry</div></div><div class="grow it" style="display:block"><div style="font-size:26px;font-weight:800">'+(ability===null?'?':ability.toFixed(1))+'</div><div class="small muted">Ability out of 10</div></div></div>';
 if(rated<xi.length)h+='<p class="small muted" style="margin-top:8px">Only '+rated+' of '+xi.length+' have ratings. Rate the rest in their profiles for a sharper review.</p>';
 if(good.length)h+='<p class="small"><b>Strengths:</b> '+esc(good.map(function(x){return x.n+' '+x.v.toFixed(1);}).join(', '))+'</p>';
 if(weak.length)h+='<p class="small"><b>Weaker areas:</b> '+esc(weak.map(function(x){return x.n+' '+x.v.toFixed(1);}).join(', '))+'</p>';
 if(look.length)h+='<h3>What to look for and support</h3><ul class="small" style="margin:4px 0 0 18px;padding:0">'+look.map(function(t){return '<li>'+esc(t)+'</li>';}).join('')+'</ul>';
 if(watch.length)h+='<h3>Dangers to watch</h3><ul class="small" style="margin:4px 0 0 18px;padding:0">'+watch.map(function(t){return '<li>'+esc(t)+'</li>';}).join('')+'</ul>';
 if(!look.length&&!watch.length)h+='<p class="small">No red flags from what is rated so far.</p>';
 h+='<button class="btn block" style="margin-top:12px" data-act="labAsk">Get a second opinion from the staff</button><p class="small muted">Ratings and chemistry are for you and Deano only. Never show them to players or parents.</p></div>';
 labS.ask=ratingsBrief(m,xi,ch,overall);return h;}
function ratingsBrief(m,xi,ch,overall){return 'Review this U15 selection for me. Formation '+m.formation+(m.opp?', against '+m.opp:'')+'. Use shirt numbers only. Team chemistry '+ch.team+'/100'+(overall!==null?', rating '+overall:'')+'. Line up: '+xi.map(function(x){var ks=profPairs(x.p).sort(function(a,b){return b.v-a.v;});return x.s.pos+' #'+(x.p.num||'?')+' (foot '+(effFoot(x.p)||'?')+', plays '+(effPos(x.p).join('/')||'?')+(ks.length?'; best '+ks.slice(0,2).map(function(i){return i.n+' '+i.v;}).join(', ')+'; work on '+ks.slice(-2).map(function(i){return i.n+' '+i.v;}).join(', '):'')+')';}).join('; ')+'. Tell me strengths, weaknesses, what to look for to support the side and what to watch out for. Plain Northern English, short lines.';}
LABACT.labAsk=function(){view.askq=labS.ask||'';view.askA='';view.tab='ask';render();window.scrollTo(0,0);toast('Edit it if you like, then tap send');};
/* ---- view ---- */
function labAv(p){var u=view.photos[p.id];return u?'<img class="av" src="'+u+'" alt="">':'<span class="num">'+esc(p.num||'')+'</span>';}
function vLab(){loadSelfAll();var m=labM(),pool=labPool(),ch=labChem(m),sl=slotsOf(m),sel=labS.sel||'',selK=sel.indexOf('k:')===0?sel.slice(2):'',selP=(!selK&&sel)?P(sel):null,selOn=selP?slotOfPlayer(m,selP.id):null,tgtPos=selK?(sl.filter(function(x){return x.k===selK;})[0]||{}).pos:selOn?(sl.filter(function(x){return x.k===selOn;})[0]||{}).pos:'';
 var h=intro('Pick the side. Tap a bench player to put him on. Tap a player on the pitch, then another player or a bench player, to swap. Tap him twice to take him off. Coaches only.');
 h+='<div class="card labbar"><select data-lab="mid" aria-label="Building for">'+pool.map(function(x){return '<option value="'+x.id+'"'+(labS.mid===x.id?' selected':'')+'>'+(x.ha==='A'?'at ':'v ')+esc(x.opp||'opponent')+', '+esc(niceDate(x.date))+'</option>';}).join('')+'<option value="scratch"'+(labS.mid==='scratch'?' selected':'')+'>Practice team</option></select><select data-lab="form" aria-label="Shape" class="labf">'+Object.keys(FORMS).map(function(k){return '<option value="'+k+'"'+(m.formation===k?' selected':'')+'>'+FORMS[k].n.split('').join('-')+'</option>';}).join('')+'</select><button class="btn" data-act="labUndo"'+((labS.und&&labS.und.length)?'':' disabled')+'>Undo</button><button class="btn" data-act="labAuto">Suggest</button><button class="btn" data-act="labClear">Clear</button></div>';
 var inIds={};Object.keys(m.lineup).forEach(function(k){inIds[m.lineup[k]]=1;});
 var bl=plist().filter(function(p){return !inIds[p.id];}).sort(function(a,b){return (labAvail(m,a)?0:1)-(labAvail(m,b)?0:1)||(Number(a.num)||99)-(Number(b.num)||99);});
 var strip=bl.map(function(p){var off=!labAvail(m,p),cls='lp'+(off?' off':'')+(sel===p.id?' sel':'');if(tgtPos&&!off){var f=fit(p,tgtPos);cls+=f>=3?' hg':f>=1?' ha':'';}return '<button class="'+cls+'" data-act="lpick" data-id="'+p.id+'" data-drag="pl" data-pid="'+p.id+'">'+labAv(p)+'<span class="lpn">'+esc(shortName(p))+'</span><span class="lpp">'+esc(effPos(p)[0]||'')+(effFoot(p)?' '+effFoot(p):'')+'</span></button>';}).join('')||'<p class="small muted" style="margin:6px">Everyone is on the pitch.</p>';
 var svg='<svg class="lk" viewBox="0 0 100 100" preserveAspectRatio="none">'+ch.L.map(function(l){return '<line x1="'+l.a.x+'" y1="'+(l.a.y*0.97+1)+'" x2="'+l.b.x+'" y2="'+(l.b.y*0.97+1)+'" class="'+l.c+'"/>';}).join('')+'</svg>';
 var slots=sl.map(function(s){var pid=m.lineup[s.k],p=pid?P(pid):null,pr=p?ch.per[s.k]:null,cls='lsl'+(p?'':' empty');
  if(selP&&!selOn){var f=fit(selP,s.pos);cls+=f>=3?' hg':f>=1?' ha':' tg';}
  else if(selOn||selK){if(s.k===selOn||s.k===selK)cls+=' on';else cls+=' tg';}
  return '<button class="'+cls+'" data-act="lslot" data-k="'+s.k+'"'+(p?' data-drag="slot" data-pid="'+pid+'"':'')+' style="left:'+s.x+'%;top:'+(s.y*0.97+1)+'%"><span class="lav '+(pr?pr.cls:'')+'">'+(p?labAv(p):'<span class="num">'+s.pos+'</span>')+'</span>'+(pr?'<span class="chm '+pr.cls+'">'+pr.n+'</span>':'')+'<span class="nm">'+(p?esc(shortName(p)):'+ '+s.pos)+'</span></button>';}).join('');
 var n=Object.keys(m.lineup).length,act;
 if(selOn)act='<span class="grow small"><b>#'+esc(selP.num||'')+' '+esc(shortName(selP))+'</b> at '+esc(tgtPos)+'. Tap another player to swap.</span><button class="btn" data-act="labTake" data-id="'+selP.id+'">Take off</button><button class="btn" data-act="labWhy" data-k="'+selOn+'">Why</button><button class="btn" data-act="labDesel">Cancel</button>';
 else if(selP)act='<span class="grow small"><b>#'+esc(selP.num||'')+' '+esc(shortName(selP))+'</b>. Tap a spot. Green suits him.</span><button class="btn" data-act="labDesel">Cancel</button>';
 else if(selK)act='<span class="grow small">Empty '+esc(tgtPos)+'. Tap a bench player. Green suits the spot.</span><button class="btn" data-act="labDesel">Cancel</button>';
 else act='<span class="grow small muted">'+n+' of 11 picked. Tap any player to start.</span>';
 h+='<div class="lab" id="labroot"><div class="labp"><div class="pitch"><svg viewBox="0 0 100 124" preserveAspectRatio="none"><rect x="2" y="2" width="96" height="120"/><line x1="2" y1="62" x2="98" y2="62"/><circle cx="50" cy="62" r="11"/><rect x="24" y="2" width="52" height="20"/><rect x="38" y="2" width="24" height="8"/><rect x="24" y="102" width="52" height="20"/><rect x="38" y="114" width="24" height="8"/></svg>'+svg+slots+'</div></div><div class="labside"><div class="labact" id="labact">'+act+'</div><div class="small muted labbh">Bench ('+bl.length+')</div><div class="strip" id="labstrip">'+strip+'</div></div></div>';
 h+='<p class="small muted" style="margin:6px 0">Green ring = suits that spot. Amber = can do a job. Grey = not available this week. The badge number is chemistry out of 10. You can still hold and drag if you prefer.</p>';
 h+=labReview(m,ch);
 if(m!==S.settings.lab)h+=scoutCard(m);
 return h;}
LABACT.lpick=function(d){if(DGX.just)return;var m=labM(),sel=labS.sel||'',id=d.id,p=P(id);
 if(sel.indexOf('k:')===0){labPlace(id,sel.slice(2));return;}
 if(sel&&sel!==id&&slotOfPlayer(m,sel)){labPlace(id,slotOfPlayer(m,sel));return;}
 if(sel===id){labS.sel='';render(true);return;}
 var empt=slotsOf(m).filter(function(s){return !m.lineup[s.k];});
 if(!sel&&p&&labAvail(m,p)&&empt.length){var best=empt[0],bf=-1;empt.forEach(function(s){var f=fit(p,s.pos)*10+nodeScore(p,s).v;if(s.pos==='GK'&&fit(p,'GK')<3)f-=40;if(f>bf){bf=f;best=s;}});labPlace(id,best.k);toast('#'+(p.num||'')+' on at '+best.pos+'. Tap him to move him.');return;}
 labS.sel=id;render(true);};
LABACT.lslot=function(d){if(DGX.just)return;var m=labM(),pid=m.lineup[d.k],sel=labS.sel||'';
 if(sel.indexOf('k:')===0){var k0=sel.slice(2);if(k0===d.k||!pid){labS.sel=(k0===d.k)?'':'k:'+d.k;render(true);return;}labPlace(pid,k0);return;}
 if(sel){if(sel===pid){labRemove(pid);toast('Taken off. Undo puts him back.');return;}labPlace(sel,d.k);return;}
 labS.sel=pid?pid:'k:'+d.k;render(true);};
LABACT.labDesel=function(){labS.sel='';render(true);};
LABACT.labWhy=function(d){labDetail(labM(),d.k);};
LABACT.labUndo=function(){var u=labS.und&&labS.und.pop();if(!u)return;var m=labM();m.formation=u.f;m.lineup=JSON.parse(u.l);labS.sel='';labSave(m);render(true);};
LABACT.labAuto=function(){var m=labM();if(Object.keys(m.lineup).length>3&&!confirm('Replace the current side with a suggestion?'))return;labAuto();};
LABACT.labClear=function(){var m=labM();labPush(m);m.lineup={};labS.sel='';labSave(m);render(true);};
function labDetail(m,k){var ch=labChem(m),sl=slotsOf(m),s=sl.filter(function(x){return x.k===k;})[0],p=P(m.lineup[k]),nd=ch.N[k];view.sheet={lab:k};
 var h='<h2>'+esc(p.name)+(nickOf(p)?' ('+esc(nickOf(p))+')':'')+' at '+esc(s.pos)+'</h2><p class="small muted">Plays: '+esc(effPos(p).join(', ')||'not set')+(effFoot(p)?'. Foot: '+({R:'right',L:'left',B:'both'}[effFoot(p)]):'')+'</p>';
 h+='<div class="card"><h3 style="margin-top:0">In this position</h3><p class="small">'+(nd&&nd.why.length?esc(nd.why.join('. '))+'.':'Natural fit.')+'</p></div>';
 var links=ch.L.filter(function(l){return l.a.k===k||l.b.k===k;});
 if(links.length)h+='<div class="card"><h3 style="margin-top:0">Chemistry with neighbours</h3><div class="list">'+links.map(function(l){var o=l.a.k===k?l.b:l.a,q=P(m.lineup[o.k]),nn=ch.N[o.k];return '<div class="it"><span class="tag '+(l.c==='g'?'good':l.c==='a'?'warn':'bad')+'">'+(l.c==='g'?'Green':l.c==='a'?'Amber':'Red')+'</span><div class="grow small"><b>'+esc(shortName(q))+'</b> at '+o.pos+(nn&&nn.why.length?'<br><span class="muted">'+esc(nn.why.join('. '))+'</span>':'')+'</div></div>';}).join('')+'</div></div>';
 h+='<div class="row"><button class="btn grow" data-act="profOpen" data-id="'+p.id+'">Profile and ratings</button><button class="btn grow" data-act="labTake" data-id="'+p.id+'">Take off pitch</button></div><div class="row"><button class="btn grow" data-act="profClose">Close</button></div>';
 openSheet(h);}
LABACT.labTake=function(d){closeSheet();labRemove(d.id);};
document.addEventListener('change',function(e){var t=e.target;if(!t.dataset||!t.dataset.lab)return;var m=labM();if(t.dataset.lab==='mid'){labS.mid=t.value;labS.sel='';render(true);}else if(t.dataset.lab==='form'){labPush(m);labRemap(m,t.value);labSave(m);render(true);}});
/* ---- drag and drop ---- */
var DGX={g:null,just:0,timer:null,sx:0,sy:0,src:null,over:null};
function dgTarget(x,y){var el=document.elementFromPoint(x,y);if(!el)return null;var sl=el.closest('.lsl');if(sl)return {t:'slot',k:sl.dataset.k,el:sl};if(el.closest('.strip'))return {t:'strip'};return null;}
function dgClean(){if(DGX.g){DGX.g.remove();DGX.g=null;}if(DGX.over){DGX.over.classList.remove('dgo');DGX.over=null;}clearTimeout(DGX.timer);DGX.src=null;DGX.active=false;}
document.addEventListener('pointerdown',function(e){var el=e.target.closest&&e.target.closest('[data-drag]');if(!el||!document.getElementById('labroot'))return;if(e.pointerType==='mouse'&&e.button!==0)return;
 DGX.src=el;DGX.sx=e.clientX;DGX.sy=e.clientY;DGX.active=false;clearTimeout(DGX.timer);
 DGX.timer=setTimeout(function(){if(!DGX.src)return;DGX.active=true;var g=document.createElement('div');g.className='dgg';g.innerHTML=DGX.src.querySelector('.av,.num')?DGX.src.querySelector('.av,.num').outerHTML:'';g.style.left=DGX.sx+'px';g.style.top=DGX.sy+'px';document.body.appendChild(g);DGX.g=g;try{if(navigator.vibrate)navigator.vibrate(15);}catch(x){}},230);});
document.addEventListener('pointermove',function(e){if(!DGX.src)return;if(!DGX.active){if(Math.abs(e.clientX-DGX.sx)+Math.abs(e.clientY-DGX.sy)>10&&!DGX.g){clearTimeout(DGX.timer);if(e.pointerType==='mouse'){DGX.active=true;var g=document.createElement('div');g.className='dgg';g.innerHTML=DGX.src.querySelector('.av,.num')?DGX.src.querySelector('.av,.num').outerHTML:'';document.body.appendChild(g);DGX.g=g;}else{DGX.src=null;}}if(!DGX.active)return;}
 if(DGX.g){DGX.g.style.left=e.clientX+'px';DGX.g.style.top=e.clientY+'px';}
 var t=dgTarget(e.clientX,e.clientY);if(DGX.over&&(!t||t.el!==DGX.over)){DGX.over.classList.remove('dgo');DGX.over=null;}if(t&&t.el&&t.t==='slot'){t.el.classList.add('dgo');DGX.over=t.el;}e.preventDefault();});
document.addEventListener('pointerup',function(e){if(!DGX.src)return;var was=DGX.active,src=DGX.src,pid=src.dataset.pid;if(was){var t=dgTarget(e.clientX,e.clientY);DGX.just=1;setTimeout(function(){DGX.just=0;},350);dgClean();
  if(t&&t.t==='slot')labPlace(pid,t.k);else if(t&&t.t==='strip'&&src.dataset.drag==='slot')labRemove(pid);else if(!t&&src.dataset.drag==='slot')labRemove(pid);}else dgClean();});
document.addEventListener('pointercancel',function(){dgClean();});
document.addEventListener('touchmove',function(e){if(DGX.active)e.preventDefault();},{passive:false});
document.addEventListener('contextmenu',function(e){if(e.target.closest&&e.target.closest('#labroot'))e.preventDefault();});
document.addEventListener('click',function(e){if(DGX.just&&e.target.closest&&e.target.closest('[data-drag]')){e.stopPropagation();e.preventDefault();}},true);
function labFit(){var bar=document.querySelector('.labbar'),pt=document.querySelector('.labp .pitch'),sd=document.querySelector('.labside'),nv=document.querySelector('nav.tabs');if(!bar||!pt||!sd)return;var wide=window.innerWidth>=900,av=window.innerHeight-(nv?nv.offsetHeight:0)-bar.offsetHeight-(wide?0:sd.offsetHeight+6)-22,w=Math.max(220,Math.floor(av*100/124));pt.style.width=wide?Math.min(w,640)+'px':'min(100%,'+w+'px)';}
function labAfter(){labFit();if(!labS.ent)labS.ent=Date.now();if(Date.now()-labS.ent<1500)setTimeout(function(){var bar=document.querySelector('.labbar');if(bar)window.scrollTo(0,bar.getBoundingClientRect().top+window.scrollY-6);},0);if(!labS.rz){labS.rz=1;window.addEventListener('resize',labFit);}}

Object.keys(LABACT).forEach(function(k){ACT[k]=LABACT[k];});Object.keys(LIBACT).forEach(function(k){ACT[k]=LIBACT[k];});

var CHK=['Team sheet done and shared','Balls (ten size five) and bibs','Cones, first aid kit and ice pack','Water for every player','Kit bag labels checked','Referee and opposition contact confirmed','Lifts sorted for away games','FA Full Time result to enter after'];
function chkState(){var d={};try{d=JSON.parse(localStorage.getItem('tl.chk'))||{};}catch(e){}if(d.d!==isoToday())d={d:isoToday()};return d;}
function mdPrefetch(m){if(view.pf===m.id)return;view.pf=m.id;setTimeout(function(){try{sync(false);}catch(e){}try{loadPhotos();}catch(e){}try{fetch('./',{cache:'reload'}).catch(function(){});}catch(e){}},1500);}

function coachNiggleList(){var L=(S&&S.niggle)||(view.hub&&view.hub.niggle)||[];if(!Array.isArray(L))L=[];var td=isoToday();return L.filter(function(x){return x&&String(x.date||'')===td&&(!x.areas||x.areas.indexOf('none')<0);});}
function coachNiggleForNum(num){num=String(num||'');return coachNiggleList().filter(function(x){return String(x.num)===num;})[0]||null;}
function coachNiggleBannerHtml(){var L=coachNiggleList();if(!L.length)return '';return '<div class="tl-niggle-banners" style="padding:0 0 8px">'+L.map(function(x){var areas=(x.areas||[]).join(', ');return '<div class="card tl-niggle-banner"><b>No. '+esc(String(x.num))+': '+esc(areas)+'</b><div class="small muted">Pre-game niggle · coaches only · if it hurts, stop</div></div>';}).join('')+'</div>';}
function coachLateList(){var L=(S&&S.late)||(view.hub&&view.hub.late)||[];if(!Array.isArray(L))L=[];var td=isoToday();return L.filter(function(x){return x&&!x.undone&&String(x.date||'')===td;});}
function coachLateBannerHtml(){var L=coachLateList();if(!L.length)return '';return '<div class="tl-late-banners" style="padding:0 0 8px">'+L.map(function(x){var lab=(window.TLCD&&TLCD.lateLabel)?TLCD.lateLabel(x.num,x.mins):('No. '+x.num+' running late, about '+x.mins+' mins');return '<div class="card tl-late-banner" data-late-id="'+esc(x.id||'')+'"><b>'+esc(lab)+'</b><div class="small muted">'+(x.kind==='train'?'Training':'Match day')+' · coaches only</div></div>';}).join('')+'</div>';}
function coachLateForNum(num){num=String(num||'');return coachLateList().filter(function(x){return String(x.num)===num;})[0]||null;}
function loadLate(){if(!CODE||API.indexOf('__'+'API__')>-1){S.late=S.late||[];return Promise.resolve();};return call('late.list').then(function(r){S.late=(r&&r.rows)||[];view.hub=view.hub||{};view.hub.late=S.late;}).catch(function(){S.late=S.late||[];});}

/* r104: matchday travel. Coach phones only (Tim and Deano via notify_ / alert.send).
   Never the family web push. The shared list exists only when travel.send and travel.list
   are on the server. A missing action does not write a synced list. */
var TRAVEL={rows:[],seen:{},listOk:null};
try{TRAVEL.seen=JSON.parse(localStorage.getItem('tl.travel.seen')||'{}')||{};}catch(e){TRAVEL.seen={};}
function travelMark(id){if(!id)return;TRAVEL.seen[id]=1;try{localStorage.setItem('tl.travel.seen',JSON.stringify(TRAVEL.seen));}catch(e){}}
function travelWho(){var w=who()||'Coach';return (w==='Tim'||w==='Deano')?w:'Coach';}
function travelLine(row){
 if(!row)return '';
 if(row.line)return row.line;
 var by=row.by||'Coach';
 if(row.kind==='late')return by+' is running late'+(row.mins?', about '+row.mins+' minutes':'')+'.';
 if(row.kind==='traffic')return by+' is stuck in traffic.';
 if(row.kind==='cant')return by+' cannot make it.';
 return by+': '+(row.text||'Travel note');
}
function travelMissing(e){return /unknown|not found|no such|action/i.test(String(e&&e.message||e||''));}
function travelSpeak(row){
 if(!row||!row.id||TRAVEL.seen[row.id])return;
 travelMark(row.id);
 var line=travelLine(row);
 if(window.TLVoice&&TLVoice.speak)TLVoice.speak('Travel alert. '+line);
 else say('Travel alert. '+line);
}
function travelMatch(){
 var td=isoToday();
 var ms=Object.keys(S.matches||{}).map(function(k){return S.matches[k];}).filter(function(m){
  if(!m||m.deleted||m.pp||m.date!==td||m.status==='done')return false;
  if(m.comp==='Training'||m.kind==='train'||/train/i.test(m.opp||''))return false;
  return true;
 });
 return ms[0]||null;
}
function travelSendDo(kind){
 var by=travelWho(),mins='',text='';
 if(kind==='late'){mins=String((($('#tl-travel-eta')||{}).value)||'15').replace(/\D/g,'').slice(0,3)||'15';}
 if(kind==='custom'){text=String((($('#tl-travel-custom')||{}).value)||'').trim().slice(0,160);if(text.length<3){toast('Type a short note first');return;}}
 var id='T'+Date.now().toString(36);
 var row={id:id,by:by,kind:kind,mins:mins,text:text,date:isoToday(),at:Date.now(),line:''};
 row.line=travelLine(row);
 travelMark(id);
 var el=$('#tl-travel-st');if(el)el.textContent='Sending to Tim and Deano only';
 function phoneOnly(sent){
  TRAVEL.listOk=false;
  if(el)el.textContent=sent
   ?'Sent by coach phone alert to Tim and Deano only. The shared travel list is not on the server, so it is not stored for the other app.'
   :'The coach phone alert did not go. Nothing was stored.';
  toast(sent?'Sent to coaches only':'Not sent');
  render(true);
 }
 call('travel.send',{id:id,by:by,kind:kind,mins:mins,text:text,date:row.date}).then(function(){
  TRAVEL.listOk=true;
  TRAVEL.rows=(TRAVEL.rows||[]).filter(function(r){return r.id!==id;}).concat([row]);
  if(el)el.textContent='Sent to Tim and Deano only. Families do not get this.';
  toast('Sent to coaches only');
  render(true);
 }).catch(function(e){
  if(!travelMissing(e)){
   if(el)el.textContent='Not sent. Check your signal and try again. Nothing was stored.';
   toast('Not sent');
   return;
  }
  /* alert.send is notify_ to the two coach phones. It does not write a travel row and does not call the family push. */
  call('alert.send',{title:'Travel',msg:row.line,level:kind==='cant'?'urgent':'normal'}).then(function(r){
   phoneOnly(!!(r&&r.sent));
  }).catch(function(){phoneOnly(false);});
 });
}
function travelPoll(){
 if(!CODE||document.visibilityState==='hidden')return;
 if(!API||String(API).indexOf('__'+'API__')>-1)return;
 call('travel.list').then(function(d){
  TRAVEL.listOk=true;
  var rows=(d&&d.rows)||[];
  TRAVEL.rows=rows;
  rows.forEach(travelSpeak);
 }).catch(function(e){if(travelMissing(e))TRAVEL.listOk=false;});
}
function travelCard(){
 if(!travelMatch())return '';
 var recent=(TRAVEL.rows||[]).slice(-4);
 var h='<div class="card" id="tl-travel" style="border-color:#FFB81C"><span class="tag" style="background:#6b4a0a">Coaches only</span><h3 style="margin-top:8px">Travel issues</h3><p class="small muted">Matchday. Coach phone alert to Tim and Deano only. Families do not get this. When the shared list is on the server, an open app reads a new alert aloud.</p>';
 if(TRAVEL.listOk===false)h+='<p class="small">The shared travel list is not on the server yet. A send uses the coach phone alert only. It is not stored for the other app.</p>';
 h+='<label class="small" for="tl-travel-eta">Running late, ETA minutes</label><input id="tl-travel-eta" type="number" min="1" max="180" value="15" inputmode="numeric">';
 h+='<div class="row wrap2" style="margin-top:8px"><button type="button" class="btn pri grow" data-act="travelSend" data-k="late">Running late</button><button type="button" class="btn grow" data-act="travelSend" data-k="traffic">Traffic</button><button type="button" class="btn grow" data-act="travelSend" data-k="cant">Can\'t make it</button></div>';
 h+='<label class="small" for="tl-travel-custom">Custom</label><input id="tl-travel-custom" maxlength="160" placeholder="Short note for the other coach">';
 h+='<button type="button" class="btn block" style="margin-top:8px" data-act="travelSend" data-k="custom">Send custom</button>';
 h+='<p id="tl-travel-st" class="small" role="status"></p>';
 if(recent.length)h+='<div class="small" style="margin-top:8px">'+recent.map(function(r){return '<div>'+esc(travelLine(r))+'</div>';}).join('')+'</div>';
 return h+'</div>';
}
function travelCommsCard(){
 var L=(TRAVEL.listOk?TRAVEL.rows:[]).slice(-6).reverse();
 var h='<div class="card" id="tl-travel-comms"><h3>Travel alerts</h3><p class="small muted">Coach only. These do not go to parents or players. Shown from the server list only.</p>';
 if(TRAVEL.listOk===false)h+='<p class="small">Shared list is not on the server. Phone alerts still go to Tim and Deano only, and nothing is stored here.</p>';
 else if(!L.length)h+='<p class="small muted">None today.</p>';
 else h+=L.map(function(r){return '<div class="it" style="cursor:default"><div class="grow small"><b>'+esc(travelLine(r))+'</b><div class="muted">'+esc(r.date||'')+'</div></div></div>';}).join('');
 return h+'</div>';
}
function commsDrafts(){return S.settings.commsDrafts||(S.settings.commsDrafts=[]);}
function commsDraftAdd(text){
 text=String(text||'').replace(/[\u2013\u2014]/g,' - ').trim().slice(0,400);
 if(!text)return null;
 var d={id:'D'+Date.now().toString(36),text:text,at:Date.now(),status:'draft'};
 commsDrafts().unshift(d);while(commsDrafts().length>20)commsDrafts().pop();
 touch('settings',S.settings);
 return d;
}
function commsDraftSend(id){
 var d=commsDrafts().filter(function(x){return x.id===id;})[0];
 if(!d||d.status==='sent')return;
 call('alert.send',{title:'Latics message',msg:d.text,level:'normal'}).then(function(){d.status='sent';touch('settings',S.settings);toast('Sent to Tim and Deano');render(true);}).catch(function(e){toast((e&&e.message)||'Not sent. It is still a draft.');});
}
function commsDraftCard(){
 var D=commsDrafts().filter(function(d){return d.status!=='gone';}).slice(0,8);
 var h='<div class="card" id="tl-comms-drafts"><h3>Draft messages</h3><p class="small muted">From the voice assistant. Nothing is sent until you tap Confirm send. Confirm send goes to Tim and Deano only, not to families.</p>';
 if(!D.length)h+='<p class="small muted">No drafts.</p>';
 else h+=D.map(function(d){return '<div class="it" style="cursor:default;flex-wrap:wrap"><div class="grow small"><b>'+esc(d.text)+'</b><div class="muted">'+(d.status==='sent'?'Sent':'Draft')+'</div></div>'+(d.status==='sent'?'':'<button type="button" class="btn sm pri" data-act="commsDraftSend" data-id="'+esc(d.id)+'">Confirm send</button>')+'</div>';}).join('');
 return h+'</div>';
}
/* ---------- Release 108: compact coach Today. Today, Coming up, Players' voice, Things to do, then everything else folded. ---------- */
function accOpen(id){view.acc=view.acc||{};return !!view.acc[id];}
function accToggle(id,el){view.acc=view.acc||{};view.acc[id]=!!el.open;}
document.addEventListener('toggle',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('tl-acc')&&t.id)accToggle(t.id.replace(/^sec-/,''),t);},true);
function coachAcc(id,title,sum,inner,extra){return '<details class="tl-sec tl-acc" id="sec-'+id+'"'+(accOpen(id)?' open':'')+'><summary><span class="tl-acc-h"><span class="tl-acc-t">'+title+'</span>'+(sum?'<span class="tl-acc-s">'+sum+'</span>':'')+'</span></summary>'+(extra||'')+'<div class="tl-sec-body">'+inner+'</div></details>';}
function coachFold(id,title,inner){if(!inner)return '';return coachAcc(id,title,'',inner);}
function isTrainM(m){return m.comp==='Training'||/train/i.test(m.opp||'')||m.kind==='train';}
function hhmmAdd(t,mins){var p=/^(\d{1,2}):(\d{2})/.exec(t||'');if(!p)return '';var x=(+p[1])*60+(+p[2])+mins;x=((x%1440)+1440)%1440;return ('0'+Math.floor(x/60)).slice(-2)+':'+('0'+(x%60)).slice(-2);}
function dayItems(d){var L=[],seen={};
 Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&m.status!=='done'&&m.date===d;}).forEach(function(m){var tr=isTrainM(m),k=tr?'train':'match';if(seen[k])return;seen[k]=1;L.push(tr?{kind:'train',start:m.ko||'',end:m.end||hhmmAdd(m.ko,60),venue:m.venue||m.addr||'',id:m.id}:{kind:'match',label:(m.ha==='A'?'at ':'v ')+(m.opp||'Match'),start:m.ko||'',venue:m.venue||m.addr||'',id:m.id});});
 (S.settings.posts||[]).filter(function(p){return p.date===d&&!p.deleted;}).forEach(function(p){var k=p.type==='match'?'match':'train';if(seen[k])return;seen[k]=1;L.push(k==='train'?{kind:'train',start:p.time||'',end:hhmmAdd(p.time,60),venue:p.place||''}:{kind:'match',label:p.title||'Match',start:p.time||'',venue:p.place||''});});
 if(!seen.train&&sessAll().some(function(x){return x.date===d;})){seen.train=1;L.push({kind:'train',start:'',end:'',venue:''});}
 return L;}
function dayLine(it){if(it.kind==='train')return 'Training'+(it.start?' '+it.start+(it.end?' to '+it.end:''):' today');return it.label+(it.start?', kick off '+it.start:'');}
function weekCount(td){var e=addDays(td,6),k={};
 Object.keys(S.matches).map(function(k2){return S.matches[k2];}).filter(function(m){return !m.deleted&&m.status!=='done'&&m.date>=td&&m.date<=e;}).forEach(function(m){k[(isTrainM(m)?'t':'m')+m.date]=1;});
 (S.settings.posts||[]).filter(function(p){return !p.deleted&&p.date>=td&&p.date<=e;}).forEach(function(p){k[(p.type==='match'?'m':'t')+p.date]=1;});
 sessAll().filter(function(x){return x.date>=td&&x.date<=e;}).forEach(function(x){k['t'+x.date]=1;});
 var t=0,m=0;Object.keys(k).forEach(function(x){if(x[0]==='t')t++;else m++;});return {t:t,m:m};}
function sessReadyInfo(td){try{if(typeof TONIGHT!=='undefined'&&TONIGHT&&td>=(TONIGHT.from||TONIGHT.d)&&td<=TONIGHT.d){var n=String(TONIGHT.t||'Training').replace(/\s*\(\d+ min\)\s*$/,'');return {an:TONIGHT.an,name:n,msg:n+' is ready in the app. Watch it with the sound on before training and tap Just my position to see what you do.',url:location.origin+'/coach/anim/'+TONIGHT.an+'.html'};}}catch(e){}return null;}
function firstLine(t){var s=String(t||'').split(/\n/)[0].trim();return s.length>90?s.slice(0,88).replace(/\s+\S*$/,'')+'…':s;}
function voiceRows(){var rows=(view.hub&&view.hub.voice)||[];return rows.filter(function(r){return r.kind==='q'||r.kind==='pq';});}
function todoSt(){var s=S.settings;if(!s.todo)s.todo={ref:{},plan:{},forum:[]};var t=s.todo;t.ref=t.ref||{};t.plan=t.plan||{};t.forum=t.forum||[];return t;}
function weekKey(td){var p=td.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]),w=(d.getDay()+6)%7;return addDays(td,-w);}
function monthName(td){var p=td.split('-');return new Date(+p[0],+p[1]-1,1).toLocaleDateString('en-GB',{month:'long'});}
function todoRow(done,label,sub,btns){return '<div class="it tl-todo'+(done?' done':'')+'" style="cursor:default;flex-wrap:wrap"><div class="grow"><b>'+(done?'&#10003; ':'')+label+'</b>'+(sub?'<div class="small muted">'+sub+'</div>':'')+'</div>'+btns+'</div>';}
function vTodayTop(td,nm,extraToday){
 var o='',items=dayItems(td),sr=sessReadyInfo(td),hb=view.hub||{};
 /* 1. Today */
 var hc=(hb.help||[]).filter(function(x){return x.kind!=='train';}),ht=(hb.help||[]).filter(function(x){return x.kind==='train';}),need=hc.length+ht.length;
 var line=items.length?items.map(dayLine).join(' · '):'Nothing today';
 var sum=esc(line)+(sr?'<span class="tl-acc-a">Session ready: send to players</span>':'')+(need?'<span class="tl-acc-a">'+need+' to sort today</span>':'');
 var det=items.length?'<div class="card">'+items.map(function(it){return '<div class="it" style="cursor:default"><div class="grow"><b>'+esc(dayLine(it))+'</b>'+(it.venue?'<div class="small muted">'+esc(it.venue)+'</div>':'')+'</div>'+(it.id?'<button class="btn sm" data-act="openMatch" data-id="'+esc(it.id)+'">Open</button>':'')+'</div>';}).join('')+'</div>':'<div class="card"><p class="muted">Nothing in the diary for today.</p></div>';
 if(sr)det='<div class="card" style="border-color:var(--amber)"><h3 style="margin-top:0">Session ready: send to players</h3><p class="small muted">Opens Alert parents in Comms with the words filled in. Nothing goes until you press Send, then OK. Cancel stops it.</p><div class="row wrap2"><button class="btn pri grow" data-act="sessReady">Send to players</button><button class="btn grow" data-act="sessShare">Share the link</button></div></div>'+det;
 o+=coachAcc('today','Today',sum,det+extraToday);
 /* 2. Coming up */
 var wc=weekCount(td),cs;
 if(wc.t||wc.m)cs='This week: '+(wc.t?wc.t+' training'+(wc.t>1?'s':''):'')+(wc.t&&wc.m?', ':'')+(wc.m?wc.m+' match'+(wc.m>1?'es':''):'');
 else cs=nm?'Next: '+(nm.ha==='A'?'at ':'v ')+nm.opp+', '+niceDate(nm.date):'Nothing in the diary';
 o+=coachAcc('coming','Coming up',esc(cs),view._r108wk||'');
 /* 3. Players' voice */
 var q=voiceRows(),nw=q.filter(function(r){return r.status==='new';}).length,un=q.filter(function(r){return r.status!=='answered';}).length,vs,vi;
 if(hb.voiceNa){vs='Not live yet';vi='<div class="card"><p class="small muted">Not switched on yet. It needs the latest Google Sheet script.</p></div>';}
 else{vs=nw+' new, '+un+' unanswered';
  var L=q.filter(function(r){return r.status!=='answered';}).sort(function(a,b){return (a.status==='new'?0:1)-(b.status==='new'?0:1);}).slice(0,8);
  vi='<div class="card">'+(L.length?L.map(function(r){var care=/\b(hurt|scared|welfare|safeguard|abuse)\b/i.test(r.text||'');return '<button class="it tl-vq" data-act="openVoice" data-id="'+esc(r.id)+'" style="width:100%;text-align:left"><div class="grow"><div>'+(r.status==='new'?'<span class="chip on">New</span> ':'')+(care?'<span class="chip">Welfare route</span> ':'')+esc(firstLine(r.text))+'</div><div class="small muted">'+(r.kind==='pq'?'From a parent':'From a player, no name')+'</div></div></button>';}).join(''):'<p class="muted">No questions waiting.</p>')+'<button class="btn block" data-act="openVoice" style="margin-top:8px">Open all</button></div>';}
 o+=coachAcc('voice','Players\' voice',esc(vs),vi);
 /* 4. Things to do */
 var T=todoSt(),wk=weekKey(td),mo=td.slice(0,7),n=0,ti='';
 var pd=!!T.plan[wk],nm2=[];if(!pd){n++;nm2.push('plan session');}
 ti+=todoRow(pd,'Plan next session','This week. Tick it once the plan is in.','<button class="btn sm" data-act="tab" data-v="plan">Open plan</button><button class="btn sm" data-act="todoPlan">'+(pd?'Undo':'Done')+'</button>');
 var rd=!!T.ref[mo];if(!rd){n++;nm2.push('ref fees');}
 ti+=todoRow(rd,'Chase '+monthName(td)+' ref fees',rd?'Sorted for '+monthName(td)+'. Back on the list on the 1st.':'On the list from the 1st of every month until you tick it.','<button class="btn sm" data-act="todoRef">'+(rd?'Undo':'Done')+'</button>');
 T.forum.filter(function(x){return !x.done;}).forEach(function(x,i){n++;if(!i)nm2.push('forum');ti+=todoRow(false,'Managers forum: '+esc(x.t),'For '+esc(x.who)+(x.n?'. '+esc(x.n):'')+(x.by?' <span class="muted">Added by '+esc(x.by)+'</span>':''),'<button class="btn sm" data-act="todoForumShare" data-id="'+esc(x.id)+'">Pass on</button><button class="btn sm" data-act="todoForumDone" data-id="'+esc(x.id)+'">Done</button>');});
 if(!PSTATS&&!view._r108p){view._r108p=1;pushStats().then(function(d){if(d)render(true);});}
 if(PSTATS&&PSTATS.squad){var mi=PSTATS.missing||[];if(mi.length){n++;nm2.push('alerts');}ti+=todoRow(!mi.length,'Alerts on: '+PSTATS.on+' of '+PSTATS.squad+' players',mi.length?'Not on yet: '+mi.map(function(x){return '#'+esc(x.num||'?')+' '+esc(x.name||'');}).join(', ')+'. Ask them to tap Turn on alerts in the app.':'Everyone has alerts on.','');}
 ti+='<details class="tl-forum"><summary class="small" style="cursor:pointer;padding:8px 0;font-weight:700">Add a managers forum note to pass on</summary><input id="tf_t" placeholder="What it is, for example Cup draw Thursday" maxlength="80"><textarea id="tf_n" placeholder="Note (optional)" style="min-height:56px;margin-top:6px" maxlength="300"></textarea><label class="small" for="tf_w">For</label><select id="tf_w"><option>Tim</option><option>Deano</option><option>Both</option></select><button class="btn pri block" data-act="todoForumAdd" style="margin-top:8px">Add to the list</button><p class="small muted">Type it in from the forum yourself. Touchline does not read the forum.</p></details>';
 view._todoN=n;
 o+=coachAcc('todo','Things to do',n?esc(n+' to do: '+nm2.join(', ')):'All done','<div class="card">'+ti+'</div>');
 return o;}
function coachSec(id,title,inner){if(!inner)return '';return '<details class="tl-sec" id="sec-'+id+'" open><summary>'+title+'</summary><div class="tl-sec-body">'+inner+'</div></details>';}
function coachJump(){return '<nav class="tl-jump" aria-label="Home sections"><a href="#sec-today">Today</a><a href="#sec-coming">Coming up</a><a href="#sec-voice">Voice</a><a href="#sec-todo">To do</a><a href="#sec-alerts">More</a></nav>';}
function vToday(){
 loadHub();var td=isoToday();
 var head='<div class="row" style="margin:6px 0"><h2 class="grow" style="margin:0">Today</h2></div><p class="small muted">'+niceDate(td)+'</p>'+(who()?'':whoCard());
 var ms=Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&m.status==='plan'&&m.date>=td;}).sort(function(a,b){return a.date<b.date?-1:1;});
 var nm=ms.filter(function(m){return !isTrainM(m);})[0], al='', wk='', tr='', nw='', sq='', tdx='';
 /* r108: the big Coming up countdown is replaced by the one line Coming up section */
 try{tdx+=tonightCard();}catch(e){}
 tdx+=travelCard();
 var late=coachLateBannerHtml();
 al+=privToday();
 try{al+=votesToday();}catch(e){}
 try{al+=refPrompt(nm);}catch(e){}
 var hero='';
 var ppm=ppdMatch();if(ppm&&ppm.pp)hero+=ppdTop(ppm);
 try{hero+=sh117Prompts();}catch(e){}
 if(nm&&nm.date===td&&!nm.pp){mdPrefetch(nm);hero+=spine(nm)+mdCard(nm);}else if(nm){wk+=spine(nm)+'<div class="card kcard"><h3 style="margin-top:0">Next match</h3><h2>'+(nm.ha==='A'?'at ':'v ')+esc(nm.opp)+(nm.pp?' (postponed)':'')+'</h2><p><b>'+niceDate(nm.date)+'</b>, '+esc(nm.ko)+(nm.venue?'<br>'+esc(nm.venue):'')+'</p><div class="row"><button class="btn pri" data-act="openMatch" data-id="'+nm.id+'">Open match</button>'+((nm.addr||nm.venue)?'<a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(nm.addr||nm.venue)+'">Directions</a>':'')+'</div></div>';}
 else wk+='<div class="card"><h3 style="margin-top:0">Next match</h3><p class="muted">No match in the diary.</p></div>';
 /* This week timeline */
 var weekItems=[];
 if(nm&&nm.date<=addDays(td,7))weekItems.push({date:nm.date,time:nm.ko||'',title:(nm.ha==='A'?'at ':'v ')+(nm.opp||'Match'),kind:'Match'});
 var ts0=sessAll().filter(function(x){return x.date>=td&&x.date<=addDays(td,7);}).sort(function(a,b){return a.date<b.date?-1:1;});
 ts0.forEach(function(x){weekItems.push({date:x.date,time:'',title:x.title||'Training',kind:'Training'});});
 (S.settings.posts||[]).filter(function(x){return x.date>=td&&x.date<=addDays(td,7);}).forEach(function(x){weekItems.push({date:x.date,time:x.time||'',title:x.title||'Post',kind:x.type==='match'?'Match':'Training'});});
 weekItems.sort(function(a,b){return a.date<b.date?-1:a.date>b.date?1:0;});
 if(weekItems.length){wk+='<div class="tl-week">'+weekItems.map(function(it){return '<div class="tl-week-item"><div class="d">'+esc(niceDate(it.date))+'</div><div class="t">'+esc(it.title)+'</div><div class="m">'+esc(it.kind)+(it.time?' · '+esc(it.time):'')+'</div></div>';}).join('')+'</div>';}
 else wk+='<div class="card"><p class="muted">Nothing listed for this week yet.</p></div>';
 var ts=sessAll().filter(function(x){return x.date>=td;}).reverse()[0];
 if(ts)tr+='<div class="card"><h3 style="margin-top:0">'+(ts.date===td?"Tonight's session":'Next session')+'</h3><h2>'+esc(ts.title)+'</h2><p><b>'+niceDate(ts.date)+'</b>'+(ts.block?', '+esc(ts.block):'')+'</p><div class="row"><button class="btn pri" data-act="todaySess" data-id="'+esc(ts.id)+'">Open session plan</button></div><p class="small muted">Coaches only.</p></div>';
 var ps=(S.settings.posts||[]).filter(function(x){return x.date>=td;}).sort(function(a,b){return a.date<b.date?-1:1;})[0];
 if(ps){tr+='<div class="card"><h3 style="margin-top:0">Next on the team page</h3><h2>'+esc(ps.title)+'</h2><p><b>'+niceDate(ps.date)+'</b>'+(ps.time?', '+esc(ps.time):'')+'</p>'+(ps.status==='published'?attPoll(ps.id):'')+'<button class="btn block" data-act="tab" data-v="plan">Open plan</button></div>';}
 var hb=view.hub||{},pe=(hb.ev||[]).filter(function(e){return e.status==='pending';}).length,pm=(hb.media||[]).filter(function(e){return e.status==='pending';}).length,ol=(hb.lifts||[]).length;
 var hc=(hb.help||[]).filter(function(x){return x.kind!=='train';}),ht=(hb.help||[]).filter(function(x){return x.kind==='train';});
 if(hc.length)tdx+='<div class="card" style="border-color:var(--amber)"><h3 style="margin-top:0">Code help</h3><p class="small muted">Someone has lost their code. Check who it is, then get it to them in person or by the team chat. Do not post it anywhere.</p>'+hc.map(function(x){return '<div class="it" style="cursor:default"><div class="grow"><b>Shirt '+esc(x.num||'?')+'</b> &middot; '+esc(x.role||'')+(x.first?' &middot; '+esc(x.first):'')+'</div><button class="btn sm" data-act="helpDone" data-id="'+esc(x.id)+'">Done</button></div>';}).join('')+'</div>';
 if(ht.length)tdx+='<div class="card" style="border-color:var(--amber)"><h3 style="margin-top:0">Training requests</h3><p class="small muted">Players asking for help on their own. Reply with a clip from Resources on the weekly card, or in person.</p>'+ht.map(function(x){return '<div class="it" style="cursor:default"><div class="grow"><b>Shirt '+esc(x.num||'?')+'</b> &middot; '+esc(x.topic||'')+(x.note?'<div class="small muted">'+esc(x.note)+'</div>':'')+'</div><button class="btn sm" data-act="helpDone" data-id="'+esc(x.id)+'">Done</button></div>';}).join('')+'</div>';
 nw+='<div class="card"><h3 style="margin-top:0">Needs you</h3>'+((pe+pm)?'<p>'+(pe?pe+' event'+(pe>1?'s':'')+' to check. ':'')+(pm?pm+' media item'+(pm>1?'s':'')+' to check.':'')+'</p>':'<p class="muted">Nothing waiting.</p>')+'<p class="small muted">'+ol+' lift note'+(ol===1?'':'s')+' from parents.</p><button class="btn block" data-act="tab" data-v="hub">Open Comms</button></div>';
 var d=chkState();
 (nm&&nm.date===td?(function(h){tdx+=h;}):(function(h){al+=h;}))('<div class="card"><h3 style="margin-top:0">Match day checklist</h3><p class="small muted">Resets each day. Stays on this phone.</p>'+CHK.map(function(t,i){return '<label class="chk" style="display:flex;gap:10px;align-items:center;min-height:48px"><input type="checkbox" style="width:26px;height:26px;min-height:26px" data-chk="'+i+'"'+(d['k'+i]?' checked':'')+'> '+esc(t)+'</label>';}).join('')+'</div>');
 var cp=(S.settings.comp||[]).filter(function(c){return c.exp&&c.exp<=addDays(td,60);});
 if(cp.length)nw+='<div class="card" style="border-color:#FB7185"><h3 style="margin-top:0">Coming up for renewal</h3>'+cp.map(function(c){return '<p>'+esc(c.n)+': '+esc(c.what)+', '+(c.exp<td?'expired ':'ends ')+niceDate(c.exp)+'</p>';}).join('')+'<button class="btn block" data-act="tab" data-v="admin">Welfare and admin</button></div>';
 var pn=S.settings.pain||{},pl=plist().filter(function(p){return pn[p.id]&&pn[p.id]>=addDays(td,-7);});
 if(pl.length)sq+='<div class="card" style="border-color:var(--amber)"><h3 style="margin-top:0">Load watch</h3><p class="small muted">Cut jumping and repeated sprinting for these lads this week.</p><div class="list">'+pl.map(function(p){return '<div class="it" style="cursor:default">'+av(p)+'<div class="grow"><b>'+esc(p.name||shortName(p))+'</b><div class="small muted">'+(p.num?'Shirt '+esc(p.num)+' &middot; ':'')+esc(p.pos||'')+'</div></div></div>';}).join('')+'</div></div>';
 sq+=coachShapeCard(false);
 view._r108wk=wk+tr;
 var top=vTodayTop(td,nm,tdx);
 /* r113: Today opens with what matters. Match day: the match. Other days: the next training, the next match, then what is waiting. */
 if(ppm&&!ppm.pp)hero+=ppdTop(ppm);
 if(!(nm&&nm.date===td)){hero+=trainHero(td,ts,ps);if(nm)hero+=matchHero(nm);}
 hero+=waitCard(pe,pm,ol,hc.length+ht.length);
 var wk=typeof wkCoachHome==='function'?wkCoachHome(td,nm):'';
 var rest=top+coachAcc('alerts','Alerts and votes','',al||'<div class="card"><p class="muted">Nothing waiting.</p></div>')+coachFold('news','Comms and news',nw)+coachFold('players','Squad',sq||'<div class="card"><p class="muted">No squad alerts.</p></div>');
 var onDay=nm&&nm.date===td&&!nm.pp;
 var more='<details class="card" id="tlc-else"><summary style="cursor:pointer;font-weight:800">More on Today</summary>'+(onDay?'':('<div id="tlc-top">'+hero+'</div>'))+rest+'</details>';
 return head+(late||'')+wk+(onDay?'<div id="tlc-top">'+hero+'</div>':'')+more;
}
function dayWord(iso){var td=isoToday();if(iso===td)return 'Today';if(iso===addDays(td,1))return 'Tomorrow';var p=iso.split('-');return new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString('en-GB',{weekday:'long'});}
/* Next training: a team page post if there is one, otherwise the team week (Wednesday 20:00 to 21:00 unless changed). */
function heroTrain(td){var sc=teamSched(),ps=(S.settings.posts||[]).filter(function(x){return x.date>=td&&x.type!=='match'&&!x.deleted;}).sort(function(a,b){return a.date<b.date?-1:1;})[0];
 var p=td.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]),dow=(d.getDay()+6)%7,gap=(sc.trainDay-dow+7)%7,wd=addDays(td,gap);
 var tm=null;try{tm=nextTrain();}catch(e){}
 if(tm&&tm.date<=wd&&(!ps||tm.date<ps.date))return {date:tm.date,time:tm.ko||sc.trainStart,end:(!tm.ko||tm.ko===sc.trainStart)?sc.trainEnd:'',title:'Training',post:null};
 if(ps&&ps.date<=wd)return {date:ps.date,time:ps.time||sc.trainStart,end:(ps.time&&ps.time!==sc.trainStart)?'':sc.trainEnd,title:ps.title||'Training',post:ps};
 return {date:wd,time:sc.trainStart,end:sc.trainEnd,title:'Training',post:null};}
function trainHero(td,ts,ps){var t=heroTrain(td),dw=dayWord(t.date),tonight=t.date===td;
 var when=(t.time?esc(t.time)+(t.end?' to '+esc(t.end):''):'');
 var plan=ts&&ts.date>=td&&ts.date<=t.date?ts:null;
 return '<div class="card tlc-hero" id="tlc-train"><span class="tag">'+(tonight?'Tonight':esc(dw))+'</span><h2 style="margin:8px 0 4px">'+esc(t.title)+(when?', '+when:'')+'</h2><p class="small muted" style="margin:0 0 8px">'+esc(niceDate(t.date))+(plan?' · Plan: '+esc(plan.title):' · No plan yet')+'</p>'+(t.post&&t.post.status==='published'?attPoll(t.post.id):'')+'<div class="row wrap2"><button class="btn pri grow" '+(plan?'data-act="todaySess" data-id="'+esc(plan.id)+'"':'data-act="tab" data-v="plan"')+'>Open session plan</button><button class="btn grow" data-act="tab" data-v="att">Register</button></div></div>';}
function matchHero(nm){return '<div class="card tlc-hero" id="tlc-match"><span class="tag">'+esc(dayWord(nm.date))+'</span><h2 style="margin:8px 0 4px">'+(nm.ha==='A'?'at ':'v ')+esc(nm.opp)+(nm.pp?' (postponed)':'')+'</h2><p class="small muted" style="margin:0 0 8px">'+esc(niceDate(nm.date))+(nm.ko?', kick off '+esc(nm.ko):'')+(nm.venue?' · '+esc(nm.venue):'')+'</p><div class="row wrap2"><button class="btn pri grow" data-act="openMatch" data-id="'+esc(nm.id)+'">Pick team</button>'+((nm.addr||nm.venue)?'<a class="btn grow" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(nm.addr||nm.venue)+'">Directions</a>':'')+'</div></div>';}
function waitCard(pe,pm,ol,help){var q=[];try{q=voiceRows();}catch(e){}var nv=q.filter(function(r){return r.status==='new';}).length,n=view._todoN||0,L=[];
 if(pe)L.push(['hub',pe+' event'+(pe>1?'s':'')+' to check']);if(pm)L.push(['hub',pm+' video or picture'+(pm>1?'s':'')+' to check']);if(nv)L.push(['voice',nv+' new question'+(nv>1?'s':'')+' from players or parents']);if(help)L.push(['today',help+' code or training request'+(help>1?'s':'')]);if(ol)L.push(['hub',ol+' lift note'+(ol>1?'s':'')]);if(n)L.push(['todo',n+' thing'+(n>1?'s':'')+' on your list']);
 try{if(view.pv){var po=((view.pv.resp&&view.pv.resp.outstanding)||[]).length,pq=pvOpen().length;if(pq)L.push(['priv','Privacy: '+pq+' data request'+(pq>1?'s':'')+' from parents']);if(po)L.push(['priv','Privacy: '+po+' parent'+(po>1?'s have':' has')+' not signed the Respect code']);}}catch(e){}
 if(!L.length)return '<div class="card tlc-wait" id="tlc-wait"><h3 style="margin:0">Waiting for you</h3><p class="muted" style="margin:6px 0 0">Nothing waiting. Nice.</p></div>';
 return '<div class="card tlc-wait" id="tlc-wait" style="border-color:var(--amber)"><h3 style="margin:0 0 6px">Waiting for you</h3>'+L.map(function(x){var act=x[0]==='hub'||x[0]==='priv'?'data-act="tab" data-v="'+x[0]+'"':'onclick="var d=document.getElementById(\'sec-'+x[0]+'\');if(d){d.open=true;d.scrollIntoView({block:\'start\'});}"';return '<button type="button" class="it" style="width:100%;text-align:left;min-height:48px" '+act+'><div class="grow"><b>'+esc(x[1])+'</b></div><span class="small" style="color:var(--amber)">Open</span></button>';}).join('')+'</div>';}

function addDays(iso,n){var p=iso.split('-'),d=new Date(+p[0],+p[1]-1,+p[2]+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function vAdmin(){
 var td=isoToday(),s=S.settings,h='<h2 style="margin:6px 0">Welfare and admin</h2><p class="small muted">Coach only. Parents and players never see this page.</p>';
 var pn=s.pain||{};
 h+='<div class="card"><h3 style="margin-top:0">Knocks and niggles</h3><p class="small muted">A note only, not a diagnosis. If a player reports knee, heel or lower back pain, tap his name. Today shows a load watch reminder for seven days: cut jumping and repeated sprinting for him.</p><div class="list">'+plist().map(function(p){var on=pn[p.id]&&pn[p.id]>=addDays(td,-7);return '<div class="it" data-act="painTog" data-id="'+p.id+'" style="'+(on?'border-color:var(--amber)':'')+'">'+av(p)+'<div class="grow"><b>'+esc(p.name||shortName(p))+'</b><div class="small muted">'+(p.num?'Shirt '+esc(p.num)+' &middot; ':'')+esc(p.pos||'')+'</div></div>'+(on?'<span class="tag" style="background:#6b4a0a">Knock or niggle</span>':'<span class="small muted">Tap to note</span>')+'</div>';}).join('')+'</div></div>';
 var cs=(s.comp||[]).slice().sort(function(a,b){return (a.exp||'9')<(b.exp||'9')?-1:1;});
 h+='<div class="card"><h3 style="margin-top:0">Coach compliance dates</h3><p class="small muted">DBS, safeguarding course, first aid and licence expiry for you and Deano.</p>'+(cs.length?cs.map(function(c){var late=c.exp&&c.exp<td,soon=c.exp&&!late&&c.exp<=addDays(td,60);return '<div class="it"><div class="grow"><b>'+esc(c.n)+'</b><div class="small muted">'+esc(c.what)+(c.exp?' · '+(late?'expired ':'ends ')+niceDate(c.exp):'')+'</div></div>'+(late?'<span class="tag" style="background:#7f1d33">Expired</span>':soon?'<span class="tag" style="background:#6b4a0a">Soon</span>':'')+'<button class="btn" data-act="compDel" data-id="'+c.id+'">Remove</button></div>';}).join(''):'<p class="muted">None added yet.</p>')+'<label>Who</label><select id="cmn"><option>Tim</option><option>Deano</option></select><label>What</label><select id="cmw"><option>DBS</option><option>Safeguarding course</option><option>First aid</option><option>FA coaching licence</option><option>Other</option></select><label>Ends on</label><input id="cmd" type="date"><button class="btn pri block" style="margin-top:10px" data-act="compAdd">Add date</button></div>';
 var nf=plist().filter(function(p){return !p.fan;});
 h+='<div class="card"><h3 style="margin-top:0">Registration check</h3>'+(nf.length?'<p>No FAN number on file for: '+nf.map(function(p){return esc(shortName(p));}).join(', ')+'.</p>':'<p>Every player has a FAN number on file.</p>')+'<p class="small muted">Add a FAN number from the player profile in Squad.</p></div>';
 return h;}
function vAtt(){
 var s=S.settings,dt=view.attDate||isoToday(),a=(s.att||{})[dt]||{},pl=plist(),wl0=(s.attWell||{})[dt]||{};
 var h='<h2 style="margin:6px 0">Attendance</h2><p class="small muted">Coach only. Use it with the training review for selection evidence, never as a ranking.</p>'+coachLateBannerHtml()+coachNiggleBannerHtml()+'<div class="card"><label style="margin-top:0">Session date</label><input type="date" id="attd" value="'+dt+'"><h3>Who was there (<span id="attn">'+Object.keys(a).length+'</span> of '+pl.length+')</h3><div class="row wrap2" style="margin:0 0 8px"><button class="btn grow" data-act="attAll">Everyone in</button><button class="btn grow" data-act="attClear">Clear</button></div><div class="chips tl-att">'+pl.map(function(p){var lt=coachLateForNum(p.num),ng=coachNiggleForNum(p.num);return '<button class="chip'+(a[p.id]?' on':'')+(lt?' tl-late-banner':'')+(ng?' tl-niggle-banner':'')+'" aria-pressed="'+(a[p.id]?'true':'false')+'" data-act="attTog" data-id="'+p.id+'">'+(p.num?'<b>'+esc(p.num)+'</b> ':'')+esc(shortName(p))+(lt?' <span class="small" title="'+esc((window.TLCD&&TLCD.lateLabel)?TLCD.lateLabel(lt.num,lt.mins):('late '+lt.mins))+'" style="color:var(--amber)">late ~'+esc(String(lt.mins))+'m</span>':'')+(ng?' <span class="small" style="color:#f87171" title="'+esc((ng.areas||[]).join(', '))+'">niggle</span>':'')+((wl0[p.id])?' <span class="tl-star" aria-label="stood out">\u2605</span>':'')+'</button>';}).join('')+'</div>';
 var tp=posts().filter(function(x){return x.type==='training'&&x.date===dt;})[0],wl=(s.attWell||{})[dt]||{};
 if(tp){if(!view.answers)loadAnswers(true).then(function(){render(true);});var no=pl.filter(function(p){var r=ansRow(tp.id,p.id);return r&&r.answer==='N';});h+='<button class="btn block" style="margin-top:8px" data-act="attFill">Tick everyone who said Yes</button>'+(no.length?'<p class="small" style="margin-top:8px"><b>Said no:</b> '+no.map(function(p){var r=ansRow(tp.id,p.id);return esc(shortName(p))+(r.reason?' <i>('+esc(r.reason)+')</i>':'');}).join(', ')+'</p>':'');}
 h+='<h3>Did well</h3><p class="small muted">Tap a lad to add a short did well note for this session. It goes on the team pick note.</p><div class="chips">'+pl.map(function(p){return '<button class="chip'+(wl[p.id]?' on':'')+'" data-act="attWell" data-id="'+p.id+'"'+(typeof wl[p.id]==='string'?' title="'+esc(wl[p.id])+'"':'')+'>'+esc(shortName(p))+'</button>';}).join('')+'</div></div>';
 var nm=nextMatch();h+='<div class="card"><h3 style="margin-top:0">Team pick note'+(nm?' for '+esc((nm.ha==='A'?'at ':'v ')+(nm.opp||'opponent')):'')+'</h3>'+(nm?pickNote(nm.date):'<p class="small muted">Plan the next match in Match and the note for that week shows here.</p>')+'</div>';
 var all=s.att||{},ds=Object.keys(all).sort().slice(-10);
 if(ds.length){h+='<div class="card"><h3 style="margin-top:0">Last '+ds.length+' sessions</h3>'+pl.map(function(p){var n=ds.filter(function(d){return all[d][p.id];}).length;return '<div class="it"><div class="grow">'+esc(shortName(p))+'</div><b>'+n+' of '+ds.length+' ('+Math.round(n/ds.length*100)+'%)</b></div>';}).join('')+'</div>';}
 return h;}
Object.assign(ACT,{
 painTog:function(d){var s=S.settings,pn=s.pain=s.pain||{},td=isoToday();if(pn[d.id]&&pn[d.id]>=addDays(td,-7))delete pn[d.id];else pn[d.id]=td;touch('settings',s);sync();render(true);},
 compAdd:function(){var e=$('#cmd').value;if(!e){toast('Pick the end date');return;}var s=S.settings;(s.comp=s.comp||[]).push({id:uid(),n:$('#cmn').value,what:$('#cmw').value,exp:e});touch('settings',s);sync();render(true);toast('Added');},
 compDel:function(d){var s=S.settings;s.comp=(s.comp||[]).filter(function(c){return c.id!==d.id;});touch('settings',s);sync();render(true);},
 attTog:function(d){var s=S.settings,at=s.att=s.att||{},dt=view.attDate||isoToday(),a=at[dt]=at[dt]||{};if(a[d.id])delete a[d.id];else a[d.id]=1;if(!Object.keys(a).length)delete at[dt];var ks=Object.keys(at).sort();while(ks.length>40)delete at[ks.shift()];touch('settings',s);sync();var b=arguments[1];if(b&&b.classList){var on=!!(at[dt]&&at[dt][d.id]);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');var n=$('#attn');if(n)n.textContent=Object.keys(at[dt]||{}).length;}else render(true);}
});
document.addEventListener('change',function(e){var t=e.target;if(t.id==='attd'){view.attDate=t.value||null;render(true);}if(t.dataset&&t.dataset.chk!==undefined){var d=chkState();d['k'+t.dataset.chk]=t.checked;try{localStorage.setItem('tl.chk',JSON.stringify(d));}catch(x){}}});
var CDV=null;function cdvGet(){if(!CDV&&window.TL_CDEV)CDV=window.TL_CDEV({call:call,esc:esc,toast:toast,openSheet:openSheet,closeSheet:closeSheet,render:render,$:$,ACT:ACT,view:function(){return view;}});return CDV;} /* r115: cdev.js loads after the first screen */
cdvGet();
/* r115: when the late scripts arrive, draw again so their cards show. */
document.addEventListener('tl-late',function(){try{cdvGet();render(true);}catch(e){}});
document.addEventListener('click',function(e){var b=e.target.closest('[data-act]');if(!b)return;if(b.tagName==='A')return;var f=ACT[b.dataset.act];if(f){e.preventDefault();f(b.dataset,b);}});
document.getElementById('sheet').addEventListener('click',function(e){if(e.target.id==='sheet')closeSheet();});
document.addEventListener('change',function(e){var t=e.target,m=cur();
 if(t.dataset.f==='kotba'&&m){m.ko=t.checked?'TBA':'';saveM(m);render(true);return;}
 if(t.dataset.f&&m){var v=t.value;if(t.dataset.f==='ha'){if(v==='H'&&(!m.addr||m.addr===''))m.addr=HOMEADDR;if(v==='A'&&m.addr===HOMEADDR)m.addr='';if(!m.kit||m.kit===m.ha||(m.kit!=='T'&&m.kit!=='A'&&m.kit!=='H'))m.kit=v;}if(t.dataset.f==='half')v=Math.max(10,Math.min(45,Number(v)||35));
  if(t.dataset.f==='formation'){var keep={};slotsOf({formation:v}).forEach(function(s){if(m.lineup[s.k])keep[s.k]=m.lineup[s.k];});m.lineup=keep;}
  if(t.dataset.f==='pp')v=v?1:0;m[t.dataset.f]=v;saveM(m);if(t.dataset.f==='formation'||t.dataset.f==='pp'||t.dataset.f==='ha'||t.dataset.f==='addr'||t.dataset.f==='kit')render(true);}
 else if(t.dataset.rate&&m){m.ratings[t.dataset.rate]=t.value;saveM(m);}
 else if(t.dataset.plan){var pl=planDraft(),kk=t.dataset.plan.split('.');if(kk.length===2)pl[kk[0]][kk[1]]=t.value;else pl[kk[0]]=t.value;touch('settings',S.settings);}
 else if(t.dataset.fam){fam()[t.dataset.fam]=t.value;touch('settings',S.settings);}
 else if(t.dataset.set){S.settings[t.dataset.set]=Math.max(5,Math.min(45,Number(t.value)||35));if(t.dataset.set==='half'){S.settings.sched=S.settings.sched||{};S.settings.sched.half=S.settings.half;teamSched();}touch('settings',S.settings);}else if(t.dataset.sched){S.settings.sched=S.settings.sched||{};var sk=t.dataset.sched,sv=t.value;if(sk==='trainMins'||sk==='meetBefore'||sk==='maxPersonal'||sk==='half')sv=Number(sv);S.settings.sched[sk]=sv;if(sk==='half')S.settings.half=Number(sv)||35;teamSched();touch('settings',S.settings);}
 else if(t.dataset.role){S.settings.roles=S.settings.roles||{};S.settings.roles[t.dataset.role]=t.value;touch('settings',S.settings);}
});
document.addEventListener('change',function(e){var t=e.target;
 if(t.dataset&&t.dataset.hub==='welcome'){S.settings.welcome=t.value.slice(0,400);touch('settings',S.settings);toast('Saved');}
 else if(t.dataset&&t.dataset.clup&&t.files&&t.files[0]){clipUp(t.files[0],t);}
 else if(t.dataset&&t.dataset.mup&&t.files&&t.files[0]){var tt=($('#mdt')||{}).value||'';if(tt.trim().length<3){toast('Add a title first');t.value='';return;}mediaJpeg(t.files[0],function(u){call('media.save',{kind:'image',title:tt,dataUrl:u,who:'Coaches'}).then(function(){toast('Added');loadHub(true);}).catch(function(er){toast(er.message);});});}
 else if(t.dataset&&t.dataset.upl&&t.files&&t.files[0]){var id=t.dataset.upl;smallJpeg(t.files[0],function(u){call('photo.set',{playerId:id,dataUrl:u}).then(function(){view.photos[id]=u;try{localStorage.setItem('tl.photos',JSON.stringify(view.photos));}catch(x){}toast('Picture saved');render(true);if(view.sheet&&view.sheet.id===id)playerSheet(id);}).catch(function(er){toast(er.message);});});}
});
document.addEventListener('keydown',function(e){if(e.key==='Enter'&&e.target.id==='code'){ACT.login();}});
window.addEventListener('online',function(){online=true;sync();});
window.addEventListener('offline',function(){online=false;paintStatus();});

/* clock tick: update numbers without redrawing the screen */
setInterval(function(){var m=cur();if(!m||(m.status!=='live'&&m.status!=='ht'))return;var t=msec(m),c=$('#clk');if(c)c.textContent=fmt(t);
 var nodes=document.querySelectorAll('[data-mins]');for(var i=0;i<nodes.length;i++){nodes[i].textContent=Math.floor(mins(m,nodes[i].dataset.mins,t)/60)+"'";}
 var target=m.half*60,bars=document.querySelectorAll('[data-bar]');for(var j=0;j<bars.length;j++){var pc=Math.min(100,Math.round(mins(m,bars[j].dataset.bar,t)/target*100));bars[j].style.width=pc+'%';bars[j].className=pc<50?'low':'';}
 if(mdKey(m,t)!==view.mdKey&&!$('#sheet').classList.contains('on')&&!typingIn())render(true);
},1000);
setInterval(function(){var m=cur();if(m&&m.status==='live'&&Object.keys(S.dirty).length)sync();},20000);

if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});}
/* Reflect: session, match and peer reviews. Coaches only. Sliders rate the session, never a player. */
var RVK={train:'Session review',match:'Match review',obs:'Peer observation'};
var RVS={
train:[['Player engagement',[['eff','Effort and energy','Flat','Flying'],['all','Everyone involved','Some switched off','All in']]],['Practice design',[['org','Organisation and ball rolling','Stop start, queues','Smooth, ball always rolling'],['cmp','Competition and scores','Little to win','Always something at stake'],['real','Realism to the game','Felt like drills','Felt like a match']]],['Intended outcomes',[['o1','Technical or tactical objective','Not seen','Seen again and again'],['o2','Social or psychological objective','Not seen','Seen again and again']]],['Coach behaviour',[['qs','Questions before answers','Told them','Let them find it'],['int','Interventions','Too many or too late','Short, timely, clear'],['tone','Tone and body language','Flat or sharp','Calm and positive']]]],
match:[['Player engagement',[['eff','Effort and attitude','Switched off','Flat out'],['resp','Respect and temper','Cost us','Spot on']]],['How we played',[['comp','Compact without the ball','Spread out','One unit'],['qb','Moving the ball quickly under pressure','Held it, got pressed','Played through or past'],['tr','Reaction when we won or lost it','Slow','Instant']]],['Intended outcomes',[['plan','Did we do what we trained','Not seen','Seen a lot'],['dev','Development minutes as planned','Missed','Done']]],['Coach behaviour',[['sub','Subs and changes','Late or rushed','Timely and clear'],['tl','Touchline tone','Loud or negative','Calm and helpful']]]],
obs:[['Template themes',[['org','Organisation','Not organised','Extremely organised'],['sty','Coaching style','Not appropriate','Extremely appropriate'],['proc','Coaching process','Ineffective','Very effective'],['chal','Use of conditions and challenges','None at all','Very effective'],['four','Four Corners','Ineffective','Very effective'],['int','Individual interventions','Ineffective','Very effective'],['real','Realism','Lacked realism','Extremely realistic'],['cont','Content','Very little','Detailed and fitting']]]]};
var RVT={
train:[['intent','Before: what do I want to see tonight?',2,'Two things. One technical or tactical, one social or psychological.',1],['well','What worked?',3,''],['not','What did not?',3,''],['why','What influenced the session? (numbers, weather, mood, space, kit)',2,''],['std','Stand out moment',2,''],['start','Start',2,''],['stop','Stop or change',2,''],['cont','Keep doing',2,''],['act','Actions for next time (one per line)',3,'Each line becomes a tick box.'],['sat','Saturday sentence',2,'One sentence on what we try on Saturday.'],['next','Aim of the next session, and why',2,'']],
match:[['intent','Before: what do we want to see today?',2,'',1],['well','What worked?',3,''],['not','What did not?',3,''],['why','What influenced it? (opposition, pitch, ref, availability)',2,''],['opp','What did the opposition do that we should train for?',2,''],['std','Stand out moment',2,''],['start','Start',2,''],['stop','Stop or change',2,''],['cont','Keep doing',2,''],['act','Actions for Wednesday (one per line)',3,'Each line becomes a tick box.'],['next','Aim of the next session, and why',2,'']],
obs:[['obsd','Who was observed, and what session?',1,''],['qfun','How was fun and enjoyment built in?',2,''],['qfb','Was the feedback constructive and actionable?',2,''],['qresp','Did players take responsibility for their learning?',2,''],['qsafe','Was it safe and inclusive for everyone?',2,''],['std','Stand out moment',2,''],['well','What went well?',3,''],['not','Areas for improvement',3,''],['why','What influenced the session?',2,''],['act','Actions (one per line)',3,''],['next','How could the next session be better?',2,'']]};
var RVC={train:[['tech','Technical or tactical'],['phys','Physical'],['psy','Psychological'],['soc','Social']],match:[['tech','Technical or tactical'],['phys','Physical'],['psy','Psychological'],['soc','Social']],obs:[['tech','Technical or tactical'],['phys','Physical'],['psy','Psychological'],['soc','Social']]};
var RVW=[['nig','Knock or niggle reported'],['tmp','Temper cost us'],['ok','Safe and inclusive, nothing to flag']];
function rvAll(){if(!S.revs)S.revs={};return window.GUIDE&&GUIDE.mergeRevs?GUIDE.mergeRevs(S.settings.rev,S.revs):Object.keys(S.revs).map(function(k){return S.revs[k];});}
/* settings.rev is only cleared once the server has echoed back every migrated rev doc (an old backend drops kind rev, so nothing is lost). */
function rvMigrate(){var s=S.settings,L=s.rev;if(!L||!L.length||!window.GUIDE||!GUIDE.migrateRevs)return;if(!S.revs)S.revs={};if(!S.revAck)S.revAck={};var m=GUIDE.migrateRevs(L,S.revs,S.revAck,S.dirty,now());m.dirty.forEach(function(id){S.dirty['rev:'+id]=1;});if(m.clear){s.rev=[];touch('settings',s);}else if(m.dirty.length){persist();schedSync();}}
/* per week guide fields (answers, edits, carry) are separate sync docs (kind gd), so two coaches never overwrite each other */
function rvCur(){var id=view.rv;return id?rvAll().filter(function(r){return r.id===id&&!r.del;})[0]:null;}
function rvTitleFor(k){if(k==='match'){var m=lastDone();return m?'v '+(m.opp||'opponent'):'';}if(k==='train'){var b=S.settings.sb;try{return b&&b.weeks&&b.weeks.length?sbTheme(b):'';}catch(e){return '';}}return '';}
function rvNew(k){var r={id:uid(),kind:k,date:isoToday(),by:who()||'Tim',title:rvTitleFor(k),sc:{},tx:{},c:{},w:{},d:{},at:now()};if(k==='match'){var m=lastDone();if(m)r.mid=m.id,r.date=m.date||r.date;}if(k==='train'){var b0=S.settings.sb;if(b0&&b0.intro)r.tx.intent='';}S.revs[r.id]=r;try{if(k==='train'&&window.GUI)r.sid=GUI.sidNow();}catch(e){}view.rv=r.id;touch('rev',r);}
function rvSave(r){r=r||rvCur();if(r){r.at=now();if(!S.revs)S.revs={};S.revs[r.id]=r;touch('rev',r);}else touch('settings',S.settings);}
function rvLines(r){return String((r.tx&&r.tx.act)||'').split('\n').map(function(x){return x.trim();}).filter(Boolean);}
function rvOpen(){var out=[];rvAll().filter(function(r){return !r.del;}).sort(function(a,b){return (b.date||'').localeCompare(a.date||'');}).slice(0,6).forEach(function(r){rvLines(r).forEach(function(l,i){if(!(r.d||{})[i])out.push({id:r.id,i:i,t:l,date:r.date,k:r.kind});});});return out;}
function rvAvg(kind){var rs=rvAll().filter(function(r){return !r.del&&r.kind===kind;}).sort(function(a,b){return (a.date||'').localeCompare(b.date||'');}).slice(-6),o={};(RVS[kind]||[]).forEach(function(g){g[1].forEach(function(q){var v=rs.map(function(r){return r.sc[q[0]];}).filter(function(x){return x;});if(v.length){var avg=v.reduce(function(a,b){return a+b;},0)/v.length;o[q[0]]={avg:avg,last:v[v.length-1],n:v.length};}});});return {o:o,n:rs.length};}
function rvSlider(r,q){var v=r.sc[q[0]];return '<div style="margin-top:10px"><div class="row"><b class="grow small">'+esc(q[1])+'</b><span class="small" id="rvl_'+q[0]+'" style="color:'+(v?'var(--amber)':'#8fa0cf')+'">'+(v?v+' of 5':'Not rated')+'</span></div><input type="range" min="1" max="5" step="1" data-rv="sc.'+q[0]+'" value="'+(v||3)+'" style="width:100%;opacity:'+(v?1:.55)+'" aria-label="'+esc(q[1])+'"><div class="row small muted"><span class="grow">1 '+esc(q[2])+'</span><span>5 '+esc(q[3])+'</span></div></div>';}
function rvActs(r){return '<h3 style="margin-top:0">Actions</h3>'+rvLines(r).map(function(l,i){return '<div class="it" data-act="rvTick" data-id="'+r.id+'" data-i="'+i+'"><div class="grow">'+((r.d||{})[i]?'<s class="muted">'+esc(l)+'</s>':esc(l))+'</div><span class="tag '+((r.d||{})[i]?'good':'warn')+'">'+((r.d||{})[i]?'Done':'Open')+'</span></div>';}).join('');}
function rvSummary(r){var L=[RVK[r.kind]+' '+(r.title?'('+r.title+') ':'')+niceDate(r.date)+' by '+r.by];(RVS[r.kind]||[]).forEach(function(g){g[1].forEach(function(q){if(r.sc[q[0]])L.push(q[1]+': '+r.sc[q[0]]+' of 5');});});(RVT[r.kind]||[]).forEach(function(f){var t=(r.tx[f[0]]||'').trim();if(t)L.push(f[1].replace(/\?$/,'')+': '+t);});return L.join('\n');}
function vRev(){var r=rvCur(),h='';
 if(r){var k=r.kind,fields=RVT[k];
  h+='<div class="row" style="margin:6px 0"><button class="btn sm" data-act="rvBack">Back</button><h2 class="grow" style="margin:0 0 0 8px">'+RVK[k]+'</h2></div><p class="small muted">Coaches only. The sliders rate the session, never a player. Saved as you go.</p>';
  h+='<div class="card"><div class="row"><div class="grow"><label style="margin-top:0">Date</label><input type="date" data-rv="date" value="'+esc(r.date)+'"></div><div class="grow"><label style="margin-top:0">By</label><select data-rv="by"><option'+(r.by==='Tim'?' selected':'')+'>Tim</option><option'+(r.by==='Deano'?' selected':'')+'>Deano</option></select></div></div>';
  if(k==='match'){var ms=Object.keys(S.matches).map(function(x){return S.matches[x];}).filter(function(m){return !m.deleted;}).sort(function(a,b){return (b.date||'').localeCompare(a.date||'');}).slice(0,12);h+='<label>Which game</label><select data-rv="mid"><option value="">Choose</option>'+ms.map(function(m){return '<option value="'+m.id+'"'+(r.mid===m.id?' selected':'')+'>'+esc(niceDate(m.date)+' '+(m.ha==='A'?'at ':'v ')+(m.opp||''))+'</option>';}).join('')+'</select>';}
  else h+='<label>Title or theme</label><input data-rv="title" value="'+esc(r.title)+'" placeholder="For example: Win it back, spring">';
  h+='</div>';
  var fi=fields.filter(function(f){return f[4];})[0];
  if(fi)h+='<div class="card" style="border-color:var(--amber)"><h3 style="margin-top:0">Plan v reality</h3><label style="margin-top:0">'+esc(fi[1])+'</label><textarea data-rv="tx.'+fi[0]+'" rows="'+fi[2]+'" placeholder="'+esc(fi[3])+'">'+esc(r.tx[fi[0]]||'')+'</textarea><p class="small muted">Write this before the whistle. Afterwards, rate and compare.</p></div>';
  if(k==='train'&&window.GUI)h+=GUI.revCard(r);
  h+=(RVS[k]||[]).map(function(g){return '<div class="card"><h3 style="margin-top:0">'+esc(g[0])+'</h3>'+g[1].map(function(q){return rvSlider(r,q);}).join('')+'</div>';}).join('');
  h+='<div class="card"><h3 style="margin-top:0">Four Corners we saw</h3><div class="chips">'+RVC[k].map(function(c){return '<button class="chip'+(r.c[c[0]]?' on':'')+'" data-act="rvChip" data-k="c" data-v="'+c[0]+'">'+c[1]+'</button>';}).join('')+'</div>';
  if(k!=='obs')h+='<h3>Welfare</h3><div class="chips">'+RVW.map(function(c){return '<button class="chip'+(r.w[c[0]]?' on':'')+'" data-act="rvChip" data-k="w" data-v="'+c[0]+'">'+c[1]+'</button>';}).join('')+'</div><p class="small muted">A knock or niggle means no jumping or repeated sprints for that lad next week. Safeguarding concerns go to the club welfare officer, not in here.</p>';
  h+='</div><div class="card">'+fields.filter(function(f){return !f[4];}).map(function(f,i){return '<label'+(i?'':' style="margin-top:0"')+'>'+esc(f[1])+'</label>'+(f[2]===1?'<input data-rv="tx.'+f[0]+'" value="'+esc(r.tx[f[0]]||'')+'">':'<textarea data-rv="tx.'+f[0]+'" rows="'+f[2]+'" placeholder="'+esc(f[3]||'')+'">'+esc(r.tx[f[0]]||'')+'</textarea>');}).join('')+'</div>';
  h+='<div class="card" id="rvacts"'+(rvLines(r).length?'':' hidden')+'>'+rvActs(r)+'</div>';
  h+='<div class="card"><div class="row wrap2"><button class="btn grow" data-act="rvCopy">Copy summary</button>'+(r.tx.next?'<button class="btn pri grow" data-act="rvToSb">Use as next session topic</button>':'')+'</div><button class="btn bad block" style="margin-top:8px" data-act="rvDel">Delete this review</button></div>';
  return h;}
 h+='<h2 style="margin:6px 0">Reflect</h2><p class="small muted">Coaches only. Sliders rate the session, never a player. Built on the FA coach planning and reflective model (player engagement, practice design, intended outcomes, coach behaviour) and the Four Corners. Takes five minutes. Do it the same night while it is fresh.</p>';
 h+='<div class="card"><div class="row wrap2"><button class="btn pri grow" data-act="rvNew" data-k="train">Session review</button><button class="btn pri grow" data-act="rvNew" data-k="match">Match review</button><button class="btn grow" data-act="rvNew" data-k="obs">Peer observation</button></div></div>';
 var op=rvOpen();h+='<div class="card"><h3 style="margin-top:0">Still open from last time</h3>'+(op.length?op.slice(0,8).map(function(a){return '<div class="it" data-act="rvTick" data-id="'+a.id+'" data-i="'+a.i+'"><div class="grow small">'+esc(a.t)+'<div class="muted">'+esc(niceDate(a.date))+'</div></div><span class="tag warn">Open</span></div>';}).join(''):'<p class="small muted">Nothing open. Add actions in a review and they carry forward here, and into the builder.</p>')+'</div>';
 ['train','match'].forEach(function(k){var a=rvAvg(k);if(!a.n)return;h+='<div class="card"><h3 style="margin-top:0">'+(k==='train'?'Training':'Match')+' trend, last '+a.n+'</h3>';(RVS[k]).forEach(function(g){g[1].forEach(function(q){var o=a.o[q[0]];if(!o)return;h+='<div style="margin-top:8px"><div class="row small"><span class="grow">'+esc(q[1])+'</span><b>'+o.avg.toFixed(1)+(a.n>1?' ('+(o.last>o.avg+.2?'up':o.last<o.avg-.2?'down':'steady')+')':'')+'</b></div><div style="height:8px;background:#0A173A;border-radius:6px;overflow:hidden"><div style="height:8px;width:'+Math.round(o.avg/5*100)+'%;background:var(--amber)"></div></div></div>';});});h+='<p class="small muted">Average of your own ratings. Lowest bars are where to aim next block. Not for sharing.</p></div>';});
 var all=rvAll().filter(function(r){return !r.del;}).sort(function(a,b){return (b.date||'').localeCompare(a.date||'');}).slice(0,15);
 h+='<div class="card"><h3 style="margin-top:0">Past reviews</h3>'+(all.length?all.map(function(r){return '<div class="it" data-act="rvOpen" data-id="'+r.id+'"><div class="grow"><b>'+RVK[r.kind]+'</b><div class="small muted">'+esc(niceDate(r.date))+(r.title?' &middot; '+esc(r.title):'')+' &middot; '+esc(r.by)+'</div></div></div>';}).join(''):'<p class="small muted">None yet. Start with tonight.</p>')+'</div>';
 return h;}
function rvLastCard(){var rs=rvAll().filter(function(r){return !r.del&&r.kind==='train';}).sort(function(a,b){return (b.date||'').localeCompare(a.date||'');}),r=rs[0],op=rvOpen();if(!r&&!op.length)return '';var h='<div class="card" style="border-color:var(--amber)"><h3 style="margin-top:0">From your last review</h3>';if(r&&r.tx.sat)h+='<p class="small"><b>Saturday sentence:</b> '+esc(r.tx.sat)+'</p>';if(r&&r.tx.next)h+='<p class="small"><b>Aim for this session:</b> '+esc(r.tx.next)+'</p>';if(r&&r.tx.stop)h+='<p class="small"><b>Stop or change:</b> '+esc(r.tx.stop)+'</p>';if(op.length)h+='<div class="small muted">Still open:</div>'+op.slice(0,4).map(function(a){return '<div class="small">&bull; '+esc(a.t)+'</div>';}).join('');return h+'</div>';}
document.addEventListener('input',function(e){var t=e.target;if(!t||!t.dataset||!t.dataset.rv)return;var r=rvCur();if(!r)return;var p=t.dataset.rv;if(t.type==='range'){var q=p.split('.')[1];r.sc[q]=+t.value;t.style.opacity=1;var el=document.getElementById('rvl_'+q);if(el){el.textContent=t.value+' of 5';el.style.color='var(--amber)';}rvSave();}});
document.addEventListener('change',function(e){var t=e.target;if(!t||!t.dataset||!t.dataset.rv)return;var r=rvCur();if(!r)return;var p=t.dataset.rv.split('.');if(p[0]==='tx'){r.tx[p[1]]=t.value;rvSave();if(p[1]==='act'){var ca=document.getElementById('rvacts');if(ca){ca.innerHTML=rvActs(r);ca.hidden=!rvLines(r).length;}}}else if(p[0]==='sc'){r.sc[p[1]]=+t.value;rvSave();}else{r[p[0]]=t.value;if(p[0]==='mid'){var m=S.matches[t.value];if(m){r.title='v '+(m.opp||'');r.date=m.date||r.date;}render(true);}rvSave();}});
Object.assign(ACT,{rvNew:function(d){rvNew(d.k);render();},rvOpen:function(d){view.rv=d.id;render();},rvBack:function(){view.rv=null;render();},rvChip:function(d){var r=rvCur();if(!r)return;r[d.k][d.v]=!r[d.k][d.v];rvSave();render(true);},rvTick:function(d){var r=rvAll().filter(function(x){return x.id===d.id;})[0];if(!r)return;r.d=r.d||{};r.d[d.i]=!r.d[d.i];rvSave(r);render(true);},rvDel:function(){var r=rvCur();if(!r||!confirm('Delete this review?'))return;r.del=true;view.rv=null;rvSave(r);render();},rvCopy:function(){var r=rvCur();if(!r)return;var t=rvSummary(r);if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('Copied');},function(){toast('Could not copy');});else toast('Could not copy');},rvToSb:function(){var r=rvCur(),b=sb();if(!r)return;b.free=r.tx.next;b.topic=-1;b.intro='';b.learn='';touch('settings',S.settings);view.tab='sb';toast('Added to the builder');render();}});
function vPod(){var P=window.POD||[],h='<h2 style="margin:6px 0">Listen</h2><p class="small muted">Podcasts for coaches, players and parents. Listen to an episode before you point a player at it. The players and parents list lives on one page you can send.</p>';
 h+='<div class="card"><div class="row wrap2"><a class="btn pri grow" target="_blank" rel="noopener" data-ext="1" href="../listen.html">Open the players and parents page</a><button class="btn grow" data-act="podCopy" data-id="*">Copy link to send</button></div></div>';
 [['coaches','For coaches'],['players','For players'],['parents','For parents']].forEach(function(g){var l=P.filter(function(p){return p.who[0]===g[0];});if(!l.length)return;h+='<h3>'+g[1]+'</h3>'+l.map(function(p){return '<div class="card"><b>'+esc(p.t)+'</b><div class="small muted">'+esc(p.host)+'</div><p class="small">'+esc(p.why)+'</p>'+(p.vet?'<p class="small" style="color:var(--amber)">'+esc(p.vet)+'</p>':'')+'<div class="row"><a class="btn sm grow" data-ext="1" target="_blank" rel="noopener" href="'+esc(p.url)+'">Listen</a><button class="btn sm" data-act="podCopy" data-id="'+p.id+'">Copy link</button></div></div>';}).join('');});
 return h;}
Object.assign(ACT,{moreJump:function(d){view.tab='more';view.tm=null;setMid(null);closeSheet();render(true);setTimeout(function(){var el=document.getElementById(d.id);if(el)try{el.scrollIntoView({behavior:'smooth',block:'start'});}catch(e){el.scrollIntoView(true);}},60);},setWho:function(d){lsSet('tl.who',d.v);toast('Set to '+d.v);render(true);},podCopy:function(d){var u=d.id==='*'?'https://touchline.cipher-training.co.uk/listen.html':((window.POD||[]).filter(function(p){return p.id===d.id;})[0]||{}).url;if(!u)return;if(navigator.clipboard)navigator.clipboard.writeText(u).then(function(){toast('Link copied');},function(){toast('Could not copy');});}});
/* Fitness builder. Original wording. Built on FIFA 11+ principles and England Football youth guidance. Coaches build it; lads get the plan. */
var FIT=[
{id:'jog',c:'prep',n:'Jog and open the hips',d:'20 yards out and back, then 20 yards with knees up. Open the hip across the body on the way.',dose:'2 lengths each way',reg:'Walk it',pro:'Add a skip',imp:0},
{id:'shuf',c:'prep',n:'Side shuffle and carioca',d:'Stay low, chest up, quick feet. Do not cross your feet on the shuffle.',dose:'2 lengths each way',reg:'Slow it right down',pro:'Add a ball in hands',imp:0},
{id:'lung',c:'prep',n:'Walking lunge with a twist',d:'Long step, back knee soft to the floor, twist over the front leg.',dose:'8 each leg',reg:'Short steps, no twist',pro:'Hold a ball overhead',imp:0},
{id:'swing',c:'prep',n:'Leg swings',d:'Hold a partner or the fence. Swing front and back, then across. Stay tall.',dose:'10 each leg, each way',reg:'Smaller swings',pro:'Add speed, control it',imp:0},
{id:'sq',c:'str',n:'Slow squat',d:'Three seconds down, one up. Knees over toes, heels down, chest up.',dose:'8 to 10 reps',reg:'Squat to a bench',pro:'Pause at the bottom',imp:0},
{id:'split',c:'str',n:'Reverse lunge',d:'Step back, back knee to the floor, push through the front heel. Do not let the front knee fall in.',dose:'6 to 8 each leg',reg:'Hold the fence',pro:'Slow lowering, three seconds',imp:0},
{id:'rdl',c:'str',n:'Single leg Romanian deadlift',d:'Hinge at the hip, long back, back leg reaching behind. Touch the floor, then stand tall.',dose:'6 each leg',reg:'Hold a partner for balance',pro:'Hold a ball in both hands',imp:0},
{id:'nord',c:'str',n:'Partner hamstring lower (Nordic)',d:'Kneel, partner holds your ankles. Lean forward as slowly as you can, hands catch you, push back up.',dose:'3 to 5 slow reps',reg:'Lean only half way',pro:'Lower slower, less push back',imp:0},
{id:'calf',c:'str',n:'Calf raise',d:'Up on both feet, lower slowly on one. Smooth, no bouncing.',dose:'10 each leg',reg:'Both feet',pro:'One foot up and down',imp:0},
{id:'brid',c:'str',n:'Glute bridge march',d:'Back flat, hips up, march feet without letting the hips drop.',dose:'8 each leg',reg:'Plain bridge',pro:'Single leg bridge',imp:0},
{id:'plank',c:'core',n:'Front and side plank',d:'Straight line head to heels. Squeeze everything. Breathe.',dose:'20 seconds front, 15 each side',reg:'On knees',pro:'Lift one foot',imp:0},
{id:'cope',c:'core',n:'Short lever side plank (adductors)',d:'Side plank with your top foot on a partner or cone. Keep hips high.',dose:'10 to 15 seconds each side',reg:'Both knees down',pro:'Longer hold, never past 30 seconds',imp:0},
{id:'acc',c:'spd',n:'10 yard starts',d:'Lean into it, drive the knees, push the floor away. Walk back for recovery.',dose:'4 to 6 reps, full rest',reg:'Jog it at 70 percent',pro:'Start from a lying or turning position',imp:1,alt:'Fast walks, knees high, 20 yards'},
{id:'dec',c:'spd',n:'Sprint and stop in two steps',d:'Run 10 yards, brake with short quick steps, chest over knees, stand still. Quiet feet means good landing.',dose:'4 reps',reg:'Jog and stop',pro:'Stop then go back the other way',imp:1,alt:'Jog and stop, slowly'},
{id:'cod',c:'spd',n:'5, 10, 5 turn',d:'Cones 5 yards apart. Touch each line, plant outside foot, drive off. Alternate the turning foot.',dose:'3 reps each way',reg:'Walk the turns',pro:'Ball at feet',imp:1,alt:'Step and turn at jogging pace'},
{id:'mir',c:'spd',n:'Mirror pairs',d:'One leads, one mirrors in a 5 yard box. Swap every 15 seconds.',dose:'4 rounds',reg:'Smaller box',pro:'Add a ball to the leader',imp:0},
{id:'land',c:'spd',n:'Drop, land and stick',d:'Step off a low step, land on both feet, soft knees, hold for two seconds. Knees stay over the toes.',dose:'6 reps',reg:'Step down only',pro:'Land on one foot',imp:1,alt:'Slow step downs, three seconds'},
{id:'ssg',c:'game',n:'Short games for fitness',d:'4v4 on 30 by 20, three minutes on, one off. Keep score. Heart rate does the work while the ball is rolling.',dose:'3 or 4 rounds',reg:'Bounce player, more space',pro:'Extra opponent, smaller space',imp:0}];
var FITF=[['prep','Prepare and prevent','Warm up and injury prevention, the FIFA 11+ way.'],['str','Strength','Bodyweight strength, technique first.'],['spd','Speed and agility','Short, sharp and fully rested.'],['mix','A bit of everything','One from each.']];
function fitOpt(){var o=view.fit;if(!o)o=view.fit={mins:15,focus:'mix',nig:{}};return o;}
function fitBuild(o){var seed=sbHash(isoToday().slice(0,8)+o.focus+o.mins),pick=function(c,n,sd){return sbShuf(FIT.filter(function(x){return x.c===c;}),seed+sd).slice(0,n);},p=[],m=[];
 p=pick('prep',o.mins>=20?4:3,1);var rest=o.mins-(o.mins>=20?6:5);
 if(o.focus==='prep'){m=pick('str',2,2).concat(pick('core',1,3)).concat(pick('spd',1,4).filter(function(x){return !x.imp;}));}
 else if(o.focus==='str'){m=pick('str',o.mins>=20?4:3,2).concat(pick('core',1,3));}
 else if(o.focus==='spd'){m=pick('spd',o.mins>=20?4:3,2).concat(pick('prep',0,0));}
 else{m=pick('str',2,2).concat(pick('spd',1,5)).concat(pick('core',1,3));}
 if(o.mins<=10)m=m.slice(0,2);if(o.mins===15)m=m.slice(0,4);
 return {prep:p,main:m,rest:rest};}
function fitHtml(){var o=fitOpt(),P=plist(),B=fitBuild(o),any=Object.keys(o.nig).filter(function(k){return o.nig[k];});
 var h='<h2 style="margin:6px 0">Fitness</h2><p class="small muted">Coaches build it. Technique first, never to failure, no maximum lifts. Fitness lives inside the session where it can, short and sharp, and counts towards the ten to twelve minutes of uncontested work.</p>';
 h+='<div class="card"><label style="margin-top:0">How long</label><div class="chips">'+[10,15,20].map(function(n){return '<button class="chip'+(o.mins===n?' on':'')+'" data-act="fitSet" data-k="mins" data-v="'+n+'">'+n+' minutes</button>';}).join('')+'</div><label>Focus</label><div class="chips">'+FITF.map(function(f){return '<button class="chip'+(o.focus===f[0]?' on':'')+'" data-act="fitSet" data-k="focus" data-v="'+f[0]+'">'+f[1]+'</button>';}).join('')+'</div><p class="small muted">'+esc((FITF.filter(function(f){return f[0]===o.focus;})[0]||[])[2]||'')+'</p></div>';
 h+='<div class="card"><h3 style="margin-top:0">Anyone with a knock or niggle?</h3><p class="small muted">Tap shirt numbers. They get the low impact swap, and no jumping or repeated sprinting for them this week.</p><div class="chips">'+P.map(function(p){return '<button class="chip'+(o.nig[p.id]?' on':'')+'" data-act="fitNig" data-id="'+p.id+'">'+esc(p.num?'#'+p.num:shortName(p))+'</button>';}).join('')+'</div></div>';
 function ex(x,low){var sw=low&&x.imp;return '<div class="it" style="cursor:default"><div class="grow small"><b>'+esc(sw?x.alt:x.n)+'</b>'+(sw?' <span class="tag warn">Low impact swap</span>':'')+'<div>'+esc(sw?'Low impact version. No jumping, no sprinting, no hard turns. Keep it smooth and controlled.':x.d)+'</div><div class="muted">'+esc(x.dose)+'. Easier: '+esc(x.reg)+'. Harder: '+esc(x.pro)+'.</div></div></div>';}
 h+='<div class="card"><h3 style="margin-top:0">Prepare</h3>'+B.prep.map(function(x){return ex(x,0);}).join('')+'</div>';
 h+='<div class="card"><h3 style="margin-top:0">Main</h3>'+B.main.map(function(x){return ex(x,0);}).join('')+(any.length?'<h4 style="margin:10px 0 4px">Numbers '+any.map(function(k){return esc(S.players[k]&&S.players[k].num?'#'+S.players[k].num:'?');}).join(', ')+': swap these</h4>'+B.main.filter(function(x){return x.imp;}).map(function(x){return ex(x,1);}).join('')+(B.main.some(function(x){return x.imp;})?'':'<p class="small muted">Nothing high impact in this plan, so no swaps needed.</p>'):'')+'</div>';
 h+='<div class="card"><h3 style="margin-top:0">Rules for the night</h3><div class="small">&bull; Early developer is bigger, not better. Late developer is younger, not weaker. Same task, different load.<br>&bull; Pain in the knee, heel or lower back: stop that exercise, no jumping or repeated sprints for that lad this week, tell Tim.<br>&bull; Full rest between sprints. Quality, not tiredness.<br>&bull; Technique before load. Stop a rep when the form goes.<br>&bull; School, exams and sleep come first. Home work only if they have the energy.<br>&bull; A grown up knows what they are doing at home.</div></div>';
 h+='<div class="card"><div class="row wrap2"><button class="btn grow" data-act="fitProfile">Send to player profile</button><button class="btn pri grow" data-act="fitPdf">Make the PDF</button></div></div>';return h;}
function fitText(){var o=fitOpt(),B=fitBuild(o),L=['Latics U15 Blues fitness, '+o.mins+' minutes ('+FITF.filter(function(f){return f[0]===o.focus;})[0][1]+')','','Warm up'];B.prep.forEach(function(x){L.push('- '+x.n+': '+x.dose);});L.push('','Main');B.main.forEach(function(x){L.push('- '+x.n+': '+x.dose+'. '+x.d);});L.push('','Any pain in your knee, heel or lower back: stop and tell a coach.');return L.join('\n');}
function vFit(){var mode=view.fitMode||'session';var h='';
 if(window.TLFit){h+=TLFit.coachPanel(mode,plist());if(mode!=='session')return intro('Build workouts and stretch routines, save them, and assign by shirt number. Session fitness stays on the Session fitness tab.')+h;}
 return intro('Coaches build it. Technique first, never to failure, no maximum lifts. Fitness lives inside the session where it can.')+h+fitHtml();}
function fitPdf(){var o=fitOpt(),B=fitBuild(o);return Promise.all([sbLoadPdf(),sbImg('mfs.png'),sbImg('../badge.png')]).then(function(im){im=[im[1],im[2]];var D=new window.jspdf.jsPDF({unit:'mm',format:'a4'}),x=16,y=22,W=178;
 function T(t,sz,b,col){D.setFont('helvetica',b?'bold':'normal');D.setFontSize(sz);D.setTextColor.apply(D,col||[20,20,30]);D.splitTextToSize(sbAscii(t),W).forEach(function(l){if(y>272){D.addPage();y=22;}D.text(l,x,y);y+=sz*0.45+1.4;});}
 D.setFillColor(15,23,60);D.rect(0,0,210,12,'F');D.setTextColor(255,255,255);D.setFont('helvetica','bold');D.setFontSize(11);D.text('Wigan Junior Latics U15 Blues  |  Training session',x,8);
 T('Fitness: '+o.mins+' minutes',18,1);T(FITF.filter(function(f){return f[0]===o.focus;})[0][1]+'. Technique first. Never to failure.',10,0,[90,90,100]);y+=3;
 T('Warm up',12,1);B.prep.forEach(function(e){T(e.n+'  ('+e.dose+')',11,1);T(e.d,10);});y+=2;T('Main',12,1);B.main.forEach(function(e){T(e.n+'  ('+e.dose+')',11,1);T(e.d,10);T('Easier: '+e.reg+'.  Harder: '+e.pro+'.',9,0,[110,110,120]);if(e.imp)T('Knock or niggle: '+e.alt+'.',9,0,[150,90,0]);});
 y+=3;T('Rules',12,1);T('Pain in the knee, heel or lower back: stop, no jumping or repeated sprints that week, tell a coach. Early developers are bigger, not better. Late developers are younger, not weaker. School, exams and sleep come first.',10);
 sbBrand(D,im,D.getNumberOfPages());D.save('Latics_fitness_'+isoToday()+'.pdf');});}
Object.assign(ACT,{schedSet:function(d){S.settings.sched=S.settings.sched||{};S.settings.sched[d.k]=Number(d.v);if(d.k==='matchDay'||d.k==='trainDay'){/* keep */;}teamSched();touch('settings',S.settings);render(true);},fitC:function(d){if(!window.TLFit){toast('Fitness loading');return;}var st=TLFit.coachState&&TLFit.coachState(),wn=document.getElementById('tl-fit-wn'),sn=document.getElementById('tl-fit-sn');if(st&&wn)st.workout.name=wn.value;if(st&&sn)st.stretch.name=sn.value;var el={getAttribute:function(k){return d[k]==null?null:String(d[k]);}};var op=d.op||'';if(op==='session'||op==='workout'||op==='stretch'||op==='plans'||op==='week'){view.fitMode=op;TLFit.coachHandle(op,el);render(true);return;}TLFit.coachHandle(op,el,{plist:plist()});if(op==='saveSched'){var sc=TLFit.getSched&&TLFit.getSched();if(sc){S.settings.sched=sc;S.settings.half=sc.half;teamSched();touch('settings',S.settings);}}render(true);},fitSet:function(d){var o=fitOpt();o[d.k]=d.k==='mins'?Number(d.v):d.v;render(true);},fitNig:function(d){var o=fitOpt();o.nig[d.id]=!o.nig[d.id];render(true);},fitCopy:function(){var t=fitText();if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('Copied');},function(){toast('Could not copy');});},fitPdf:function(){fitPdf().catch(function(e){toast(e&&e.message||'Could not make the PDF');});}});
function wbPre(){if(window.WB&&window.IDX)return true;if(!window.__wbl){window.__wbl=1;['idx.js','wb.js'].forEach(function(f){var sc=document.createElement('script');sc.src=f+'?v=62';sc.onload=function(){if(window.WB&&window.IDX&&view.tab==='sb')render(true);};sc.onerror=function(){window.__wbl=0;};document.head.appendChild(sc);});}return false;}
/* welfare words in a Reflect note: raise the existing coach alert (Tim and Deano). The note text and names are never sent. */
function welfareAlert(){return call('alert.send',{title:'Latics welfare flag',msg:(who()||'A coach')+' typed something in Reflect that sounds like a welfare matter. It was not saved. Please check in with them and the club welfare officer.',level:'normal'}).then(function(r){return r;}).catch(function(){return null;});}
try{teamSched();}catch(e){}
window.TLX={S:function(){return S;},get view(){return view;},get BD(){return BD;},bDraw:function(){return bDraw();},esc:esc,niceDate:niceDate,isoToday:isoToday,addDays:addDays,sbSlots:sbSlots,sbDate:sbDate,sbWT:sbWT,sbMins:sbMins,sbHash:sbHash,sbWho:sbWho,sb:sb,touch:touch,toast:toast,render:render,ANI:ANI,rvAll:rvAll,sessAll:sessAll,sessUser:sessUser,sbRid:sbRid,sbAnFile:sbAnFile,ACT:ACT,RSRC:RSRC,resList:resList,plist:plist,effPos:effPos,who:who,show:function(u){return window.viewLink?window.viewLink(u):false;},rvAll:rvAll,rvSave:rvSave,wbPre:wbPre,persist:persist,welfareAlert:welfareAlert};
ACT.wbB3=function stub(d){if(window.WB&&window.IDX){return;}toast('Loading...');var n=0,t=setInterval(function(){n++;if(window.WB&&window.IDX&&ACT.wbB3!==stub){clearInterval(t);ACT.wbB3(d);}else if(n>60){clearInterval(t);toast('Could not load');}},150);wbPre();};
/* ---- Contacts + matchday FA squad list (release 71). Coach only.
   Names, emails, phones, DOBs and FANs come ONLY from the coach-authenticated backend (private sheet tabs Contacts / Squad / SquadMeta).
   Nothing personal is in this file. Cached in IndexedDB (tl.pdf, wiped on sign out). Never sent anywhere else. ---- */
var SGC=[
 {h:'Lancashire FA Safeguarding',l:[
  {n:'Rachael Murphy',r:'Designated Safeguarding Officer (interim)',t:'01772 237137',e:'rachael.murphy@lancashirefa.com'},
  {n:'Chris Doherty',r:'Designated Safeguarding Officer',t:'01772 644271',e:'chris.doherty@lancashirefa.com'},
  {n:'Lancashire FA office',r:'Safeguarding team, general enquiries (9am to 5pm, Mon to Fri)',t:'01772 624000',e:'info@lancashirefa.com'}],src:'https://www.lancashirefa.com/about/rules-and-regulations/safeguarding-and-welfare'},
 {h:'If you cannot reach them',l:[
  {n:'The FA Safeguarding Team',r:'National. Email, or phone and leave a message',t:'0800 169 1863',e:'Safeguarding@TheFA.com'},
  {n:'NSPCC Helpline',r:'Advice for any worry about a child',t:'0808 800 5000',e:'help@nspcc.org.uk'},
  {n:'Emergency',r:'A child is in immediate danger: Police',t:'999'}],src:'https://www.thefa.com/football-rules-governance/safeguarding/section-2-reporting-concerns'}];
var LFA=[{n:'Lancashire FA',r:'Main office, The County Ground, Leyland',t:'01772 624000',e:'info@lancashirefa.com'},{n:'Justyna Demuth',r:'Football Services Manager: discipline, fines and suspensions',t:'01772 644263',e:'info@lancashirefa.com'},{n:'Andrea Gratton',r:'Football Services: competitions and county cups',t:'01772 644267',e:'info@lancashirefa.com'}];
var PV={ct:null,sq:null,busy:0,err:'',ld:0};
function telN(t){return String(t||'').replace(/[^\d+]/g,'');}
function waN(t){var d=telN(t);if(/^0/.test(d))d='44'+d.slice(1);return d.replace(/^\+/,'');}
function ctBtns(o){var b='';if(o.e)b+='<a class="btn" href="mailto:'+esc(o.e)+'">Email</a>';if(o.t){b+='<a class="btn" href="tel:'+esc(telN(o.t))+'">Call</a>';if(/^0?7|^\+?447/.test(telN(o.t)))b+='<a class="btn" data-ext="1" target="_blank" rel="noopener" href="https://wa.me/'+waN(o.t)+'">WhatsApp</a>';}return b?'<div class="row wrap2" style="gap:6px;margin-top:6px">'+b+'</div>':'';}
function ctItem(o){return '<div style="padding:10px 0;border-top:1px solid var(--line)"><b>'+esc(o.n||o.name)+'</b>'+((o.r||o.role)?'<div class="small muted">'+esc(o.r||o.role)+'</div>':'')+((o.e||o.t)?'<div class="small">'+esc(o.e||'')+(o.e&&o.t?' · ':'')+esc(o.t||'')+'</div>':'')+(o.note?'<div class="small" style="color:#ffb86b">'+esc(o.note)+'</div>':'')+ctBtns(o)+'</div>';}
function sgHtml(){return SGC.map(function(g){return '<div class="card"><h3 style="margin-top:0">'+esc(g.h)+'</h3>'+g.l.map(ctItem).join('')+'<p class="small muted" style="margin-top:8px">Source: <a data-ext="1" target="_blank" rel="noopener" href="'+g.src+'">'+esc(g.src.replace(/^https:\/\/(www\.)?/,''))+'</a></p></div>';}).join('');}
function ctLoad(force){if(!CODE)return;if(!PV.ld){PV.ld=1;faGet('p:ct').then(function(d){if(d&&!PV.ct){PV.ct=d;rr();}});faGet('p:sq').then(function(d){if(d&&!PV.sq){PV.sq=d;rr();}});}
 if(PV.busy||(!force&&PV.fresh))return;PV.busy=1;
 Promise.all([call('contacts.get'),call('squad.get')]).then(function(a){PV.busy=0;PV.fresh=1;PV.err='';PV.ct=a[0];faPut('p:ct',a[0]).catch(function(){});if(!PV.sq||!a[1].meta||!PV.sq.meta||(a[1].meta.exported||'')>=(PV.sq.meta.exported||'')){PV.sq=a[1];faPut('p:sq',a[1]).catch(function(){});}rr();}).catch(function(e){PV.busy=0;PV.fresh=1;PV.err=/unknown/i.test(e.message)?'The contacts part of the backend is not switched on yet.':e.message;rr();});}
function rr(){if(view.tab==='ct'||view.tab==='mday')render(true);}
function numOf(name){var k=String(name||'').toLowerCase().replace(/\s+/g,' ').trim(),hit=plist(true).filter(function(p){var n=String(p.name||'').toLowerCase().replace(/\s+/g,' ').trim();return n===k||(n&&k.indexOf(n)===0)||(n&&n.split(' ')[0]===k.split(' ')[0]&&n.split(' ').pop()===k.split(' ').pop());})[0];return hit&&hit.num?String(hit.num):'';}
function vCt(){ctLoad();var c=(PV.ct&&PV.ct.rows)||[],cl=c.filter(function(r){return r.group==='club';}),rf=c.filter(function(r){return r.group==='ref';}),pa=c.filter(function(r){return r.group==='parent';}),ec={};((PV.sq&&PV.sq.rows)||[]).forEach(function(s){ec[s.name]=s;});
 var h=intro('Club, county and parent contacts. Coaches only: this comes from the private sheet and is never shown on the families page (apart from the safeguarding contacts).');
 if(PV.err)h+='<div class="card small" style="color:#ff8a8a">'+esc(PV.err)+'</div>';
 if(!PV.ct&&PV.busy)h+='<div class="card small muted">Loading contacts…</div>';
 h+=sgHtml();
 if(cl.length)h+='<div class="card"><h3 style="margin-top:0">Club officials</h3>'+cl.map(function(r){return ctItem({n:r.name,r:r.role,e:r.email,t:r.phone,note:r.note});}).join('')+'<div class="row wrap2" style="margin-top:8px"><a class="btn grow" href="mailto:?bcc='+encodeURIComponent(cl.map(function(r){return r.email;}).filter(Boolean).join(','))+'">Email all officials</a></div></div>';
 if(rf.length)h+='<div class="card"><h3 style="margin-top:0">Referees</h3>'+rf.map(function(r){return ctItem({n:r.name,r:r.role,e:r.email,t:r.phone,note:r.note});}).join('')+'</div>';
 h+='<div class="card"><h3 style="margin-top:0">Lancashire FA</h3><p class="small muted">Fines, suspensions, discipline and registrations.</p>'+LFA.map(ctItem).join('')+'</div>';
 if(pa.length){var by={},ord=[];pa.forEach(function(r){if(!by[r.player]){by[r.player]=[];ord.push(r.player);}by[r.player].push(r);});ord.sort(function(a,b){return (Number(numOf(a))||99)-(Number(numOf(b))||99)||a.localeCompare(b);});
  var all={};pa.forEach(function(r){if(r.email)all[r.email.toLowerCase()]=r.email;});
  h+='<div class="card"><h3 style="margin-top:0">Parents and carers</h3><a class="btn pri block" data-ext="1" href="mailto:?bcc='+encodeURIComponent(Object.keys(all).map(function(k){return all[k];}).join(','))+'">Email all parents (BCC, '+Object.keys(all).length+')</a><p class="small muted">BCC keeps every family\'s address private from the others.</p>'+ord.map(function(p){var n=numOf(p),e=ec[p];return '<div style="padding:12px 0;border-top:2px solid var(--line)"><b style="font-size:17px">'+(n?'#'+esc(n)+' ':'')+esc(p)+'</b>'+by[p].map(function(r){return ctItem({n:r.name,r:r.role,e:r.email,t:r.phone,note:r.note});}).join('')+(e&&e.ec_name?'<div class="small" style="margin-top:4px"><b>Emergency (FA record):</b> '+esc(e.ec_name)+(e.ec_phone?' · <a href="tel:'+esc(telN(e.ec_phone))+'">'+esc(e.ec_phone)+'</a>':' · no phone on record')+'</div>':'')+'</div>';}).join('')+'</div>';}
 else if(PV.ct)h+='<div class="card small muted">No parent contacts in the sheet yet.</div>';
 h+='<div class="row wrap2"><button class="btn grow" data-act="pvRefresh">Refresh from the sheet</button><button class="btn pri grow" data-act="tab" data-v="mday">Matchday squad list</button></div>';return h;}
function exTxt(m){if(!m||!m.exported)return '';var x=/^(\d{4}-\d\d-\d\d)T(\d\d:\d\d)/.exec(m.exported);return x?ukD(x[1],{day:'numeric',month:'short',year:'numeric'})+', '+x[2]:m.exported;}
var DEF_OFF=[{name:'Tim Ward',role:'Team Manager'},{name:'Deano',role:'Assistant Coach'}];
function offL(m){var o=((m&&m.officials)||[]).slice();DEF_OFF.forEach(function(d){var k=d.name.split(' ')[0].toLowerCase();if(!o.some(function(x){return String(x.name||'').toLowerCase().indexOf(k)>=0;}))o.push(d);});return o;}
function sqRows(){var r=((PV.sq&&PV.sq.rows)||[]).map(function(s){return {num:numOf(s.name),name:s.name,age:s.age,fan:s.fan,reg:s.reg};});r.sort(function(a,b){return (Number(a.num)||99)-(Number(b.num)||99)||a.name.localeCompare(b.name);});return r;}
function vMday(){return sqPdfCard(faMatch());}
var MON={january:1,february:2,march:3,april:4,may:5,june:6,july:7,august:8,september:9,sept:9,october:10,november:11,december:12,jan:1,feb:2,mar:3,apr:4,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12};
function pd(d,mo,y){var m=MON[String(mo).toLowerCase()];if(!m)return '';return y+'-'+('0'+m).slice(-2)+'-'+('0'+d).slice(-2);}
function sqParse(txt){var t=String(txt||'').replace(/\r/g,''),ex='',x=/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})\D{0,12}?(\d{1,2}:\d\d)/.exec(t);if(x)ex=pd(x[1],x[2],x[3])+'T'+('0'+x[4]).slice(-5);
 var L=t.split('\n').map(function(s){return s.trim();}).filter(Boolean),rows=[],off=[],DT=/(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})/;
 for(var i=0;i<L.length;i++){var a=/^Age:?\s*(\d{1,2})\b/i.exec(L[i])||/\bAge:?\s*(\d{1,2})\b/i.exec(L[i]);if(!a)continue;var name='';for(var j=i;j>=Math.max(0,i-3);j--){var c=L[j].replace(/\bAge.*$/i,'').replace(/\b(Male|Female)\b/ig,'').trim();if(/^[A-Z][A-Za-z'\-]+(\s+[A-Z][A-Za-z'\-]+){1,3}$/.test(c)&&!/Emergency|Contact|Squad|Registered|Officials/i.test(c)){name=c;break;}}
  var rg='',blk=L.slice(i,i+3).join(' '),rm=/Reg[a-z]*:?\s*(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})/i.exec(blk)||DT.exec(blk);if(rm)rg=pd(rm[1],rm[2],rm[3]);
  var ecn='',ecp='',em=/Emergency Contact:?\s*(.*)/i.exec(L.slice(i,i+3).join('\n'));if(em){var rest=(em[1]||'').trim()||'';var nx=L[L.indexOf(L.slice(i,i+3).filter(function(s){return /Emergency/i.test(s);})[0])+1]||'';var src=rest||(/^[A-Z][a-z]/.test(nx)&&!/Age/i.test(nx)?nx:'');var pm=/(0\d{9,10}|\+44\d{9,10})/.exec(src.replace(/\s/g,''));ecp=pm?pm[1]:'';ecn=src.replace(/[-–]?\s*(0[\d\s]{9,12}|\+44[\d\s]{9,12})$/,'').trim();}
  if(name&&!rows.some(function(r){return r.name===name;}))rows.push({name:name,age:+a[1],reg:rg,ec_name:ecn,ec_phone:ecp});}
 var om=/Team Officials[^\n]*\n([\s\S]*?)(\n\s*\n|$)/i.exec(t);if(om)om[1].split('\n').forEach(function(s){var q=/^([A-Z][A-Za-z'\-]+(?:\s+[A-Z][A-Za-z'\-]+){1,3}?)\s*[-–,:]?\s*(Team Manager|Assistant Manager|Manager|Assistant Coach|Coach|Team Secretary|Secretary)\s*$/.exec(s.trim());if(q&&q[2])off.push({name:q[1],role:q[2]});});
 return {exported:ex,rows:rows,officials:off};}
function sqMerge(p){var old={};((PV.sq&&PV.sq.rows)||[]).forEach(function(s){old[s.name.toLowerCase()]=s;});return p.rows.map(function(r){var o=old[r.name.toLowerCase()]||{};return {name:r.name,fan:o.fan||'',dob:o.dob||'',age:r.age,reg:r.reg||o.reg||'',ec_name:r.ec_name||'',ec_phone:r.ec_phone||''};});}
function mdayImg(){var m=(PV.sq&&PV.sq.meta)||{},R=sqRows(),off=offL(m),W=1080,rh=56,H=260+R.length*rh+(off.length?110:40),c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d');
 g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle='#0b3d91';g.fillRect(0,0,W,150);g.fillStyle='#fff';g.font='bold 44px system-ui,Arial';g.fillText((m.club||'Wigan Junior Latics')+' '+(m.team||'U15 Blues'),40,70);g.font='28px system-ui,Arial';g.fillText('FA squad list'+(m.exported?' · Exported '+exTxt(m):'')+' · '+R.length+' registered',40,118);
 var hasN=R.some(function(r){return r.num;}),y=200,X=hasN?[40,120,560,660,850]:[-999,40,560,660,850];g.fillStyle='#555';g.font='bold 24px system-ui,Arial';['No','Name','Age','FAN','Registered'].forEach(function(s,i){g.fillText(s,X[i],y);});
 g.font='30px system-ui,Arial';R.forEach(function(r,i){y+=rh;if(i%2===0){g.fillStyle='#f1f4fa';g.fillRect(20,y-38,W-40,rh);}g.fillStyle='#111';g.font='bold 30px system-ui,Arial';g.fillText(r.num||'',X[0],y);g.font='30px system-ui,Arial';var n=r.name;while(g.measureText(n).width>420&&n.length>3)n=n.slice(0,-2)+'…';g.fillText(n,X[1],y);g.fillText(String(r.age||''),X[2],y);g.fillText(r.fan||'',X[3],y);g.fillText(ukD(r.reg,{day:'numeric',month:'short',year:'numeric'}),X[4],y);});
 if(off.length){y+=80;g.fillStyle='#111';g.font='bold 28px system-ui,Arial';g.fillText('Team officials: '+off.map(function(o){return o.name+(o.role?' ('+o.role+')':'');}).join(', '),40,y);}
 return new Promise(function(ok){c.toBlob(function(b){ok(b);},'image/png');});}
Object.assign(ACT,{
 pvRefresh:function(){PV.fresh=0;ctLoad(true);toast('Refreshing…');},
 mdayFs:function(){var el=document.getElementById('mdayfs');if(!el)return;var f=el.requestFullscreen||el.webkitRequestFullscreen;if(f){try{f.call(el);el.style.overflow='auto';}catch(e){}}else{el.style.cssText+=';position:fixed;inset:0;z-index:999;overflow:auto;border-radius:0;margin:0';el.onclick=function(){render(true);};}},
 mdayShare:function(){if(!sqRows().length){toast('No squad list yet');return;}mdayImg().then(function(b){var m=(PV.sq&&PV.sq.meta)||{},nm='Latics-U15-squad-'+String(m.exported||'').slice(0,10)+'.png',f=new File([b],nm,{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'Wigan Junior Latics U15 Blues squad list'}).catch(function(){});return;}
  var u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=nm;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);toast('Picture saved. Send it in WhatsApp.');});},
 sqParse:function(){var ta=document.getElementById('sqpaste'),msg=document.getElementById('sqmsg'),p=sqParse(ta&&ta.value);function say(s,bad){if(msg){msg.textContent=s;msg.style.color=bad?'#ff8a8a':'';}}
  if(!p.rows.length){say('Could not find any players in that text. Copy the whole FA squad list and try again.',1);return;}if(!p.exported){say('Could not find the export date in that text.',1);return;}
  var cur=(PV.sq&&PV.sq.meta&&PV.sq.meta.exported)||'';if(cur&&p.exported<cur){say('That export ('+p.exported.replace('T',' ')+') is older than the one saved. Kept the newer one.',1);return;}
  if(!confirm('Save '+p.rows.length+' players from the export of '+p.exported.replace('T',' ')+'? This replaces the current list.'))return;
  var meta=Object.assign({},(PV.sq&&PV.sq.meta)||{},{exported:p.exported});if(p.officials.length)meta.officials=p.officials;var rows=sqMerge(p);
  say('Saving…');call('squad.set',{meta:meta,rows:rows}).then(function(d){if(d&&d.stale){say('The sheet already has a newer export. Refreshing.',1);PV.fresh=0;ctLoad(true);return;}PV.sq={meta:meta,rows:rows};faPut('p:sq',PV.sq).catch(function(){});toast('Squad list updated');render(true);}).catch(function(e){say(e.message,1);});}
});
window.TLX_sq={parse:sqParse,text:function(b){return sqpText(b);}};
/* ---------- The FA squad list is the FA's own PDF (release 78). Coach only.
   The original PDF lives privately in Tim's Drive (Footy Coaching / FA squad list (coach only)) and comes through the coach backend.
   It holds FANs and possibly dates of birth: never on the family or parent pages, never sent to AI, only shown deliberately on the coach's phone. ---------- */
var SQP={id:'',url:'',blob:null,busy:0,err:'',doc:null,docId:''};
function sqpMeta(){return (PV.sq&&PV.sq.meta)||{};}
function sqpWhen(m){var x=m.pdf_exported?'Exported '+exTxt({exported:m.pdf_exported}):'';var u=/^(\d{4}-\d\d-\d\d)T(\d\d:\d\d)/.exec(m.pdf_uploaded||'');return x+(u?(x?' · ':'')+'Uploaded '+ukD(u[1],{day:'numeric',month:'short',year:'numeric'})+', '+u[2]:'');}
function sqpSet(id,blob){if(SQP.url)URL.revokeObjectURL(SQP.url);SQP.id=id;SQP.blob=blob;SQP.url=URL.createObjectURL(blob);SQP.doc=null;SQP.docId='';}
function sqpLoad(){ctLoad();var m=sqpMeta();if(SQP.busy)return;
 if(!SQP.tried){SQP.tried=1;SQP.busy=1;faGet('p:sqpdf').then(function(c){SQP.busy=0;if(c&&c.blob&&!SQP.id){sqpSet(c.id,c.blob);render(true);}sqpLoad();});return;}
 if(!m.pdf_id||m.pdf_id===SQP.id||SQP.failId===m.pdf_id)return;
 SQP.busy=1;call('squad.pdf.get').then(function(d){SQP.busy=0;SQP.err='';if(d.none){SQP.failId=m.pdf_id;SQP.err=d.gone?'The saved PDF has gone from Drive. Upload it again.':'';render(true);return;}var b=b64Blob(d.b64,'application/pdf');sqpSet(d.pdf_id,b);faPut('p:sqpdf',{id:d.pdf_id,blob:b}).catch(function(){});render(true);}).catch(function(e){SQP.busy=0;SQP.failId=m.pdf_id;SQP.err=dvMsg(e);render(true);});}
function sqpPaint(){var box=document.getElementById('sqpview');if(!box||!SQP.url)return;var id=SQP.id;
 (SQP.doc&&SQP.docId===id?Promise.resolve(SQP.doc):pdfLib().then(function(lib){return lib.getDocument({url:SQP.url,isEvalSupported:false}).promise;}).then(function(d){SQP.doc=d;SQP.docId=id;return d;})).then(function(doc){
  if(!document.body.contains(box))return;box.innerHTML='';var w=Math.min(box.clientWidth||360,1400);
  for(var i=1;i<=doc.numPages;i++){(function(n){var c=document.createElement('canvas');c.style.cssText='display:block;margin:0 auto 6px;background:#fff;max-width:100%';c.setAttribute('aria-label','FA squad list page '+n);box.appendChild(c);
   doc.getPage(n).then(function(pg){var v0=pg.getViewport({scale:1}),dpr=Math.min(window.devicePixelRatio||1,2),v=pg.getViewport({scale:w/v0.width*dpr});c.width=v.width;c.height=v.height;c.style.width=(v.width/dpr)+'px';return pg.render({canvasContext:c.getContext('2d'),viewport:v}).promise;}).catch(function(){});})(i);}
 }).catch(function(){box.innerHTML='<iframe title="FA squad list" src="'+SQP.url+'" style="width:100%;height:78vh;border:0;background:#fff"></iframe>';});}
function sqpUpl(label){return '<label class="btn'+(label?' pri':'')+' block" style="margin-top:8px;text-align:center;cursor:pointer">'+(label||'Upload a newer FA squad PDF')+'<input type="file" id="sqpfile" accept="application/pdf,.pdf" style="display:none"></label><div id="sqpmsg" class="small" style="margin-top:6px"></div>';}
function sqPdfCard(m){sqpLoad();var md=sqpMeta(),has=!!(md.pdf_id||SQP.id),h='<div class="card"><h3 style="margin-top:0">FA squad list</h3>';
 if(m)h+='<p class="small muted" style="margin-top:-4px">For Wigan Junior Latics U15 Blues '+(m.ha==='A'?'at ':'v ')+esc(m.opp||'opponent')+', '+esc(niceDate(m.date))+'</p>';
 if(!has){h+='<p><b>Upload the FA squad PDF</b></p><p class="small muted">In FA Full Time, download the Wigan Junior Latics Blues squad list PDF, then pick it here from your Files or Downloads. It is saved privately in your Footy Coaching Drive folder and only shows in the coach app. The newest one always replaces the old one.</p>'+sqpUpl('Upload the FA squad PDF');}
 else{h+='<p class="small" style="margin:0 0 6px"><b>'+esc(sqpWhen(md)||'Saved FA PDF')+'</b></p>';
  h+=SQP.url?'<div id="sqpview" style="background:#fff;border-radius:10px;padding:4px;min-height:200px"><p style="color:#444;padding:12px">Opening the PDF…</p></div>':'<p class="small muted">'+(SQP.busy||PV.busy?'Loading the FA PDF…':esc(SQP.err||'Could not load the FA PDF.'))+'</p>'+(SQP.err?'<button class="btn block" data-act="sqpRetry">Try again</button>':'');
  if(SQP.url&&SQP.id!==md.pdf_id&&md.pdf_id)h+='<p class="small muted">Showing the copy on this phone while the newest one loads.</p>';
  h+='<div class="row wrap2" style="margin-top:8px"><button class="btn pri grow" data-act="sqpFs">Full screen</button><button class="btn pri grow" data-act="sqpShare">Share to WhatsApp</button></div>';
  h+='<p class="small muted" style="margin-top:6px">This is the FA\'s own PDF. It has FAN numbers and may have dates of birth, so only show or send it to the referee or the other manager when you mean to. Coaches only, never on the parents page.</p>'+sqpUpl();}
 h+='</div>';if(SQP.url)setTimeout(sqpPaint,0);return h;}
function sqpB64(buf){var u=new Uint8Array(buf),s='',i,k=0x8000;for(i=0;i<u.length;i+=k)s+=String.fromCharCode.apply(null,u.subarray(i,i+k));return btoa(s);}
function sqpText(buf){return pdfLib().then(function(lib){return lib.getDocument({data:new Uint8Array(buf.slice(0)),isEvalSupported:false}).promise;}).then(function(doc){var ps=[];for(var i=1;i<=doc.numPages;i++)ps.push(doc.getPage(i).then(function(p){return p.getTextContent();}).then(function(t){var out='',y=null;t.items.forEach(function(it){var yy=it.transform&&it.transform[5];if(y!==null&&Math.abs(yy-y)>2)out+='\n';else if(out)out+=' ';out+=it.str;y=yy;});return out;}));return Promise.all(ps);}).then(function(a){return a.join('\n');}).catch(function(){return '';});}
document.addEventListener('change',function(e){var t=e.target;if(!t||t.id!=='sqpfile')return;var f=t.files&&t.files[0],msg=document.getElementById('sqpmsg');function say(s,bad){if(msg){msg.textContent=s;msg.style.color=bad?'#ff8a8a':'';}}
 if(!f)return;if(!(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name))){say('That is not a PDF. Pick the FA squad list PDF.',1);return;}if(f.size>10*1024*1024){say('That file is too big.',1);return;}
 say('Reading…');f.arrayBuffer().then(function(buf){var hd=String.fromCharCode.apply(null,new Uint8Array(buf.slice(0,4)));if(hd!=='%PDF'){say('That is not a PDF.',1);return;}
  return sqpText(buf).then(function(txt){var p=sqParse(txt),md=sqpMeta(),ex=p.exported||'';
   if(ex&&md.pdf_exported&&ex<md.pdf_exported){say('That PDF was exported '+exTxt({exported:ex})+', older than the saved one ('+exTxt({exported:md.pdf_exported})+'). Kept the newer one.',1);return;}
   if(!confirm('Save this FA squad PDF'+(ex?' (exported '+exTxt({exported:ex})+')':'')+'? It replaces the one saved now.'))return say('');
   say('Saving to your private Drive folder…');
   return call('squad.pdf.set',{name:f.name,exported:ex,b64:sqpB64(buf)}).then(function(d){if(d&&d.stale){say('The sheet already has a newer PDF. Refreshing.',1);PV.fresh=0;ctLoad(true);return;}
    var b=new Blob([buf],{type:'application/pdf'});PV.sq=PV.sq||{meta:{},rows:[]};PV.sq.meta=Object.assign({},PV.sq.meta||{},d);sqpSet(d.pdf_id,b);faPut('p:sqpdf',{id:d.pdf_id,blob:b}).catch(function(){});faPut('p:sq',PV.sq).catch(function(){});toast('FA squad PDF saved');render(true);
    if(p.rows.length&&ex){var cur=(PV.sq.meta&&PV.sq.meta.exported)||'';if(!cur||ex>=cur){var meta=Object.assign({},PV.sq.meta,{exported:ex});if(p.officials.length)meta.officials=p.officials;var rows=sqMerge(p);call('squad.set',{meta:meta,rows:rows}).then(function(r){if(r&&r.stale)return;PV.sq.rows=rows;PV.sq.meta.exported=ex;faPut('p:sq',PV.sq).catch(function(){});}).catch(function(){});}}
   });});}).catch(function(e){say((e&&e.message)||'Could not save it. Try again.',1);});});
Object.assign(ACT,{
 sqpRetry:function(){SQP.failId='';SQP.err='';PV.fresh=0;ctLoad(true);sqpLoad();render(true);},
 sqpFs:function(){if(!SQP.url){toast('The PDF is still loading');return;}var d=dvShell('FA squad list','#');var ft=d.querySelector('#dvfoot');if(ft)ft.remove();dvShow(d,{kind:'pdf',url:SQP.url,name:'FA squad list'});var el=d;var fs=el.requestFullscreen||el.webkitRequestFullscreen;if(fs){try{fs.call(el);}catch(e){}}},
 sqpShare:function(){if(!SQP.blob){toast('The PDF is still loading');return;}var md=sqpMeta(),nm='Latics-U15-Blues-FA-squad-'+String(md.pdf_exported||md.pdf_uploaded||'').slice(0,10)+'.pdf',f=new File([SQP.blob],nm,{type:'application/pdf'});
  if(!confirm('Share the FA squad PDF? It has FAN numbers and may have dates of birth. Only send it to the referee or the other manager.'))return;
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:'Wigan Junior Latics U15 Blues FA squad list'}).catch(function(){});return;}
  /* No PDF sharing on this phone: share a picture of page 1 instead, or save the PDF. */
  (SQP.doc?Promise.resolve(SQP.doc):pdfLib().then(function(lib){return lib.getDocument({url:SQP.url,isEvalSupported:false}).promise;})).then(function(doc){return doc.getPage(1);}).then(function(pg){var v=pg.getViewport({scale:1600/pg.getViewport({scale:1}).width}),c=document.createElement('canvas');c.width=v.width;c.height=v.height;var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);return pg.render({canvasContext:g,viewport:v}).promise.then(function(){return new Promise(function(ok){c.toBlob(ok,'image/png');});});}).then(function(b){var fi=new File([b],nm.replace(/\.pdf$/,'.png'),{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[fi]})){navigator.share({files:[fi],title:'Wigan Junior Latics U15 Blues FA squad list'}).catch(function(){});return;}throw 0;}).catch(function(){var u=URL.createObjectURL(SQP.blob),a=document.createElement('a');a.href=u;a.download=nm;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);toast('PDF saved. Send it in WhatsApp.');});}
});
/* ---------- Attendance requests, stats and the team pick note (release 77). Coaches only. ---------- */
var PUSHW='https://touchline-push.wardyboy11.workers.dev/send';
function famPush(body,url,o){var ur=!!(o&&o.urgent);return fetch(PUSHW,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({code:CODE,title:(ur?'URGENT: ':'')+'Wigan Junior Latics U15 Blues',body:String(body).trim().slice(0,180),url:url||'/family.html',urgent:ur?1:0})}).then(function(r){return r.json();}).then(function(j){if(!j.ok)throw new Error(j.error==='code'?'Code not accepted':'Not sent');return j;});}
function ukDay(iso){if(!iso)return '';var p=String(iso).split('-');var d=new Date(+p[0],+p[1]-1,+p[2]);return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});}
function nextTrainPost(){var td=isoToday();return posts().filter(function(x){return x.type==='training'&&x.date>=td;}).sort(function(a,b){return a.date<b.date?-1:1;})[0]||null;}
function nextMatch(){var td=isoToday();return Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&m.status==='plan'&&m.date&&m.date>=td;}).sort(function(a,b){return a.date<b.date?-1:1;})[0]||null;}
function nextWed(){return nextTrainDay();}
function ansRow(id,pid){var o=null;(view.answers||[]).forEach(function(r){if(r.postId===id&&r.playerId===pid)o=r;});return o;}
function postMatch(m){var id=m.postId||(m.postId=uid());var arr=posts(),o=arr.filter(function(x){return x.id===id;})[0];if(!o){o={id:id};arr.push(o);}
 o.type='match';o.date=m.date;o.time=m.ko;o.place=m.addr||m.venue||(m.ha==='H'?'Home':'Away');o.title='Match '+(m.ha==='A'?'at ':'v ')+(m.opp||'opponent');o.why='';o.bring=kitBring(m);o.status='published';if(!o.publishedAt)o.publishedAt=now();
 S.settings.posts=arr;touch('settings',S.settings);saveM(m);return sync(true).then(function(){return o;});}
function gameMsg(m){var o=(m.ha==='A'?'at ':'v ')+(m.opp||'opponent');return 'Wigan Junior Latics U15 Blues '+o+'\n'+ukDay(m.date)+(m.ko&&m.ko!=='TBA'?', kick off '+m.ko+(meetBy(m.ko)?' (be there by '+meetBy(m.ko)+')':''):'')+((m.addr||m.venue)?'\n'+(m.addr||m.venue):'')+'\nBring: '+kitBring(m)+'\n\nPlaying? Please tap Yes or No in Touchline: https://touchline.cipher-training.co.uk/family.html';}
function trainMsg(p){return 'Training '+ukDay(p.date)+(p.time?', '+p.time:'')+'. Can you make it? Tap Yes or No in Touchline. If not, you can tell us why, but you do not have to.';}
function ansSumR(id){return attPoll(id);}
function attReqCard(){var tp=nextTrainPost(),nm=nextMatch(),mp=nm&&nm.postId?posts().filter(function(x){return x.id===nm.postId&&x.status==='published';})[0]:null;
 var h='<div class="card" id="attreq" style="border-color:#FFB81C"><h3 style="margin-top:0">Attendance requests</h3><p class="small muted">A phone alert to every family with alerts on, and a Yes or No card on their home page. If they say No they can add a reason, but it is never required. Answers and reasons are coaches only and save to the private sheet.</p>';
 h+='<h4 style="margin:10px 0 4px">Training</h4>';
 if(tp){h+='<p class="small"><b>'+esc(tp.title||'Training')+'</b>, '+esc(ukDay(tp.date))+(tp.time?', '+esc(tp.time):'')+(tp.status==='published'?' <span class="tag good">On their page</span>':' <span class="tag warn">Draft</span>')+'</p>'+(tp.status==='published'?ansSumR(tp.id):'')+'<button class="btn pri block" data-act="attAskTrain" data-id="'+tp.id+'">'+(tp.status==='published'?'Send attendance reminder':'Post it and ask who is coming')+'</button>';}
 else h+='<div class="row"><div class="grow"><input type="date" id="atrd" value="'+nextWed()+'"></div><div class="grow"><input type="time" id="atrt" value="'+(teamSched().trainStart||'20:00')+'"></div></div><button class="btn pri block" style="margin-top:6px" data-act="attAskTrain">Ask who is coming to training</button>';
 h+='<h4 style="margin:14px 0 4px">Match day</h4>';
 if(nm){h+='<p class="small"><b>'+esc((nm.ha==='A'?'at ':'v ')+(nm.opp||'opponent'))+'</b>, '+esc(ukDay(nm.date))+(nm.ko?', '+esc(nm.ko):'')+(mp?' <span class="tag good">On their page</span>':'')+'</p>'+(mp?ansSumR(mp.id):'')+'<div class="row wrap2"><button class="btn pri grow" data-act="attAskMatch" data-id="'+nm.id+'">'+(mp?'Send Playing? reminder':'Send the game with Playing? Yes / No')+'</button><button class="btn grow" data-act="attWaMatch" data-id="'+nm.id+'">Share the game</button></div>';}
 else h+='<p class="small muted">No match planned yet. Add one in Match and it shows here.</p>';
 h+='<div class="row wrap2" style="margin-top:10px"><button class="btn grow" data-act="attPull">Pull in answers</button><button class="btn grow" data-act="tab" data-v="att">Attendance and team pick note</button></div></div>';
 return h;}
/* Clip views and the week window */
function pickWin(md){var to=addDays(md,-1),fr=addDays(md,-7);return {fr:fr,to:to};}
function loadAttW(fr,to){var k=fr+'|'+to;if(view.attW&&view.attW.k===k&&(view.attW.busy||now()-view.attW.at<120000))return;view.attW={k:k,busy:1,at:now(),views:(view.attW&&view.attW.k===k?view.attW.views:[])};
 call('att.week',{from:fr,to:to}).then(function(d){view.attW={k:k,at:now(),views:d.views||[]};render(true);}).catch(function(){view.attW={k:k,at:now(),views:[],na:1};render(true);});
 if(!view.answers)loadAnswers(true).then(function(){render(true);});}
function pickData(md){var w=pickWin(md),s=S.settings,att=s.att||{},well=s.attWell||{};
 var tps=posts().filter(function(x){return x.type==='training'&&x.date>=w.fr&&x.date<=w.to;});
 var ds={};Object.keys(att).forEach(function(d){if(d>=w.fr&&d<=w.to)ds[d]=1;});tps.forEach(function(x){ds[x.date]=1;});ds=Object.keys(ds).sort();
 var mt=Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&m.date===md;})[0],mpid=mt&&mt.postId;
 var vw=(view.attW&&view.attW.views)||[];
 var revs=rvAll().filter(function(r){return !r.del&&r.kind==='train'&&r.date>=w.fr&&r.date<=w.to;});
 var rows=plist().map(function(p){var o={p:p,s:[],seen:{},well:[]};ds.forEach(function(d){var tp=tps.filter(function(x){return x.date===d;})[0],a=tp?ansRow(tp.id,p.id):null,reg=att[d]?(att[d][p.id]?'in':'out'):'';o.s.push({d:d,reg:reg,ans:a?a.answer:'',why:a?a.reason:''});if(well[d]&&well[d][p.id])o.well.push({d:d,t:well[d][p.id]});});
  vw.forEach(function(v){if(v.playerId===p.id)o.seen[v.clipId]=v.title||'clip';});
  var ma=mpid?ansRow(mpid,p.id):null;o.md=ma?ma.answer:'';o.mdWhy=ma?ma.reason:'';o.inj=!!ccRec(p.id);return o;});
 return {w:w,ds:ds,rows:rows,revs:revs,mt:mt,clipNa:view.attW&&view.attW.na};}
function pickNote(md){var w=pickWin(md);loadAttW(w.fr,w.to);var D=pickData(md);
 var h='<p class="small muted">Training from '+esc(ukDay(w.fr))+' to '+esc(ukDay(w.to))+' for the game on '+esc(ukDay(md))+'. Coaches only. Evidence for selection, never a ranking, and never shown to parents or players.</p>';
 if(!D.ds.length)h+='<p class="small muted">No training recorded or posted that week yet. Tick who was there in Attendance.</p>';
 h+='<table class="small" style="width:100%"><tr><th style="text-align:left">Player</th><th>Training</th><th>Clips</th><th style="text-align:left">Did well</th><th>Saturday</th></tr>'+D.rows.map(function(r){
  var tr=D.ds.length?r.s.map(function(x){var t=x.reg==='in'?'<span style="color:var(--good)">'+esc(ukDay(x.d).split(' ')[0])+' in</span>':x.reg==='out'?'<span style="color:#ff8a8a">'+esc(ukDay(x.d).split(' ')[0])+' missed</span>':(x.ans==='Y'?esc(ukDay(x.d).split(' ')[0])+' said yes':x.ans==='N'?'<span style="color:#ff8a8a">'+esc(ukDay(x.d).split(' ')[0])+' said no</span>':esc(ukDay(x.d).split(' ')[0])+' no answer');return t+(x.why?' <i>('+esc(x.why)+')</i>':'');}).join('<br>'):'';
  var nc=Object.keys(r.seen).length,ct=D.clipNa?'?':(nc?nc+'':'0');
  var wl=r.well.map(function(x){return esc(x.t===1||x.t==='1'?'Yes':x.t);}).join('; ');
  var sat=r.inj?'<span style="color:#ff8a8a">Not available (welfare)</span>':r.md==='Y'?'<span style="color:var(--good)">Yes</span>':r.md==='N'?'<span style="color:#ff8a8a">No</span>'+(r.mdWhy?' <i>('+esc(r.mdWhy)+')</i>':''):r.md==='M'?'Maybe':(D.mt&&D.mt.postId?'Waiting':'Not asked');
  return '<tr style="border-top:1px solid var(--line)"><td>'+esc(r.p.num||'')+' '+esc(shortName(r.p))+'</td><td>'+tr+'</td><td style="text-align:center"'+(nc?' title="'+esc(Object.keys(r.seen).map(function(k){return r.seen[k];}).join(', '))+'"':'')+'>'+ct+'</td><td>'+wl+'</td><td>'+sat+'</td></tr>';}).join('')+'</table>';
 if(D.clipNa)h+='<p class="small muted">Clip views are not switched on yet. Until they are, this column shows ?.</p>';else h+='<p class="small muted">Clips counts how many different highlights his parent or player code opened that week. Counting started with release 77.</p>';
 if(D.revs.length)h+='<h4 style="margin:10px 0 4px">From Reflect</h4>'+D.revs.map(function(r){var t=r.tx||{};return '<p class="small"><b>'+esc(ukDay(r.date))+'</b>'+(r.by?' ('+esc(r.by)+')':'')+(t.std?'<br>Stand out: '+esc(t.std):'')+(t.well?'<br>What worked: '+esc(t.well):'')+(t.sat?'<br>Saturday: '+esc(t.sat):'')+'</p>';}).join('');
 return h;}
function pickNoteCard(md){if(!md)return '';return '<details class="card" id="picknote"'+(view.pnOpen?' open':'')+'><summary style="cursor:pointer;font-weight:700" data-act="pnTog">Team pick note</summary>'+(view.pnOpen?pickNote(md):'')+'</details>';}
function attStats(){var s=S.settings,att=s.att||{},ds=Object.keys(att).filter(function(d){return d<=isoToday();}),o={};
 plist(true).forEach(function(p){o[p.id]={n:0,of:0,my:0,mn:0};});
 ds.forEach(function(d){Object.keys(o).forEach(function(pid){o[pid].of++;if(att[d][pid])o[pid].n++;});});
 var mps={};posts().forEach(function(x){if(x.type==='match')mps[x.id]=1;});
 (view.answers||[]).forEach(function(r){if(mps[r.postId]&&o[r.playerId]){if(r.answer==='Y')o[r.playerId].my++;else if(r.answer==='N')o[r.playerId].mn++;}});
 return o;}
Object.assign(ACT,{
 pnTog:function(d,b){view.pnOpen=!view.pnOpen;setTimeout(function(){render(true);},0);},
 attPull:function(){loadAnswers(true).then(function(){toast('Answers updated');render(true);});},
 attAskTrain:function(d){var p=d.id?posts().filter(function(x){return x.id===d.id;})[0]:null;
  if(!p){var dt=($('#atrd')||{}).value,tm=($('#atrt')||{}).value||'20:00';if(!dt){toast('Pick the training date');return;}p={id:uid(),type:'training',date:dt,time:tm,place:TRAINADDR,title:'Training',why:'',bring:'Boots, shin pads, a water bottle and a warm top',status:'draft'};posts().push(p);}
  var t=prompt('Check the message. Edit it if you like, then press OK to send to every family with alerts on.',trainMsg(p));if(t===null||t.trim().length<5)return;
  p.status='published';if(!p.publishedAt)p.publishedAt=now();touch('settings',S.settings);
  sync(true).then(function(){return famPush(t);}).then(function(j){toast(pushTxt(j));render(true);}).catch(function(e){toast('Posted on their page. Phone alerts: '+e.message);render(true);});},
 attAskMatch:function(d){var m=S.matches[d.id];if(!m)return;var t=prompt('Check the message. The Playing? Yes / No goes at the bottom. Press OK to send to every family with alerts on.',gameMsg(m).replace(/https:\/\/\S+/,'').trim());if(t===null||t.trim().length<5)return;
  postMatch(m).then(function(){return famPush(t);}).then(function(j){toast(pushTxt(j));render(true);}).catch(function(e){toast('Posted on their page. Phone alerts: '+e.message);render(true);});},
 attWaMatch:function(d){var m=S.matches[d.id];if(!m)return;postMatch(m).then(function(){render(true);});sh117Text(gameMsg(m));},
 attFill:function(){var s=S.settings,dt=view.attDate||isoToday(),p=posts().filter(function(x){return x.type==='training'&&x.date===dt;})[0];if(!p){toast('No training posted for that date');return;}
  loadAnswers(true).then(function(){var at=s.att=s.att||{},a=at[dt]=at[dt]||{},n=0;plist().forEach(function(q){var r=ansRow(p.id,q.id);if(r&&r.answer==='Y'){a[q.id]=1;n++;}});if(!Object.keys(a).length)delete at[dt];touch('settings',s);sync();render(true);toast('Ticked '+n+' who said Yes. Untick anyone who did not turn up.');});},
 attWell:function(d){var s=S.settings,dt=view.attDate||isoToday(),w=s.attWell=s.attWell||{},a=w[dt]=w[dt]||{};
  if(a[d.id]){if(confirm('Clear the did well note?'))delete a[d.id];else return;}else{var t=prompt('What did he do well? Optional, coaches only. Leave empty to just mark it.','');if(t===null)return;a[d.id]=t.trim().slice(0,160)||1;}
  if(!Object.keys(a).length)delete w[dt];var ks=Object.keys(w).sort();while(ks.length>40)delete w[ks.shift()];touch('settings',s);sync();render(true);}
});
/* ===================== Fixture change (release 79) =====================
 * Coach only. Move or postpone a game, optionally push every later game back a week,
 * skipping the Christmas break. Preview old v new, then one family alert and a fresh
 * Playing? Yes / No for each changed game. History stays in coach settings only. */
function fcUk(iso){if(!iso||!/^\d{4}-\d{2}-\d{2}$/.test(iso))return 'date to follow';var p=iso.split('-');return p[2]+'/'+p[1]+'/'+p[0];}
function fcAdd(iso,n){var p=iso.split('-'),d=new Date(Date.UTC(+p[0],+p[1]-1,+p[2]+n));return d.toISOString().slice(0,10);}
function fcDow(iso){var p=iso.split('-');return new Date(Date.UTC(+p[0],+p[1]-1,+p[2])).getUTCDay();}
function fcPlan(){return Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&m.status==='plan';});}
function fcSort(a,b){return (a.date||'9')<(b.date||'9')?-1:(a.date||'9')>(b.date||'9')?1:String(a.ko||'').localeCompare(String(b.ko||''));}
/* default break: day after the last December game to the day before the first January game */
function fcXmasDefault(){var ds=fcPlan().map(function(m){return m.date||'';}).filter(Boolean).sort(),dec='',jan='';
 ds.forEach(function(d){if(d.slice(5,7)==='12')dec=d;});
 if(dec){var ny=String(+dec.slice(0,4)+1);ds.forEach(function(d){if(!jan&&d.slice(0,4)===ny&&d.slice(5,7)==='01')jan=d;});}
 var y=dec?dec.slice(0,4):(function(){var t=isoToday();return t.slice(5,7)<'07'?String(+t.slice(0,4)-1):t.slice(0,4);})();
 return {from:dec?fcAdd(dec,1):y+'-12-21',to:jan?fcAdd(jan,-1):(+y+1)+'-01-03'};}
function fcXmas(){var s=S.settings;if(!s.xmas||!s.xmas.from||!s.xmas.to){s.xmas=fcXmasDefault();s.xmas.auto=1;touch('settings',s);}return s.xmas;}
function fcInBreak(d){var x=fcXmas();return d>=x.from&&d<=x.to;}
function fcFirstSatAfter(d){var n=fcAdd(d,1);while(fcDow(n)!==6)n=fcAdd(n,1);return n;}
function fcSnap(m){return {date:m.date||'',ko:m.ko||'',venue:m.addr||m.venue||'',opp:m.opp||'',ha:m.ha||'H',pp:m.pp?1:0};}
/* pure planner: returns rows {id,old,nw,moved} */
function fcCompute(f){var all=fcPlan().sort(fcSort),t=S.matches[f.id];if(!t)return [];var rows=[],used={};
 var o=fcSnap(t),n={date:f.pp?o.date:(f.date||o.date),ko:f.ko,venue:f.venue,opp:f.opp,ha:o.ha,pp:f.pp?1:0};
 rows.push({id:t.id,old:o,nw:n,main:1});
 if(!f.pp&&n.date)used[n.date]=1;
 if(f.push&&o.date){all.forEach(function(m){if(m.id===t.id||m.pp||!m.date||m.date<=o.date)return;var s=fcSnap(m),d=fcAdd(s.date,7),g=0;
   while(g++<60){if(fcInBreak(d)){d=fcFirstSatAfter(fcXmas().to);continue;}if(used[d]){d=fcAdd(d,7);continue;}break;}
   used[d]=1;var nw=JSON.parse(JSON.stringify(s));nw.date=d;rows.push({id:m.id,old:s,nw:nw});});}
 else all.forEach(function(m){if(m.id!==t.id&&m.date&&!m.pp)used[m.date]=1;});
 rows.forEach(function(r){var a=r.old,b=r.nw;r.moved=a.date!==b.date||a.ko!==b.ko||a.venue!==b.venue||a.opp!==b.opp||a.pp!==b.pp;});
 return rows.filter(function(r){return r.moved;});}
function fcLine(s){return (s.ha==='A'?'at ':'v ')+(s.opp||'opponent')+', '+(s.pp?'postponed, new date to follow':fcUk(s.date)+(s.ko&&s.ko!=='TBA'?' '+s.ko:''));}
function fcMsg(rows){if(!rows.length)return '';var m=rows[0],more=rows.length-1;
 var t='Fixture change: '+(m.nw.pp?((m.old.ha==='A'?'at ':'v ')+(m.old.opp||'opponent')+' on '+fcUk(m.old.date)+' is postponed, new date to follow.'):fcLine(m.old)+' is now '+fcUk(m.nw.date)+(m.nw.ko&&m.nw.ko!=='TBA'?' '+m.nw.ko:'')+'.');
 if(more)t+=' '+more+' later game'+(more>1?'s':'')+' moved back a week.';
 return t+' See Games, then tap Playing? Yes or No.';}
function fcNews(rows){return rows.map(function(r){return r.nw.pp?fcLine(r.old)+' is postponed, new date to follow':fcLine(r.old)+' moves to '+fcUk(r.nw.date)+(r.nw.ko&&r.nw.ko!=='TBA'?' '+r.nw.ko:'');}).join('. ');}
function fcForm(){var f=view.fc;['date','ko','venue','opp'].forEach(function(k){var e=$('#fc_'+k);if(e)f[k]=e.value.trim();});var p=$('#fc_pp');if(p)f.pp=p.value==='1';var q=$('#fc_push');if(q)f.push=q.checked;return f;}
function vFixChange(){var f=view.fc,m=S.matches[f.id];if(!m)return '';var x=fcXmas();
 var h='<div class="card" style="border-color:#FFB81C"><h3>Fixture change: '+(m.ha==='A'?'at ':'v ')+esc(m.opp||'opponent')+'</h3><p class="small muted">Was '+esc(fcUk(m.date))+(m.ko?' '+esc(m.ko):'')+'. Change what you need, check the preview, then save.</p>';
 h+='<label>What is happening</label><select id="fc_pp"><option value="">Moved (new date, time, venue or opposition)</option><option value="1"'+(f.pp?' selected':'')+'>Postponed, no new date yet (goes to the relist list)</option></select>';
 if(!f.pp)h+='<div class="row"><div class="grow"><label>New date</label><input type="date" id="fc_date" value="'+esc(f.date)+'"></div><div class="grow"><label>Kick off</label><input type="time" id="fc_ko" value="'+esc(f.ko)+'"></div></div><label>Venue</label><input id="fc_venue" value="'+esc(f.venue)+'"><label>Opposition</label><input id="fc_opp" value="'+esc(f.opp)+'">';
 h+='<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="fc_push"'+(f.push?' checked':'')+'> Move later fixtures back a week</label><p class="small muted">Skips the Christmas break ('+esc(fcUk(x.from))+' to '+esc(fcUk(x.to))+'). A game landing in it moves to the first Saturday after. Change the break in the box below.</p>';
 h+='<div class="row wrap2"><button class="btn grow" data-act="fcPrev">Show preview</button><button class="btn" data-act="fcClose">Cancel</button></div>';
 if(f.rows){h+='<h3 style="margin-top:12px">Preview</h3>'+(f.rows.length?'<div class="list">'+f.rows.map(function(r){return '<div class="it"><div class="grow"><b>'+esc((r.old.ha==='A'?'at ':'v ')+(r.old.opp||'opponent'))+'</b><div class="small muted">Was '+esc(fcUk(r.old.date))+(r.old.ko?' '+esc(r.old.ko):'')+(r.old.opp!==r.nw.opp?' v '+esc(r.old.opp):'')+'</div><div class="small">Now '+(r.nw.pp?'<b>postponed, to relist</b>':esc(fcUk(r.nw.date))+(r.nw.ko?' '+esc(r.nw.ko):'')+(r.nw.opp!==r.old.opp?' v '+esc(r.nw.opp):'')+(r.nw.venue!==r.old.venue?'<br>'+esc(r.nw.venue):''))+'</div></div></div>';}).join('')+'</div><p class="small muted">Families get one alert:<br>'+esc(fcMsg(f.rows))+'</p><button class="btn pri block" data-act="fcSave">Save, tell families and ask Playing? again</button>':'<p class="muted">Nothing changes.</p>');}
 return h+'</div>';}
function vXmasCard(){var x=fcXmas();return '<div class="card"><h3>Christmas break</h3><p class="small muted">No fixtures are moved into these dates. Starts as the gap between the last December game and the first January game.</p><div class="row"><div class="grow"><label>From</label><input type="date" id="xm_from" value="'+esc(x.from)+'"></div><div class="grow"><label>To</label><input type="date" id="xm_to" value="'+esc(x.to)+'"></div></div><button class="btn sm" data-act="xmasSave">Save break dates</button></div>';}
function vFcHist(){var hs=(S.settings.fxHist||[]).slice(0,8);if(!hs.length)return '';return '<div class="card"><h3>Fixture change history (coaches only)</h3>'+hs.map(function(e){return '<p class="small">'+esc(fcUk(new Date(e.at).toISOString().slice(0,10)))+(e.who?' by '+esc(e.who):'')+': '+esc(e.txt)+'</p>';}).join('')+'</div>';}
Object.assign(ACT,{
 fcOpen:function(d){var m=S.matches[d.id];if(!m)return;var s=fcSnap(m);view.fc={id:m.id,date:d.relist?'':s.date,ko:s.ko,venue:s.venue,opp:s.opp,pp:false,push:!d.relist,relist:!!d.relist};setMid(null);view.tab='match';render();window.scrollTo(0,0);},
 fcClose:function(){view.fc=null;render(true);},
 fcPrev:function(){var f=fcForm();if(!f.pp&&!/^\d{4}-\d{2}-\d{2}$/.test(f.date||'')){f.rows=null;render(true);toast('Pick the new date');return;}f.rows=fcCompute(f);render(true);},
 fcSave:function(){var f=fcForm(),rows=fcCompute(f);if(!rows.length){toast('Nothing changes');return;}
  var msg=prompt('Check the alert. It goes to every family with alerts on. Press OK to save and send, or Cancel to stop.',fcMsg(rows));if(msg===null)return;
  var arr=posts();
  rows.forEach(function(r){var m=S.matches[r.id];if(!m)return;
   if(m.postId){arr.forEach(function(p){if(p.id===m.postId)p.status='removed';});delete m.postId;}
   m.date=r.nw.date;m.ko=r.nw.ko;m.opp=r.nw.opp;if(r.nw.venue!==r.old.venue){m.addr=r.nw.venue;m.venue=r.nw.venue;}
   m.pp=r.nw.pp?1:0;m.ppnote=r.nw.pp?'New date to follow':'';m.relist=r.nw.pp?1:0;saveM(m);});
  S.settings.posts=arr;
  var s=S.settings,hs=s.fxHist=s.fxHist||[];hs.unshift({at:now(),who:who()||'',txt:fcNews(rows)});while(hs.length>60)hs.pop();
  news().unshift({id:uid(),t:('Fixture change. '+fcNews(rows)).slice(0,400),d:isoToday()});touch('settings',s);
  var ask=rows.filter(function(r){return !r.nw.pp&&r.nw.date>=isoToday();}).map(function(r){return S.matches[r.id];});
  view.fc=null;
  ask.reduce(function(p,m){return p.then(function(){return postMatch(m);});},sync(true)).then(function(){return msg.trim().length>4?famPush(msg):{sent:0,total:0};})
   .then(function(j){toast('Saved. Sent to '+j.sent+' of '+j.total+' phones');render(true);}).catch(function(e){toast('Saved. Phone alerts: '+e.message);render(true);});},
 xmasSave:function(){var a=($('#xm_from')||{}).value,b=($('#xm_to')||{}).value;if(!a||!b||b<a){toast('Pick a start and an end after it');return;}S.settings.xmas={from:a,to:b};touch('settings',S.settings);sync();render(true);toast('Break saved: '+fcUk(a)+' to '+fcUk(b));}
});
document.addEventListener('change',function(e){if(e.target&&e.target.id==='fc_pp'&&view.fc){fcForm();view.fc.rows=null;render(true);}});
/* ===================== r116: Game off? on match day =====================
 * Coach only. Shows on Today, the Matchday screen and the match list on match day, before kick off and during the game. Hidden once full time is recorded (Tim, 24 Nov).
 * Same steps as Fixture change: what happened, new date if known, the message, then Send or Cancel.
 * Goes out through the existing family push (everyone with alerts on, parents and players) and the team page news.
 * Urgent: the push says URGENT and stays on screen until tapped, and Tim's and Deano's phones ring (alert.send).
 * No WhatsApp, no direct messages to players, no names in the message. */
var PPD_R=[['pitch','The pitch is not fit to play on'],['weather','Bad weather'],['ref','No referee'],['opp','The other team cannot play'],['us','We do not have enough players'],['abandoned','The game was stopped and abandoned'],['other','Something else (say in the message)']];
function ppdMatch(){var td=isoToday();return Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return m&&!m.deleted&&m.date===td&&m.status!=='done'&&!isTrainM(m);}).sort(function(a,b){return String(a.ko||'').localeCompare(String(b.ko||''));})[0]||null;}
function ppdMsg(m,f){var r=(PPD_R.filter(function(x){return x[0]===f.reason;})[0]||PPD_R[0]),ab=f.reason==='abandoned';
 var t='Game off: U15 Blues '+(m.ha==='A'?'at ':'v ')+(m.opp||'opponent')+' today is '+(ab?'abandoned':'postponed')+'. '+(f.reason==='other'||ab?'':r[1]+'. ');
 t+=f.date?'New date '+fcUk(f.date)+(f.ko?' '+f.ko:'')+'. Please tap Playing? Yes or No again.':'New date to follow.';
 if(!ab&&m.status==='plan')t+=' If you are on your way, please head home.';
 return t.slice(0,180);}
function ppdForm(){var f=view.ppd;if(!f)return null;var g=function(id){var e=$('#'+id);return e?e.value:null;};
 var r=g('pd_reason'),d=g('pd_date'),k=g('pd_ko'),t=g('pd_msg'),u=$('#pd_urgent');
 if(r!==null)f.reason=r;if(d!==null)f.date=d;if(k!==null)f.ko=k;if(t!==null)f.msg=t;if(u)f.urgent=u.checked;return f;}
function ppdCard(m){var f=view.ppd&&view.ppd.id===m.id?view.ppd:null,op=(m.ha==='A'?'at ':'v ')+(m.opp||'opponent'),s=m.ppSent||null;
 var h='<div class="card" id="tl-ppd" style="border-color:#FB7185;border-width:2px">';
 if(!f&&m.pp){h+='<span class="tag tagpp">Game off</span><h3 style="margin:8px 0 4px">'+esc(op)+' is off</h3><p class="small">'+esc(m.ppnote||'New date to follow.')+'</p>';
  if(s)h+='<p class="small muted">'+(s.ok?'Families and players told at '+esc(s.time)+(s.urgent?', as urgent':'')+'. Sent to '+esc(String(s.sent))+' of '+esc(String(s.total))+' phones.':'Saved, but the phone alert did not go: '+esc(s.err||'no signal')+'.')+'</p>';
  return h+'<div class="row wrap2">'+(s&&!s.ok?'<button class="btn pri grow" data-act="ppdRetry" data-id="'+esc(m.id)+'">Try the alert again</button>':'')+'<button class="btn grow" data-act="ppdOpen" data-id="'+esc(m.id)+'">Send another message</button></div></div>';}
 if(!f)return h+'<div class="row" style="align-items:center"><div class="grow"><h3 style="margin:0">Game off?</h3><p class="small muted" style="margin:2px 0 0">Postponed or called off, even on the way or after kick off. You see the message before it goes.</p></div><button class="btn bad" data-act="ppdOpen" data-id="'+esc(m.id)+'" id="ppd-open">Postponed or called off</button></div></div>';
 if(f.step==='check'){h+='<h3 style="margin-top:0">Check before it goes</h3><p class="small">This goes to every family and player with alerts on'+(f.urgent?', marked <b>URGENT</b>. It stays on their screen until they tap it, and rings Tim\'s and Deano\'s phones':'')+'. '+(f.retry?'':'It also goes on the team page news.')+'</p>';
  h+='<div class="card" style="background:rgba(255,255,255,.05);margin:8px 0"><p style="margin:0" id="ppd-preview">'+esc(f.msg)+'</p></div>';
  if(!f.retry)h+='<p class="small muted">The game is marked '+(f.date?'as moved to '+esc(fcUk(f.date))+(f.ko?' '+esc(f.ko):'')+', and families are asked Playing? again.':'as off, new date to follow. It goes on the relist list.')+' Nothing goes until you press Send.</p>';
  return h+'<div class="row wrap2"><button class="btn pri grow" data-act="ppdSend" id="ppd-send">Send</button><button class="btn grow" data-act="ppdBack" id="ppd-cancel">Cancel</button></div></div>';}
 h+='<h3 style="margin-top:0">Game off: '+esc(op)+'</h3><p class="small muted">Same as Fixture change, quicker for match day.</p>';
 h+='<label for="pd_reason">What happened</label><select id="pd_reason">'+PPD_R.map(function(r){return '<option value="'+r[0]+'"'+(f.reason===r[0]?' selected':'')+'>'+esc(r[1])+'</option>';}).join('')+'</select>';
 h+='<div class="row"><div class="grow"><label for="pd_date">New date, if you know it</label><input type="date" id="pd_date" value="'+esc(f.date||'')+'"></div><div class="grow"><label for="pd_ko">Kick off</label><input type="time" id="pd_ko" value="'+esc(f.ko||'')+'"></div></div>';
 h+='<label for="pd_msg">Message for families and players</label><textarea id="pd_msg" maxlength="180" style="min-height:96px">'+esc(f.msg||'')+'</textarea><p class="small muted">No names. Up to 180 letters.</p>';
 h+='<label style="display:flex;gap:10px;align-items:center;min-height:48px;margin-top:6px"><input type="checkbox" id="pd_urgent" style="width:26px;height:26px;min-height:26px"'+(f.urgent?' checked':'')+'> Urgent alert</label><p class="small muted" style="margin-top:0">Shows as URGENT on every phone with alerts on and stays until tapped. Also rings Tim\'s and Deano\'s phones.</p>';
 return h+'<div class="row wrap2"><button class="btn pri grow" data-act="ppdCheck" id="ppd-check">Check and send</button><button class="btn grow" data-act="ppdClose">Cancel</button></div></div>';}
function ppdTop(m){try{if(m&&m.date===isoToday()&&!m.deleted&&m.status!=='done'&&!isTrainM(m))return ppdCard(m);}catch(e){}return '';}
function ppdPush(m,msg,urgent){
 var p=famPush(msg,'/family.html',urgent?{urgent:1}:null).then(function(j){m.ppSent={ok:1,sent:j.sent,total:j.total,urgent:urgent?1:0,time:new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}),msg:msg};saveM(m);sync();toast('Sent to '+j.sent+' of '+j.total+' phones');render(true);})
  .catch(function(e){m.ppSent={ok:0,err:(e&&e.message)||'no signal',urgent:urgent?1:0,msg:msg};saveM(m);toast('Saved. Phone alert did not go: '+((e&&e.message)||'no signal'));render(true);});
 if(urgent)call('alert.send',{title:'Latics URGENT',msg:msg,level:'urgent'}).catch(function(){});
 return p;}
Object.assign(ACT,{
 ppdOpen:function(d){var m=S.matches[d.id];if(!m)return;view.ppd={id:m.id,reason:m.status==='plan'?'pitch':'abandoned',date:'',ko:'',urgent:true,step:'form',edited:false};view.ppd.msg=ppdMsg(m,view.ppd);render(true);var c=$('#tl-ppd');if(c&&c.scrollIntoView)c.scrollIntoView({block:'start'});},
 ppdClose:function(){view.ppd=null;render(true);},
 ppdCheck:function(){var f=ppdForm(),m=f&&S.matches[f.id];if(!m)return;if(f.date&&!/^\d{4}-\d{2}-\d{2}$/.test(f.date)){toast('Pick a proper date or leave it empty');return;}if(f.date&&f.date<=isoToday()){toast('The new date has to be after today');return;}
  if(String(f.msg||'').trim().length<5){toast('Type a short message first');return;}f.msg=String(f.msg).trim().slice(0,180);f.step='check';render(true);},
 ppdBack:function(){if(view.ppd){if(view.ppd.retry)view.ppd=null;else view.ppd.step='form';}render(true);},
 ppdSend:function(){var f=view.ppd,m=f&&S.matches[f.id];if(!m||f.step!=='check')return;if(f.retry){view.ppd=null;render(true);ppdPush(m,f.msg,!!f.urgent);return;}
  var r=(PPD_R.filter(function(x){return x[0]===f.reason;})[0]||PPD_R[0])[1],old=fcSnap(m),arr=posts();
  if(m.postId){arr.forEach(function(p){if(p.id===m.postId)p.status='removed';});delete m.postId;}
  if(m.status!=='plan'&&m.status!=='done'){m.abnd={at:now(),status:m.status,events:m.events,clock:m.clock,stints:m.stints};m.status='plan';m.period=1;m.clock={acc:0,running:false,t0:0};m.stints={};m.events=[];}
  if(f.date){m.date=f.date;if(f.ko)m.ko=f.ko;m.pp=0;m.relist=0;m.ppnote='';}
  else{m.pp=1;m.relist=1;m.ppnote=(f.reason==='other'?'':r+'. ')+'New date to follow.';}
  S.settings.posts=arr;var nw=f.date?fcLine(old)+' moves to '+fcUk(f.date)+(m.ko&&m.ko!=='TBA'?' '+m.ko:'')+'. '+r:fcLine(old).replace(/, .*$/,'')+' today is off. '+r+'. New date to follow';
  var s=S.settings,hs=s.fxHist=s.fxHist||[];hs.unshift({at:now(),who:who()||'',txt:'Game off. '+nw});while(hs.length>60)hs.pop();
  news().unshift({id:uid(),t:('Game off. '+f.msg).slice(0,400),d:isoToday()});touch('settings',s);saveM(m);
  var msg=f.msg,urg=!!f.urgent,moved=!!f.date;view.ppd=null;render(true);
  var go=function(){return ppdPush(m,msg,urg);};
  var sy=Promise.resolve(sync(true));(moved?sy.then(function(){return postMatch(m);}):sy).then(go,go);},
 ppdRetry:function(d){var m=S.matches[d.id];if(!m||!m.ppSent)return;var s=m.ppSent;view.ppd={id:m.id,reason:'other',date:'',ko:'',urgent:!!s.urgent,msg:s.msg||ppdMsg(m,{reason:'other'}),step:'check',edited:true,retry:1};render(true);}
});
document.addEventListener('change',function(e){var t=e.target;if(!t||!view.ppd)return;if(t.id==='pd_reason'||t.id==='pd_date'||t.id==='pd_ko'){var f=ppdForm(),m=S.matches[f.id];if(m&&!f.edited){f.msg=ppdMsg(m,f);var x=$('#pd_msg');if(x)x.value=f.msg;}}else if(t.id==='pd_urgent')ppdForm();});
document.addEventListener('input',function(e){if(e.target&&e.target.id==='pd_msg'&&view.ppd){view.ppd.msg=e.target.value;view.ppd.edited=true;}});
takeShare();
document.addEventListener('click',function(e){var t=e.target;if(t&&t.tagName==='INPUT'&&(t.type==='date'||t.type==='time')&&t.showPicker){try{t.showPicker();}catch(x){}}});
try{rvMigrate();}catch(e){}

/* ---- r80: opposition managers log and league info. Coaches only.
   Names, phones and emails come ONLY from the coach-authenticated backend (private sheet tabs OppContacts / LeagueContacts).
   No phone numbers in this file. Never shown on family pages, never sent to AI. CSV export happens on the coach's own phone. ---- */
var OPV={rows:null,lg:null,busy:0,err:'',fresh:0,dirty:0};
function oppLoad(force){if(!CODE||OPV.busy||(!force&&OPV.fresh))return;OPV.busy=1;
 Promise.all([call('opp.get'),call('league.get')]).then(function(a){OPV.busy=0;OPV.fresh=1;OPV.err='';OPV.rows=a[0].rows||[];OPV.lg=a[1].rows||[];if(view.tab==='opp'||view.tab==='lg'||view.tab==='today')render(true);}).catch(function(e){OPV.busy=0;OPV.fresh=1;OPV.err=/unknown/i.test(e.message)?'This part of the backend is not switched on yet (release 80 backend).':e.message;if(view.tab==='opp'||view.tab==='lg')render(true);});}
function oppTeams(){var seen={},out=[];Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&m.opp;}).sort(function(a,b){return (a.date||'')<(b.date||'')?-1:1;}).forEach(function(m){var k=String(m.opp).trim();if(!seen[k.toLowerCase()]){seen[k.toLowerCase()]=1;out.push(k);}});return out;}
function oppKey(s){if(s&&typeof s==='object')s=s.opp;return String(s||'').toLowerCase().replace(/\bu\d+s?\b/g,'').replace(/[^a-z0-9]/g,'');}
function oppFor(opp){var k=oppKey(opp);if(!k)return null;return (OPV.rows||[]).filter(function(r){var t=oppKey(r.team),c=oppKey(r.club);return (t&&(t===k||k.indexOf(t)===0||t.indexOf(k)===0))||(c&&k.indexOf(c)===0);})[0]||null;}
function oppMatches(r){return Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return !m.deleted&&m.opp&&oppFor(m.opp)===r;}).sort(function(a,b){return (a.date||'')<(b.date||'')?-1:1;});}
function csvQ(v){v=String(v==null?'':v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;}
/* Google Contacts import format (contacts.google.com > Import > CSV). */
var GC_HEAD=['Name','Given Name','Family Name','Group Membership','E-mail 1 - Type','E-mail 1 - Value','Phone 1 - Type','Phone 1 - Value','Organization 1 - Name','Organization 1 - Title','Notes'];
function gcRow(name,email,phone,org,title,notes,group){var p=String(name||'').trim().split(/\s+/);return [name,p.length>1?p.slice(0,-1).join(' '):p[0]||'',p.length>1?p[p.length-1]:'',group+' ::: * myContacts',email?'* Work':'',email||'',phone?'Mobile':'',phone||'',org||'',title||'',notes||''];}
function oppCsv(rows,lg){var L=[GC_HEAD];(rows||[]).forEach(function(r){if(r.name||r.phone||r.email)L.push(gcRow(r.name||r.team,r.email,r.phone,r.club||r.team,'Manager, '+(r.team||r.club),r.notes,'Opposition managers'));});(lg||[]).forEach(function(r){L.push(gcRow(r.name,r.email,r.phone,'Bolton, Bury and District Football League',r.role,r.note,'BBDFL'));});return L.map(function(a){return a.map(csvQ).join(',');}).join('\r\n')+'\r\n';}
function dlFile(name,txt,type){var b=new Blob([txt],{type:type||'text/csv'}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(u);a.remove();},1000);}
function vOpp(){oppLoad();var R=OPV.rows||[],ed=view.opEdit==='new'?{team:view.opPre||''}:(view.opEdit&&R.filter(function(r){return r.id===view.opEdit;})[0])||null;
 var h=intro('Opposition managers for you and Deano. Coaches only: it lives in the private sheet and never shows on the families page.')+'<h2 style="margin:6px 0">Opposition managers</h2>';
 if(OPV.err)h+='<div class="card small" style="color:#ff8a8a">'+esc(OPV.err)+'</div>';
 if(!OPV.rows&&OPV.busy)h+='<div class="card small muted">Loading…</div>';
 var miss=oppTeams().filter(function(t){return OPV.rows&&!oppFor(t);});
 if(miss.length)h+='<div class="card"><h3 style="margin-top:0">From our fixtures, no manager saved yet</h3><div class="chips">'+miss.map(function(t){return '<button class="chip" data-act="opNew" data-v="'+esc(t)+'">+ '+esc(t)+'</button>';}).join('')+'</div></div>';
 if(ed)h+='<div class="card"><h3 style="margin-top:0">'+(ed.id?'Edit manager':'Add a manager')+'</h3><label>Club</label><input id="op_club" value="'+esc(ed.club||'')+'" placeholder="Atherton Town"><label>Team</label><input id="op_team" list="op_tl" value="'+esc(ed.team||'')+'" placeholder="As on the fixture"><datalist id="op_tl">'+oppTeams().map(function(t){return '<option value="'+esc(t)+'">';}).join('')+'</datalist><label>Manager name</label><input id="op_name" value="'+esc(ed.name||'')+'"><label>Phone</label><input id="op_phone" inputmode="tel" value="'+esc(ed.phone||'')+'"><label>Email</label><input id="op_email" inputmode="email" value="'+esc(ed.email||'')+'"><label>Notes</label><textarea id="op_notes" style="min-height:60px">'+esc(ed.notes||'')+'</textarea><div class="row wrap2" style="margin-top:10px"><button class="btn pri grow" data-act="opSave" data-id="'+esc(ed.id||'')+'">Save</button><button class="btn grow" data-act="opCancel">Cancel</button>'+(ed.id?'<button class="btn grow" data-act="opDel" data-id="'+esc(ed.id)+'">Delete</button>':'')+'</div></div>';
 else h+='<button class="btn pri block" data-act="opNew" data-v="">Add a manager</button>';
 h+=R.slice().sort(function(a,b){return String(a.club||a.team).localeCompare(String(b.club||b.team));}).map(function(r){var ms=oppMatches(r);return '<div class="card" style="margin:8px 0"><b style="font-size:17px">'+esc(r.team||r.club)+'</b>'+(r.club&&r.team&&r.team.indexOf(r.club)<0?'<div class="small muted">'+esc(r.club)+'</div>':'')+ctItem({n:r.name||'Manager not known',e:r.email,t:r.phone,note:r.notes})+(ms.length?'<div class="small muted" style="margin-top:6px">Fixtures: '+ms.map(function(m){return esc(fcUk(m.date))+(m.pp?' (postponed)':'');}).join(', ')+'</div>':'')+'<button class="btn sm" style="margin-top:8px" data-act="opEdit" data-id="'+esc(r.id)+'">Edit</button></div>';}).join('');
 if(R.length)h+='<div class="card"><h3 style="margin-top:0">Save to your phone contacts</h3><p class="small muted">Downloads a file in Google Contacts format (opposition managers plus the league referee contacts). Open contacts.google.com, tap Import and pick the file. It stays on your phone and is not sent anywhere else.</p><button class="btn block" data-act="opCsv">Download contacts file (CSV)</button></div>';
 h+='<div class="row wrap2"><button class="btn grow" data-act="opRefresh">Refresh from the sheet</button><button class="btn grow" data-act="tab" data-v="lg">League info</button></div>';return h;}
function vLg(){oppLoad();var L=OPV.lg||[];
 var h=intro('Bolton, Bury and District Football League contacts. Coaches only: phone numbers come from the private sheet and never show on the families page.')+'<h2 style="margin:6px 0">League info</h2>';
 if(OPV.err)h+='<div class="card small" style="color:#ff8a8a">'+esc(OPV.err)+'</div>';
 h+='<div class="card kcard"><h3 style="margin-top:0">Referees: before every game</h3><p><b>Confirm with the appointed referee by the Wednesday before your game.</b></p><p class="small">No reply from the league-appointed referee, or you need one for a league game? Contact the refereeing team with the <b>date of the fixture, age group, kick off time and venue</b>.</p><a class="btn pri block" href="mailto:bbdflreferees@gmail.com?subject='+encodeURIComponent('Referee needed: Wigan Junior Latics U15 Blues')+'">Email the referees department</a></div>';
 if(L.length)h+='<div class="card"><h3 style="margin-top:0">Referees department</h3>'+L.map(function(r){return ctItem({n:r.name,r:r.role,e:r.email,t:r.phone,note:r.note});}).join('')+'</div>';
 else if(!OPV.busy)h+='<div class="card small muted">No league contacts in the sheet yet. Run setupR80 once in the backend.</div>';
 h+='<div class="card"><h3 style="margin-top:0">League website</h3><p class="small">Fixtures, rules, forms and everything else from the league.</p><a class="btn block" data-ext="1" target="_blank" rel="noopener" href="https://www.bbdfl.org">www.bbdfl.org</a></div>';
 h+='<div class="row wrap2"><button class="btn grow" data-act="tab" data-v="opp">Opposition managers</button><button class="btn grow" data-act="tab" data-v="refs">Referees we know</button></div>';return h;}
/* Wednesday 'confirm the referee' prompt for the next fixture. Deadline is the Wednesday before the game. */
function refWed(date){var p=String(date).split('-'),d=new Date(+p[0],+p[1]-1,+p[2]),back=(d.getDay()-3+7)%7||7;d.setDate(d.getDate()-back);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function refDue(m,td){if(!m||m.pp||!m.date||m.date<=td)return '';if((S.settings.refOk||{})[m.id]===m.date)return '';var w=refWed(m.date),p=w.split('-'),mon=new Date(+p[0],+p[1]-1,+p[2]-2),mi=mon.getFullYear()+'-'+String(mon.getMonth()+1).padStart(2,'0')+'-'+String(mon.getDate()).padStart(2,'0');if(td<mi)return '';return td>w?'late':td===w?'today':'soon';}
function refPrompt(m){var st=refDue(m,isoToday());if(!st)return '';
 return '<div class="card" style="border:2px solid '+(st==='late'?'#ff8a8a':'#ffb81c')+'"><h3 style="margin-top:0">'+(st==='today'?'Today: confirm the referee':st==='late'?'Referee not confirmed yet':'Confirm the referee by Wednesday')+'</h3><p class="small">'+(m.ha==='A'?'at ':'v ')+esc(m.opp||'Opponent TBC')+', '+esc(fcUk(m.date))+' '+esc(m.ko||'')+'. League rule: confirm with the appointed referee by Wednesday '+esc(fcUk(refWed(m.date)))+'.'+(st==='late'?' No reply? Email the refereeing team with the date, age group, kick off and venue.':'')+'</p><div class="row wrap2"><button class="btn pri grow" data-act="refOk" data-id="'+m.id+'">Referee confirmed</button><button class="btn grow" data-act="refMail" data-id="'+m.id+'">Email referees dept</button><button class="btn grow" data-act="tab" data-v="lg">League info</button></div></div>';}
function refMailTo(m){var body='Hello,\n\nWe need a referee (or have had no reply from the appointed referee) for:\n\nDate: '+fcUk(m.date)+'\nAge group: U15\nKick off: '+(m.ko||'')+'\nVenue: '+(m.venue||'')+'\nFixture: '+(m.ha==='A'?(m.opp+' v Wigan Junior Latics U15 Blues'):('Wigan Junior Latics U15 Blues v '+m.opp))+'\n\nThanks,\nTim Ward';return 'mailto:bbdflreferees@gmail.com?subject='+encodeURIComponent('Referee: U15 '+fcUk(m.date)+' '+(m.ko||''))+'&body='+encodeURIComponent(body);}
function oppSave(){OPV.busy=1;return call('opp.set',{rows:OPV.rows}).then(function(){OPV.busy=0;toast('Saved to the private sheet');render(true);}).catch(function(e){OPV.busy=0;toast(e.message);});}
Object.assign(ACT,{
 opNew:function(d){view.opEdit='new';view.opPre=d.v||'';render(true);},
 opEdit:function(d){view.opEdit=d.id;render(true);},
 opCancel:function(){view.opEdit='';render(true);},
 opSave:function(d){var g=function(i){return (($('#'+i)||{}).value||'').trim();},o={id:d.id||uid(),club:g('op_club').slice(0,80),team:g('op_team').slice(0,80),name:g('op_name').slice(0,60),phone:g('op_phone').slice(0,24),email:g('op_email').slice(0,80),notes:g('op_notes').slice(0,300),matches:''};if(!o.team&&!o.club){toast('Add the club or team');return;}if(!OPV.rows)OPV.rows=[];var i=-1;OPV.rows.forEach(function(r,k){if(r.id===o.id)i=k;});o.matches=oppMatches(o).map(function(m){return m.id;}).join(' ');if(i>=0)OPV.rows[i]=o;else OPV.rows.push(o);view.opEdit='';oppSave();},
 opDel:function(d){if(!confirm('Delete this manager from the sheet?'))return;OPV.rows=(OPV.rows||[]).filter(function(r){return r.id!==d.id;});view.opEdit='';oppSave();},
 opRefresh:function(){OPV.fresh=0;oppLoad(true);toast('Refreshing…');},
 opCsv:function(){dlFile('touchline-contacts-'+isoToday()+'.csv',oppCsv(OPV.rows,OPV.lg));toast('Contacts file downloaded');},
 refOk:function(d){var m=S.matches[d.id];if(!m)return;var o=S.settings.refOk=S.settings.refOk||{};o[m.id]=m.date;touch('settings',S.settings);render(true);toast('Referee confirmed');},
 refMail:function(d){var m=S.matches[d.id];if(m)location.href=refMailTo(m);}
});

/* ---------- Release 81: alert counts, Today votes, profile feed, anonymous reply attachments ---------- */
var PSTATS=null;
function pushStats(){return call('push.stats').then(function(d){PSTATS=d;return d;}).catch(function(){return null;});}
function pushTxt(j){var t='Sent to '+(j.sent||0)+' of '+(j.total||0)+' device'+(j.total===1?'':'s');if(PSTATS&&PSTATS.missing)t+=' · '+PSTATS.missing.length+' famil'+(PSTATS.missing.length===1?'y has':'ies have')+' not turned alerts on';pushStats();return t;}
function votesToday(){
 var tp=nextTrainPost(),nm=nextMatch(),mp=nm&&nm.postId?posts().filter(function(x){return x.id===nm.postId;})[0]:null;
 if(!view._r81a){view._r81a=1;loadAnswers(true).then(function(){render(true);});}
 if(!PSTATS&&!view._r81p){view._r81p=1;pushStats().then(function(d){if(d)render(true);});}
 var one=function(lbl,p){if(!p)return '<p class="small muted"><b>'+lbl+':</b> no attendance request posted yet.</p>';var r=ansSum(p.id);
  var no=r.N.map(function(x){var a=ansRow(p.id,x.id);return '#'+esc(String(x.num||'?'))+' '+esc(shortName(x))+(a&&a.reason?': '+esc(a.reason):'');});
  return '<h3 style="margin:8px 0 4px">'+lbl+' · '+esc(ukDay(p.date))+(p.time?' '+esc(p.time):'')+'</h3><div class="bar"><span style="background:#14532d">Yes '+r.Y.length+'</span><span style="background:#6b4a0a">Maybe '+r.M.length+'</span><span style="background:#7f1d33">No '+r.N.length+'</span><span style="background:#26407a">Not answered '+r.none.length+'</span></div>'+
  (r.none.length?'<p class="small"><b>Not answered:</b> '+r.none.map(function(x){return '#'+esc(String(x.num||'?'))+' '+esc(shortName(x));}).join(', ')+'</p>':'')+
  (no.length?'<p class="small"><b>No, with reasons (coach only):</b> '+no.join('; ')+'</p>':'');};
 var h='<div class="card" style="border-color:#FFB81C"><h2>Votes</h2><p class="small muted">Live answers from families. Coach only.</p>'+one('Next training',tp)+one('Next match',mp||null);
 var V=(view.hub&&view.hub.vote)||null;if(V)['motm','poty'].forEach(function(k){if(V[k]&&V[k].open)h+='<p class="small"><b>'+(k==='motm'?'Man of the match':'Player of the year')+':</b> voting open'+(V[k].n!=null?', '+V[k].n+' votes in':'')+'</p>';});
 if(PSTATS)h+='<p class="small"><b>Alerts:</b> '+PSTATS.on+' of '+PSTATS.squad+' families have turned alerts on'+(PSTATS.missing.length?'. Not yet: '+PSTATS.missing.map(function(x){return '#'+esc(x.num||'?')+' '+esc(x.name);}).join(', '):'')+'</p>';
 return h+'</div>';}
function vaAttUI(r){var ss=(typeof sessAll==='function'?sessAll():[]).slice(0,60);
 return '<label class="small">Attach a session (optional)</label><select id="vs_'+r.id+'" style="width:100%"><option value="">None</option>'+ss.map(function(x){return '<option value="'+esc(x.id)+'">'+esc(x.title||x.name||x.id)+'</option>';}).join('')+'</select><label class="small">Attach Drive, library or web links (one per line: Title | https://...)</label><textarea id="vl_'+r.id+'" rows="2" placeholder="Passing drills | https://drive.google.com/..."></textarea>';}
function vaAtt(id){var a=[],s=$('#vs_'+id),l=$('#vl_'+id);
 if(s&&s.value){var x=sessAll().filter(function(z){return z.id===s.value;})[0];if(x)a.push({t:'Session: '+(x.title||x.name||x.id),u:'',kind:'session'});}
 if(l)l.value.split('\n').forEach(function(line){line=line.trim();if(!line)return;var m=line.split('|'),u=(m.length>1?m[m.length-1]:m[0]).trim(),t=m.length>1?m.slice(0,-1).join('|').trim():'';if(/^https:\/\//.test(u))a.push({t:t||u,u:u,kind:'link'});});
 return a;}
/* Send to player profile: the only way to share player content. No WhatsApp, email or direct messages. */
window.sendToProfile=function(item){
 var pl=plist(),w=document.createElement('div');w.className='r81m';w.style.cssText='position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:flex-end;justify-content:center';
 w.innerHTML='<div class="card" style="max-width:520px;width:100%;max-height:85vh;overflow:auto;margin:0"><h2>Send to player profile</h2><p class="small muted">Posts <b>'+esc(item.t)+'</b> into the player feed in the app. Players see it on their profile. There is no direct messaging.</p><label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="r81all" style="width:auto;min-height:0"> Whole squad</label><div id="r81pl" class="chips">'+pl.map(function(p){return '<button class="chip" data-pid="'+esc(p.id)+'">#'+esc(String(p.num||'?'))+' '+esc(shortName(p))+'</button>';}).join('')+'</div><label class="small">Note (optional)</label><textarea id="r81n" rows="2"></textarea><div style="display:flex;gap:8px;margin-top:8px"><button class="btn" id="r81go">Send</button><button class="btn sec" id="r81x">Cancel</button></div></div>';
 document.body.appendChild(w);
 w.addEventListener('click',function(e){var c=e.target.closest('[data-pid]');if(c){c.classList.toggle('on');return;}if(e.target.id==='r81x'||e.target===w)w.remove();
  if(e.target.id==='r81go'){var all=w.querySelector('#r81all').checked,ids=[].map.call(w.querySelectorAll('[data-pid].on'),function(b){return b.getAttribute('data-pid');});
   if(!all&&!ids.length){toast('Pick a player or the whole squad');return;}
   call('feed.send',{all:all,pids:ids,item:{t:item.t,u:item.u||'',kind:item.kind||'link',note:(w.querySelector('#r81n').value||item.note||'').trim()}}).then(function(d){w.remove();toast('Sent to '+(all?'the whole squad':d.n+' player profile'+(d.n===1?'':'s')));}).catch(function(e){toast(e.message);});}});};
Object.assign(ACT,{fitProfile:function(){var t=fitText();window.sendToProfile({t:'Fitness plan',kind:'plan',note:t.slice(0,400)});}});
/* ===================== Release 117: Share inside Touchline, Tuesday review, Friday prep =====================
 * One Share sheet for every coach Share button. In app first: Whole team, Players, Parents only, Choose people, Coaches only.
 * Players only ever get items on their own profile, and their parent sees the same. No WhatsApp or messages to players.
 * WhatsApp, Copy link and Email only sit under More ways, and only for public team pages (the 3-5-2 shape, stretches, the guide).
 * Ratings, coach notes, welfare, medical and coach only items cannot go to families. The server refuses them too (backend v39).
 * Nothing sends without Send, then Send again on the check step. Cancel writes nothing. No push alerts are sent from here. */
var SH117={caps:null,capsAt:0,o:null};
function sh117Caps(force){if(!force&&SH117.capsAt&&now()-SH117.capsAt<600000)return Promise.resolve(SH117.caps||{});SH117.capsAt=now();return call('share.caps').then(function(d){SH117.caps=d||{};return SH117.caps;}).catch(function(){SH117.caps={};return SH117.caps;});}
function sh117HasAud(){return !!(SH117.caps&&SH117.caps.aud&&SH117.caps.aud.indexOf('parents')>-1);}
var SH117_BLOCK=/^(coach|coachonly|coach-only|rating|ratings|coachnote|coachnotes|attitude|welfare|niggle|medical|health|injury|concussion|consent|marks|fm|selection|review|rev|reflect)$/i;
function sh117BlockWhy(o){if(SH117_BLOCK.test(String(o.kind||'')))return 'Ratings, coach notes, welfare and medical items stay with the coaches.';if(/coachesvoice\.com/i.test(String(o.u||'')))return 'Coaches\u2019 Voice is coach only.';var tx=String(o.t||'')+' '+String(o.note||'');if(/\bcoach(es)? only\b|\bratings?\s*[:=]|\brated\s+\d|\bwelfare\b|\bconcussion\b|\bmedical\b|\battitude\b/i.test(tx))return 'This looks like a rating, coach note or welfare item. Those stay with the coaches.';return '';}
function sh117Public(o){if(o.coachOnly)return false;var u=String(o.u||'');if(!u)return false;try{var x=new URL(u,location.href);if(x.origin!==location.origin)return false;return /^\/(shape|stretch)\//.test(x.pathname)||/^\/guide(_parents)?\.html$/.test(x.pathname);}catch(e){return false;}}
function sh117FromText(t){t=String(t||'').trim();var m=t.match(/https:\/\/\S+/),u=m?m[0]:'',rest=t.replace(u,'').trim(),lines=rest.split('\n').map(function(x){return x.trim();}).filter(Boolean);return {t:(lines[0]||'Message from the coaches').slice(0,120),u:u,note:lines.slice(1).join('\n').slice(0,300),kind:'note'};}
function sh117Group(p){var ps=effPos(p)||[],f=ps[0]||'';if(f==='GK')return 'k';if(f==='RWB'||f==='LWB')return 'w';var l=LINE[f];return l===1?'d':l===2?'m':l===3?'f':'';}
var SH117_GRP=[['k','Keepers'],['d','Back three'],['w','Wing backs'],['m','Midfield'],['f','Forwards']];
var SH117_AUD=[['team','Whole team','Every player and every parent. Shows on the team feed.'],['players','Players','Each player on their own profile. Each parent sees what went to their child.'],['parents','Parents only','Parents only. Players do not see it.'],['pick','Choose people','Pick players by shirt number, or a group such as Keepers.'],['coaches','Coaches only','Only Tim and Deano, on coach Today.']];
function sh117WhoLine(s){var n=Object.keys(s.picks).filter(function(k){return s.picks[k];}).length;if(s.aud==='pick')return n?(s.pickPar?'Parents of '+n+' chosen player'+(n===1?'':'s')+' only. The players do not see it.':n+' chosen player'+(n===1?'':'s')+', each on their own profile. Their parents see it too.'):'Pick at least one player.';var a=SH117_AUD.filter(function(x){return x[0]===s.aud;})[0];return a?a[2]:'';}
function sh117Close(){var w=document.getElementById('sh117');if(w)w.remove();document.removeEventListener('keydown',sh117Key,true);try{if(SH117.back&&SH117.back.focus)SH117.back.focus();}catch(e){}SH117.o=null;}
function sh117Key(e){if(e.key==='Escape'){e.preventDefault();sh117Close();}}
function sh117Html(){var s=SH117.o,it=s.it,why=sh117BlockWhy(it),aud=sh117HasAud(),h='';
 h+='<div class="card sh117in" tabindex="-1"><h2 id="sh117h" style="margin-top:0">Share in Touchline</h2><p class="small" style="margin:0 0 8px"><b>'+esc(it.t)+'</b>'+(it.u?'<br><span class="muted" style="word-break:break-all">'+esc(it.u.replace(/^https:\/\/(www\.)?/,'').slice(0,70))+'</span>':'')+'</p>';
 if(s.step==='check'){var cnt=Object.keys(s.picks).filter(function(k){return s.picks[k];}).length,a=SH117_AUD.filter(function(x){return x[0]===s.aud;})[0];
  h+='<div class="sh117chk" role="group" aria-labelledby="sh117q"><p id="sh117q" style="font-weight:700;margin:4px 0">Send to '+esc(s.aud==='pick'?(s.pickPar?'parents of '+cnt+' chosen player'+(cnt===1?'':'s'):cnt+' chosen player'+(cnt===1?'':'s')):a[1])+'?</p><p class="small muted" style="margin:0 0 6px">'+esc(sh117WhoLine(s))+'</p>'+(s.note?'<p class="small" style="white-space:pre-wrap;margin:0 0 8px">'+esc(s.note)+'</p>':'')+(s.err?'<p class="small" role="alert" style="color:var(--bad)">'+esc(s.err)+'</p>':'')+'<div class="row wrap2" style="gap:8px"><button type="button" class="btn grow" data-sh="back">Cancel</button><button type="button" class="btn pri grow" data-sh="go" id="sh117go"'+(s.busy?' disabled':'')+'>'+(s.busy?'Sending':'Send')+'</button></div></div></div>';return h;}
 if(why&&!it.coachOnly)h+='<p class="small" role="note" style="color:var(--amber);margin:0 0 6px">'+esc(why)+' You can keep it for Tim and Deano only.</p>';
 else if(it.coachOnly)h+='<p class="small" role="note" style="color:var(--amber);margin:0 0 6px">Coach only. It can only go to Tim and Deano.</p>';
 var lock=!!(why||it.coachOnly);
 h+='<div role="radiogroup" aria-labelledby="sh117wl" class="sh117aud"><p id="sh117wl" class="small muted" style="margin:0 0 4px">Who should see it?</p>'+SH117_AUD.map(function(x){var dis=(lock&&x[0]!=='coaches')||(x[0]==='parents'&&!aud),on=s.aud===x[0];return '<button type="button" role="radio" class="sh117opt'+(on?' on':'')+'" aria-checked="'+(on?'true':'false')+'"'+(dis?' aria-disabled="true" disabled':'')+' data-sh="aud" data-v="'+x[0]+'"><b>'+esc(x[1])+'</b><span class="small muted">'+esc(dis&&x[0]==='parents'&&!lock?'Needs the backend update (v39) first.':x[2])+'</span></button>';}).join('')+'</div>';
 if(s.aud==='pick'){var pl=plist();
  h+='<div class="sh117pick"><p class="small muted" style="margin:6px 0 4px">Groups</p><div class="chips">'+SH117_GRP.filter(function(g){return pl.some(function(p){return sh117Group(p)===g[0];});}).map(function(g){return '<button type="button" class="chip sh117chip" data-sh="grp" data-v="'+g[0]+'">'+esc(g[1])+'</button>';}).join('')+'</div><p class="small muted" style="margin:8px 0 4px">Players</p><div class="chips">'+pl.map(function(p){var on=!!s.picks[p.id];return '<button type="button" class="chip sh117chip'+(on?' on':'')+'" aria-pressed="'+(on?'true':'false')+'" data-sh="pid" data-v="'+esc(p.id)+'">#'+esc(String(p.num||'?'))+' '+esc(shortName(p))+'</button>';}).join('')+'</div>'+(aud?'<label class="small sh117tog"><input type="checkbox" id="sh117par"'+(s.pickPar?' checked':'')+'> Send to their parents only</label>':'')+'</div>';}
 h+='<label for="sh117n" class="small" style="display:block;margin-top:8px">Add a line (optional)</label><textarea id="sh117n" rows="2" maxlength="300" placeholder="For example: Watch this before Wednesday">'+esc(s.note)+'</textarea>';
 h+='<p class="small muted" id="sh117who" aria-live="polite" style="margin:6px 0">'+esc(sh117WhoLine(s))+'</p>';
 h+='<div class="row wrap2" style="gap:8px"><button type="button" class="btn grow" data-sh="x">Cancel</button><button type="button" class="btn pri grow" data-sh="send" id="sh117send">'+(s.aud==='coaches'?'Save for coaches':'Send')+'</button></div>';
 if(!lock&&s.aud!=='coaches'&&sh117FriOk())h+='<button type="button" class="btn block sh117q" data-sh="queue" style="margin-top:8px">Add to Friday prep instead</button>';
 if(it.pub&&!lock)h+='<details class="sh117more"><summary>More ways</summary><p class="small muted" style="margin:6px 0">Public team page. Fine for the parents\u2019 WhatsApp group. Never message a player directly.</p><div class="row wrap2" style="gap:8px"><button type="button" class="btn grow" data-sh="copy">Copy link</button><a class="btn grow" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(it.t+'\n'+it.u)+'">WhatsApp</a><a class="btn grow" href="mailto:?subject='+encodeURIComponent(it.t)+'&body='+encodeURIComponent(it.t+'\n'+it.u)+'">Email</a></div></details>';
 return h+'</div>';}
function sh117Paint(){var w=document.getElementById('sh117');if(!w)return;var n=document.getElementById('sh117n');if(n&&SH117.o)SH117.o.note=n.value;w.innerHTML=sh117Html();}
function sh117Open(it){it=it||{};it.t=String(it.t||'Touchline').slice(0,120);it.u=String(it.u||'');it.kind=it.kind||'link';it.pub=sh117Public(it);
 var lock=!!(sh117BlockWhy(it)||it.coachOnly);SH117.back=document.activeElement;SH117.o={it:it,aud:lock?'coaches':'players',picks:{},pickPar:false,note:String(it.note||'').slice(0,300),step:'pick',err:'',busy:false};
 var old=document.getElementById('sh117');if(old)old.remove();
 var w=document.createElement('div');w.id='sh117';w.className='sh117';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-labelledby','sh117h');
 w.innerHTML=sh117Html();document.body.appendChild(w);document.addEventListener('keydown',sh117Key,true);
 w.addEventListener('click',sh117Click);w.addEventListener('change',function(e){if(e.target&&e.target.id==='sh117par'){SH117.o.pickPar=e.target.checked;var x=document.getElementById('sh117who');if(x)x.textContent=sh117WhoLine(SH117.o);}});
 w.addEventListener('input',function(e){if(e.target&&e.target.id==='sh117n')SH117.o.note=e.target.value;});
 setTimeout(function(){var f=w.querySelector('.sh117opt.on')||w.querySelector('.sh117in');if(f)f.focus();},30);
 if(!SH117.caps)sh117Caps().then(function(){if(SH117.o&&SH117.o.step==='pick')sh117Paint();});}
function sh117Click(e){var w=document.getElementById('sh117'),s=SH117.o;if(!s)return;if(e.target===w){sh117Close();return;}var b=e.target.closest('[data-sh]');if(!b||b.disabled)return;var a=b.getAttribute('data-sh'),v=b.getAttribute('data-v');
 if(a==='x'){sh117Close();return;}
 if(a==='aud'){s.aud=v;s.err='';sh117Paint();var f=w.querySelector('.sh117opt.on');if(f)f.focus();return;}
 if(a==='pid'){s.picks[v]=!s.picks[v];sh117Paint();var f2=w.querySelector('[data-sh="pid"][data-v="'+v+'"]');if(f2)f2.focus();return;}
 if(a==='grp'){var L=plist().filter(function(p){return sh117Group(p)===v;}),all=L.every(function(p){return s.picks[p.id];});L.forEach(function(p){s.picks[p.id]=!all;});sh117Paint();return;}
 if(a==='copy'){if(window.TLShare)TLShare.copy(s.it.u);return;}
 if(a==='queue'){sh117Paint();var d=sh117FriDoc(),aud=s.aud==='pick'?(s.pickPar?'parents':'players'):s.aud,pids=Object.keys(s.picks).filter(function(k){return s.picks[k];});d.items.push({k:'own_'+uid(),t:s.it.t,u:s.it.u,kind:s.it.kind,note:s.note,aud:aud,pids:s.aud==='pick'?pids:[],st:'ok',own:1,by:who()||'Tim'});touch('gd',d);sh117Close();toast('Added to Friday prep. Nothing sent.');render(true);return;}
 if(a==='send'){sh117Paint();if(s.aud==='pick'&&!Object.keys(s.picks).some(function(k){return s.picks[k];})){toast('Pick a player or a group first');return;}s.step='check';s.err='';sh117Paint();var g=document.getElementById('sh117go');if(g)g.focus();return;}
 if(a==='back'){s.step='pick';sh117Paint();return;}
 if(a==='go'){if(s.busy)return;s.busy=true;sh117Paint();sh117Deliver({t:s.it.t,u:s.it.u,kind:s.it.kind,note:s.note,coachOnly:s.it.coachOnly},s.aud==='pick'?(s.pickPar?'parents':'players'):s.aud,Object.keys(s.picks).filter(function(k){return s.picks[k];}),s.aud==='pick').then(function(msg){sh117Close();toast(msg);render(true);}).catch(function(er){s.busy=false;s.err=er.message||'Not sent. Try again.';sh117Paint();});return;}}
/* deliver one approved item. aud: team, players, parents or coaches. pick: true when pids are chosen people. */
function sh117Deliver(it,aud,pids,pick){
 if(aud==='coaches'){var d={id:'sh117c_'+uid(),t:it.t,u:it.u||'',note:it.note||'',by:who()||'Tim',at:now()};S.gd=S.gd||{};S.gd[d.id]=d;touch('gd',d);return Promise.resolve('Saved for Tim and Deano on Today');}
 var why=sh117BlockWhy(it);if(why||it.coachOnly)return Promise.reject(new Error(why||'Coach only. Not sent.'));
 if(aud==='parents'&&!sh117HasAud())return Promise.reject(new Error('Parents only needs the backend update (v39) first. Not sent.'));
 if(pick&&!pids.length)return Promise.reject(new Error('Pick a player first.'));
 return call('feed.send',{all:!pick,pids:pick?pids:[],aud:aud,item:{t:it.t,u:it.u||'',kind:it.kind||'link',note:String(it.note||'').trim().slice(0,400),aud:aud}}).then(function(r){var n=(r&&r.n)||pids.length;return aud==='team'?'Sent to the whole team':aud==='parents'?(pick?'Sent to parents of '+n+' player'+(n===1?'':'s'):'Sent to all parents'):(pick?'Sent to '+n+' player profile'+(n===1?'':'s'):'Sent to every player profile');});}
/* every coach Share button comes here first */
window.TLShareInApp=function(o){o=o||{};var t=o.title||'Touchline',tx=String(o.text||'');var note=(tx&&tx!==t&&tx.replace(/^U15 Blues:\s*/,'')!==t&&!/\(U15 Blues resource\)$/.test(tx))?tx:'';sh117Open({t:t,u:o.url||'',note:note,kind:o.kind||'link',coachOnly:!!o.coachOnly});};
window.sendToProfile=function(item){item=item||{};sh117Open({t:item.t,u:item.u||'',note:item.note||'',kind:item.kind||'link'});};
function sh117Text(t){sh117Open(sh117FromText(t));}
/* Coaches only box on Today */
function sh117Box(){var L=Object.keys(S.gd||{}).filter(function(k){return /^sh117c_/.test(k);}).map(function(k){return S.gd[k];}).filter(function(x){return x&&!x.del&&now()-(x.at||0)<21*864e5;}).sort(function(a,b){return b.at-a.at;}).slice(0,5);
 if(!L.length)return '';return '<div class="card sh117card" id="sh117box"><h3 style="margin-top:0">For coaches only</h3><p class="small muted">Shared by Tim or Deano. Families never see this.</p>'+L.map(function(x){return '<div class="it" style="cursor:default"><div class="grow small"><b>'+esc(x.t)+'</b>'+(x.note?'<div style="white-space:pre-wrap">'+esc(x.note)+'</div>':'')+'<div class="muted">'+esc(x.by||'')+', '+esc(niceDate(new Date(x.at).toISOString().slice(0,10)))+'</div></div>'+(x.u?'<a class="btn sm" target="_blank" rel="noopener" href="'+esc(x.u)+'">Open</a>':'')+'<button class="btn sm" data-act="sh117BoxDel" data-id="'+esc(x.id)+'" aria-label="Remove '+esc(x.t)+'">Remove</button></div>';}).join('')+'</div>';}
/* ---------- Tuesday 19:00 weekly review (Tim and Deano see each other's) ---------- */
function sh117Dow(){return new Date().getDay();}/* 0 Sun .. 6 Sat */
function sh117Hm(){var d=new Date();return d.getHours()*60+d.getMinutes();}
function sh117TueOn(){var d=sh117Dow(),m=sh117Hm();return (d===2&&m>=19*60)||(d===3&&m<20*60);}
function sh117Revs(kind,since){return rvAll().filter(function(r){return r&&!r.del&&r.kind===kind&&(r.date||'')>=since;});}
function sh117TueCard(){if(!sh117TueOn())return '';var td=isoToday(),wk=weekKey(td);if(lsGet('tl.r117.tue')===wk)return '';
 var sun=addDays(wk,-1),lastWed=addDays(wk,-5),me=who()||'Tim',other=me==='Deano'?'Tim':'Deano',plan=!!todoSt().plan[wk];
 var mr=sh117Revs('match',addDays(wk,-2)),tr=sh117Revs('train',lastWed);
 function by(L,n){return L.filter(function(r){return String(r.by||'')===n;})[0];}
 function row(L,k,label,help){var mine=by(L,me),theirs=by(L,other);return '<div class="it" style="cursor:default;flex-wrap:wrap"><div class="grow"><b>'+esc(label)+'</b><div class="small muted">'+esc(help)+'</div><div class="small">'+esc(me)+': '+(mine?'<span style="color:var(--good)">done</span>':'not yet')+' &middot; '+esc(other)+': '+(theirs?'<span style="color:var(--good)">done</span>':'not yet')+'</div></div><div class="row" style="gap:6px">'+(theirs?'<button class="btn sm" data-act="sh117RvOpen" data-id="'+esc(theirs.id)+'">Read '+esc(other)+'\u2019s</button>':'')+'<button class="btn sm'+(mine?'':' pri')+'" data-act="'+(mine?'sh117RvOpen':'sh117RvNew')+'" data-id="'+esc(mine?mine.id:'')+'" data-k="'+k+'">'+(mine?'Open mine':'Start')+'</button></div></div>';}
 var ld=lastDone(),noGame=!ld||(ld.date||'')<addDays(wk,-3);
 var h='<div class="card sh117card" id="sh117tue" style="border-color:var(--amber)"><h3 style="margin-top:0">Weekly review</h3><p class="small muted">About 3 minutes. You and '+esc(other)+' can read each other\u2019s. Coaches only, never families.</p>';
 if(!noGame)h+=row(mr,'match','Reflection on Saturday','What went well, one thing to fix.');
 h+=row(tr,'train','Training scores','Last Wednesday: four quick sliders from the FA reflective model.');
 h+='<div class="it" style="cursor:default;flex-wrap:wrap"><div class="grow"><b>Plan Wednesday</b><div class="small muted">20:00 to 21:00. Keeper work built into every drill.</div><div class="small">'+(plan?'<span style="color:var(--good)">Planned</span>':'Not planned yet')+'</div></div><button class="btn sm'+(plan?'':' pri')+'" data-act="tab" data-v="sb">'+(plan?'Open':'Plan it')+'</button></div>';
 return h+'<button class="btn block" data-act="sh117TueHide" style="margin-top:8px">Hide until next week</button></div>';}
/* ---------- Friday 18:00 Saturday prep: draft share ideas, Approve, Edit or Skip, then Send or Cancel ---------- */
function sh117SatMatch(){var d=sh117Dow(),td=isoToday(),sat=d===6?td:addDays(td,(6-d+7)%7);var m=Object.keys(S.matches).map(function(k){return S.matches[k];}).filter(function(m){return m&&!m.deleted&&!m.pp&&m.status!=='done'&&m.date===sat&&!isTrainM(m);})[0];return m||null;}
function sh117FriOn(){var d=sh117Dow(),m=sh117Hm();return (d===5&&m>=18*60)||(d===6&&m<9*60);}
function sh117FriOk(){return sh117FriOn()&&!!sh117SatMatch();}
function sh117Meet(ko,mins){var p=String(ko||'').match(/^(\d{1,2}):(\d{2})/);if(!p)return '';var t=(+p[1])*60+(+p[2])-(mins||30);return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0');}
function sh117Ideas(m){var out=[],sc=teamSched(),meet=sh117Meet(m.ko,sc.meetBefore||30),kit={H:'Home kit',A:'Away kit',T:'Third kit'}[m.kit]||'Kit as normal';
 out.push({k:'meet',t:'Saturday: '+(m.ha==='A'?'at ':'v ')+(m.opp||'our match'),note:(meet?'Meet '+meet+' for a '+m.ko+' kick off':'Kick off '+(m.ko||'tbc'))+(m.venue?' at '+m.venue:'')+'. '+kit+(m.kitColours?' ('+m.kitColours+')':'')+'. Bring water, shin pads and a warm top.',kind:'note',aud:'team'});
 out.push({k:'shape',t:'Our 3-5-2 for Saturday',u:location.origin+'/shape/',note:'Have a look at your position and your job before the game.',kind:'link',aud:'players'});
 if(m.rc&&m.rc.pub)out.push({k:'rc',t:'Your role card for Saturday',note:'Your role card is on your page. Read it before the game.',kind:'note',aud:'players'});
 var gk=plist().filter(function(p){return (effPos(p)||[]).indexOf('GK')>-1;}).map(function(p){return p.id;});
 if(gk.length)out.push({k:'gk',t:'Keeper focus for Saturday',note:'Starting position as the ball goes wide, then quick, safe distribution to start our attacks.',kind:'note',aud:'players',pids:gk});
 try{var r=(S.settings.short||[]).map(resByKey).filter(function(x){return x&&x.v&&/^https:\/\//.test(x.v)&&x.s!==0&&x.s!==7;})[0];if(r)out.push({k:'vid',t:r.t,u:r.v,note:'Worth a watch before Saturday.',kind:'link',aud:'players'});}catch(e){}
 if((m.scout||[]).length)out.push({k:'scout',t:'What we know about '+(m.opp||'them'),note:(m.scout||[]).slice(0,5).map(function(n){return n.txt;}).join('\n'),kind:'note',aud:'coaches'});
 return out;}
function sh117FriDoc(){var m=sh117SatMatch();var id='sh117fri_'+(m?m.date:isoToday());S.gd=S.gd||{};var d=S.gd[id];if(!d){d={id:id,mid:m?m.id:'',items:[]};S.gd[id]=d;}
 if(m&&!d.made){sh117Ideas(m).forEach(function(x){x.st='';d.items.push(x);});d.made=1;}return d;}
var SH117_AN={team:'Whole team',players:'Players',parents:'Parents only',coaches:'Coaches only'};
function sh117FriCard(){if(!sh117FriOn())return '';var m=sh117SatMatch();if(!m)return '';var d=sh117FriDoc(),ok=d.items.filter(function(x){return x.st==='ok';}),ed=view.sh117ed||'',chk=view.sh117chk;
 var h='<div class="card sh117card" id="sh117fri" style="border-color:var(--amber)"><h3 style="margin-top:0">Saturday prep</h3><p class="small muted">'+esc((m.ha==='A'?'at ':'v ')+(m.opp||''))+', kick off '+esc(m.ko||'tbc')+'. Approve, edit or skip each idea. Nothing goes until you press Send and then Send again.</p>';
 d.items.forEach(function(x,i){var pc=x.pids&&x.pids.length?(x.aud==='parents'?'Parents of ':'')+x.pids.length+' chosen':SH117_AN[x.aud]||'Players',done=x.st==='sent';
  h+='<div class="it sh117idea" style="cursor:default;display:block" data-k="'+esc(x.k)+'"><div class="row" style="gap:6px;flex-wrap:wrap"><b class="grow">'+esc(x.t)+'</b><span class="tag">'+esc(pc)+'</span></div>';
  if(ed===x.k&&!done)h+='<label class="small" for="sh117e_'+i+'">Words</label><textarea id="sh117e_'+i+'" rows="3" maxlength="300">'+esc(x.note||'')+'</textarea><div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" data-act="sh117FriEdit" data-k="">Cancel</button><button class="btn sm pri" data-act="sh117FriSave" data-k="'+esc(x.k)+'" data-i="'+i+'">Save words</button></div>';
  else h+=(x.note?'<div class="small" style="white-space:pre-wrap;margin:4px 0">'+esc(x.note)+'</div>':'')+(x.u?'<div class="small muted" style="word-break:break-all">'+esc(x.u.replace(/^https:\/\/(www\.)?/,'').slice(0,60))+'</div>':'')+(done?'<div class="small" style="color:var(--good)">Sent'+(x.by?' by '+esc(x.by):'')+'</div>':'<div class="row sh117dec" role="group" aria-label="Decide on '+esc(x.t)+'" style="gap:6px;margin-top:6px"><button class="btn sm'+(x.st==='ok'?' pri':'')+'" aria-pressed="'+(x.st==='ok')+'" data-act="sh117FriSet" data-k="'+esc(x.k)+'" data-v="ok">Approve</button><button class="btn sm" data-act="sh117FriEdit" data-k="'+esc(x.k)+'">Edit</button><button class="btn sm'+(x.st==='skip'?' pri':'')+'" aria-pressed="'+(x.st==='skip')+'" data-act="sh117FriSet" data-k="'+esc(x.k)+'" data-v="skip">Skip</button></div>');
  h+='</div>';});
 if(chk&&ok.length)h+='<div class="sh117chk" role="group" aria-labelledby="sh117fq" style="margin-top:10px"><p id="sh117fq" style="font-weight:700;margin:0 0 4px">Send '+ok.length+' approved item'+(ok.length===1?'':'s')+'?</p><ul class="small" style="margin:0 0 8px 18px;padding:0">'+ok.map(function(x){return '<li>'+esc(x.t)+' to '+esc(x.pids&&x.pids.length?x.pids.length+' chosen':SH117_AN[x.aud])+'</li>';}).join('')+'</ul>'+(view.sh117err?'<p class="small" role="alert" style="color:var(--bad)">'+esc(view.sh117err)+'</p>':'')+'<div class="row wrap2" style="gap:8px"><button class="btn grow" data-act="sh117FriChk" data-v="0">Cancel</button><button class="btn pri grow" id="sh117fgo" data-act="sh117FriGo">Send</button></div></div>';
 else h+='<button class="btn pri block" style="margin-top:10px" data-act="sh117FriChk" data-v="1"'+(ok.length?'':' disabled aria-disabled="true"')+'>'+(ok.length?'Send '+ok.length+' approved':'Approve something to send')+'</button>';
 return h+'</div>';}
function sh117Prompts(){var h='';try{h+=sh117TueCard();}catch(e){}try{h+=sh117FriCard();}catch(e){}try{h+=sh117Box();}catch(e){}return h;}
Object.assign(ACT,{
 sh117RvNew:function(d){ACT.tab({v:'rev'});rvNew(d.k);render();},
 sh117RvOpen:function(d){ACT.tab({v:'rev'});view.rv=d.id;render();},
 sh117TueHide:function(){lsSet('tl.r117.tue',weekKey(isoToday()));render(true);},
 sh117BoxDel:function(d){var x=(S.gd||{})[d.id];if(!x)return;x.del=1;touch('gd',x);render(true);},
 sh117FriSet:function(d){var D=sh117FriDoc(),x=D.items.filter(function(y){return y.k===d.k;})[0];if(!x||x.st==='sent')return;x.st=x.st===d.v?'':d.v;x.by=who()||'Tim';touch('gd',D);view.sh117chk=false;render(true);},
 sh117FriEdit:function(d){view.sh117ed=d.k||'';render(true);},
 sh117FriSave:function(d){var D=sh117FriDoc(),x=D.items.filter(function(y){return y.k===d.k;})[0],ta=document.getElementById('sh117e_'+d.i);if(x&&ta){x.note=ta.value.trim().slice(0,300);x.st='ok';x.by=who()||'Tim';touch('gd',D);}view.sh117ed='';render(true);},
 sh117FriChk:function(d){view.sh117chk=d.v==='1';view.sh117err='';render(true);if(view.sh117chk)setTimeout(function(){var g=document.getElementById('sh117fgo');if(g)g.focus();},50);},
 sh117FriGo:function(){var D=sh117FriDoc(),L=D.items.filter(function(x){return x.st==='ok';});if(!L.length)return;var b=document.getElementById('sh117fgo');if(b)b.disabled=true;var n=0,errs=[];
  L.reduce(function(p,x){return p.then(function(){return sh117Deliver(x,x.aud,x.pids||[],!!(x.pids&&x.pids.length)).then(function(){x.st='sent';x.at=now();x.by=who()||'Tim';n++;}).catch(function(e){errs.push(x.t+': '+e.message);});});},Promise.resolve()).then(function(){touch('gd',D);view.sh117chk=!!errs.length;view.sh117err=errs.join(' ');render(true);toast(errs.length?'Sent '+n+'. '+errs.length+' not sent.':'Sent '+n+'. Players see them on their own page, parents too.');});}
});
/* r81 fix: r80 and r81 blocks now sit inside the app scope so ACT, call, view and S are reachable. */
/* ===================== Release 87: app shell =====================
 * Fixed top bar, five tabs at the bottom (side rail on a PC), More in the top bar.
 * Every page has an address (#/tab), so a refresh, an update or an iPhone memory clear
 * lands back on the same page and at the same scroll point. No names are kept in the address.
 * Base44 ideas (attendance, guides, roles, more) rebuilt on our own data shapes. */
var R87={routes:{},last:'',boot:true};
var ROUTABLE=(function(){var o={};Object.keys(GRP).forEach(function(g){GRP[g].forEach(function(t){o[t]=1;});});o.guides=1;o.roles=1;return o;})();
function routeNow(){if(view.mid&&M(view.mid))return '#/m/'+encodeURIComponent(view.mid);var r='#/'+view.tab;if(grpOf(view.tab)==='train')r+='/'+modeOf(view.tab);return r;}
function routeRead(h){h=String(h||'').replace(/^#\/?/,'');if(!h)return null;var p=h.split('/');if(p[0]==='m'&&p[1])return {mid:decodeURIComponent(p[1])};if(!ROUTABLE[p[0]])return null;return {tab:p[0],tm:TM[p[1]]?p[1]:null};}
function routeApply(o){if(!o)return false;if(o.mid){if(!S.matches[o.mid])return false;setMid(o.mid);return true;}view.tab=o.tab;view.tm=o.tm||(grpOf(o.tab)==='train'?modeOf(o.tab):null);setMid(null);return true;}
function scrollAll(){try{return JSON.parse(localStorage.getItem('tl.scroll'))||{};}catch(e){return {};}}
function scrollSave(){var r=R87.last;if(!r)return;var a=scrollAll();a[r]=Math.round(window.scrollY);var k=Object.keys(a);while(k.length>60){delete a[k.shift()];}try{localStorage.setItem('tl.scroll',JSON.stringify(a));}catch(e){}}
var scT=0;window.addEventListener('scroll',function(){clearTimeout(scT);scT=setTimeout(scrollSave,180);},{passive:true});
window.addEventListener('pagehide',scrollSave);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')scrollSave();});
function scrollBack(r){var y=scrollAll()[r]||0;window.scrollTo(0,y);if(y){setTimeout(function(){if(R87.last===r&&Math.abs(window.scrollY-y)>40)window.scrollTo(0,y);},350);}}
/* called at the end of every paint */
function routeAfter(keepScroll){var r=routeNow();if(r!==R87.last){var prev=R87.last;if(prev)scrollSave();
  try{if(location.hash!==r){if(R87.boot||!prev)history.replaceState(null,'',r);else history.pushState(null,'',r);}}catch(e){}
  R87.last=r;lsSet('tl.nav',r);if(!keepScroll||R87.boot)setTimeout(function(){scrollBack(r);},0);}
 R87.boot=false;}
window.addEventListener('popstate',function(){var o=routeRead(location.hash);if(o&&routeApply(o)){if(!o.mid)lsSet('tl.mid','');R87.last=location.hash;closeSheet();render();scrollBack(location.hash);}});
window.addEventListener('hashchange',function(){if(location.hash===R87.last)return;var o=routeRead(location.hash);if(o&&routeApply(o)){render();}tlOpenClipHash();});
/* boot: the address wins, then the last page this phone was on. r122: match morning stays on This week, where the team, lifts and the FA list are. Open match squad goes into the match. */
(function(){try{var mt=CODE&&mdToday(),hm=routeRead(location.hash);if(mt&&lsGet('tl.mdOpen')!==isoToday()&&!(hm&&hm.mid)){lsSet('tl.mdOpen',isoToday());view.tab='today';setMid(null);return;}}catch(e){}})();
(function(){var h=routeRead(location.hash),o=(view.mid&&M(view.mid))?null:(h||((view.tab==='today'&&!view.mid)?routeRead(lsGet('tl.nav')):null));if(o&&!(o.mid&&!S.matches[o.mid]))routeApply(o);})();

/* hold updates during a match or a session. update.js asks this before it refreshes. */
window.tlHold=function(){try{if(view.ppd)return 'sheet';var live=Object.keys(S.matches).some(function(k){var m=S.matches[k];return m&&!m.deleted&&(m.status==='live'||m.status==='ht');});if(live)return 'match';if(!view.mid&&(view.tab==='run'||view.tab==='sess'||view.tab==='board'))return 'session';if(document.querySelector('#sheet.on'))return 'sheet';}catch(e){}return '';};

/* error card instead of a white screen */
function errCard(e){return '<div class="card tl-err" role="alert"><h3 style="margin-top:0">This page hit a problem</h3><p class="small">Your data is safe on this phone. Try again, or go back to Today.</p><p class="small muted">'+esc(String(e&&e.message||e||'Unknown error').slice(0,160))+'</p><div class="row wrap2"><button class="btn pri grow" data-act="errRetry">Try again</button><button class="btn grow" data-act="tab" data-v="today">Today</button><button class="btn grow" data-act="errReload">Reload app</button></div></div>';}
window.addEventListener('error',function(ev){var r=$('#root');if(r&&!r.children.length&&lsGet(CKEY)){r.innerHTML=errCard(ev.error||ev.message);}});

/* top bar and More */
function topBar(){return '<header class="tl-top"><img src="'+BADGE+'" alt=""><h1>Touchline</h1><span class="sp"></span><button class="pill" id="st" data-act="sync"></button><button type="button" class="tl-ib" data-act="voiceOpen" aria-label="Voice helper" title="Ask for help">'+ico('mic')+'<span class="tl-cap">Ask</span></button><button class="tl-ib'+(grpOf(view.tab)==='comms'&&view.tab!=='more'&&!view.mid?' on':'')+'" data-act="tab" data-v="hub" aria-label="Comms">'+ico('chat')+'<span class="tl-cap">Comms</span></button><button class="tl-ib'+(view.tab==='more'&&!view.mid?' on':'')+'" data-act="tab" data-v="more" aria-label="More">'+ico('more')+'<span class="tl-cap">More</span></button></header>';}
var MORE_L=[['Comms and the club',[['hub','Comms: team page and messages','chat'],['refs','Referees','user'],['opp','Opposition','ball'],['lg','League','cal'],['ask','Ask','chat'],['shop','Club shop','bag']]],
 ['Team',[['squad','Squad','users'],['lab','Team builder','users'],['stats','Stats','cal'],['ct','Contacts','user'],['goals','Goals','clip'],['priv','Privacy','user']]],
 ['Coaches only',[['admin','Welfare','user'],['mday','FA squad list','clip'],['fa','Team sheet','clip'],['em','Emergency','user'],['conc','Head injury','user']]],
 ['Training',[['sb','Build','clip'],['plan','This week','cal'],['att','Attendance','users'],['rev','Reflect','clip'],['run','Tonight','clock'],['board','Board','ball'],['fit','Fitness','clock']]],
 ['Library',[['pos','Positions','book'],['roles','Roles grid','ball'],['sess','Sessions','book'],['rl','Library','book'],['res','Resources','book'],['anim','Animations','img'],['pod','Listen','book'],['cdev','Develop','book']]],
 ['Settings',[['#tl-acc','Site access','user'],['#tl-codes','Parent codes','users'],['#tl-set','Match settings','cal'],['guides','How to guides','img']]]];
function vMoreGrid(){return '<div class="tl-more">'+MORE_L.map(function(g){return '<h3 class="tl-mh">'+esc(g[0])+'</h3><div class="tl-grid">'+g[1].map(function(x){return x[0].charAt(0)==='#'?'<button class="tl-tile" data-act="moreJump" data-id="'+esc(x[0].slice(1))+'">'+ico(x[2])+'<span>'+esc(x[1])+'</span></button>':'<button class="tl-tile" data-act="tab" data-v="'+x[0]+'">'+ico(x[2])+'<span>'+esc(x[1])+'</span></button>';}).join('')+'</div>';}).join('')+'</div>';}

/* guides: videos only load when tapped, captions on */
var GUIDES=[['howto/01-tour','Tour of the coach tabs'],['howto/02-match-day','Match day'],['howto/03-training','Training, 3-5-2 shape'],['howto/04-comms','Sending comms'],['../guide_parents_new','What parents see'],['../guide_players','What players see']];
function vGuides(){return '<h2 style="margin:6px 0">How to guides</h2><p class="small muted">Short videos with captions. They only download when you tap one, so they will not eat your data.</p><div class="tl-grid tl-g2">'+GUIDES.map(function(g,i){return '<button class="tl-card" data-act="guideOpen" data-i="'+i+'"><img loading="lazy" src="'+g[0]+'.jpg?v=82" alt=""><span>'+esc(g[1])+'</span></button>';}).join('')+'</div>';}
function vShop(){var h=(window.TLShop?TLShop.html({root:'../'}):'<div class="card"><p class="muted">Shop could not load.</p></div>');try{if(navigator.serviceWorker&&navigator.serviceWorker.controller&&window.TLShop)navigator.serviceWorker.controller.postMessage({type:'prefetch',urls:TLShop.urls('../')});}catch(e){}return intro('Winter coats and kit for the touchline. Links open the shop in a new tab.')+h;}

/* roles grid: 3-5-2, clips from positions.json slots[].sec.clips */
var POSJ=null;function posJ(){if(POSJ)return POSJ;POSJ={slots:[]};fetch('positions.json').then(function(r){return r.json();}).then(function(d){POSJ=d||{slots:[]};if(view.tab==='roles')render(true);}).catch(function(){POSJ=null;});return POSJ;}

function slotJ(k){var s=(posJ().slots||[]);for(var i=0;i<s.length;i++)if(s[i].k===k)return s[i];return null;}
function clipsOf(k){var s=slotJ(k);return (s&&s.sec&&s.sec.clips)||[];}
function vRoles(){var F=FORMS['352'];return '<h2 style="margin:6px 0">Roles grid, 3-5-2</h2><p class="small muted">Tap a position for its role card and clips.</p><div class="pitch tl-roles"><svg viewBox="0 0 100 124" preserveAspectRatio="none"><rect x="2" y="2" width="96" height="120"/><line x1="2" y1="62" x2="98" y2="62"/><circle cx="50" cy="62" r="11"/><rect x="24" y="2" width="52" height="20"/><rect x="24" y="102" width="52" height="20"/></svg>'+F.s.map(function(s){var n=clipsOf(s.k).length;return '<button class="slot" style="left:'+s.x+'%;top:'+(s.y*0.97+1)+'%" data-act="roleOpen" data-k="'+s.k+'" data-p="'+s.pos+'"><span class="num">'+s.k+'</span><span class="nm">'+n+' clip'+(n===1?'':'s')+'</span></button>';}).join('')+'</div>';}

/* accessible sheet: focus moves in, Esc closes, focus goes back */
var SH={back:null};
var openSheet0=openSheet,closeSheet0=closeSheet;
openSheet=function(html){SH.back=document.activeElement;openSheet0('<div class="tl-grab" aria-hidden="true"></div><button class="tl-x" data-act="shClose" aria-label="Close">'+'\u00d7'+'</button>'+html);var s=$('#sheet');s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');setTimeout(function(){var f=$('#sheetin').querySelector('h2,h3,button,[tabindex]');if(f){if(!f.hasAttribute('tabindex')&&/^H/.test(f.tagName))f.setAttribute('tabindex','-1');try{f.focus({preventScroll:true});}catch(e){}}},30);};
closeSheet=function(){var v=$('#sheetin video');if(v){try{v.pause();}catch(e){}}closeSheet0();var b=SH.back;SH.back=null;if(b&&document.contains(b)){try{b.focus({preventScroll:true});}catch(e){}}};
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&$('#sheet').classList.contains('on'))closeSheet();});

Object.assign(ACT,{
 shClose:function(){closeSheet();},
 voiceOpen:function(){var b=document.getElementById('tl-voice-fab');if(b)b.click();},
 travelSend:function(d){travelSendDo(d.k||'custom');},
 commsDraftSend:function(d){commsDraftSend(d.id);},
 errRetry:function(){render();},
 errReload:function(){location.reload();},
 guideOpen:function(d){var g=GUIDES[+d.i];if(!g)return;openSheet('<h3>'+esc(g[1])+'</h3><video controls playsinline autoplay preload="auto" style="width:100%;max-height:70vh;border-radius:10px;background:#000" poster="'+g[0]+'.jpg?v=82"><source src="'+g[0]+'.mp4?v=82" type="video/mp4"><track kind="captions" srclang="en-GB" label="English" src="'+g[0]+'.vtt?v=82" default></video>');},
 roleOpen:function(d){var s=slotJ(d.k),cl=clipsOf(d.k);openSheet('<h3>'+esc((s&&s.name)||d.k)+' ('+esc(d.k)+')</h3><p class="small" style="white-space:pre-wrap">'+esc(role(d.p))+'</p><h3>Clips ('+cl.length+')</h3>'+(cl.length?'<div class="list">'+cl.slice(0,6).map(function(c){return '<a class="it" href="'+esc(c.u)+'" target="_blank" rel="noopener" data-ext="1" data-title="'+esc(c.t)+'"><div class="grow"><b>'+esc(c.t)+'</b>'+(c.w?'<div class="small muted">'+esc(c.w)+'</div>':'')+'</div></a>';}).join('')+'</div>':'<p class="small muted">No clips yet.</p>')+'<button class="btn block" style="margin-top:10px" data-act="tab" data-v="pos" data-m="lib">Open Positions</button>');},
 attAll:function(){var s=S.settings,at=s.att=s.att||{},dt=view.attDate||isoToday(),a=at[dt]=at[dt]||{};plist().forEach(function(p){a[p.id]=1;});touch('settings',s);sync();render(true);toast('Everyone ticked. Untick anyone missing.');},
 attClear:function(){var s=S.settings,at=s.att||{},dt=view.attDate||isoToday();if(!at[dt])return;if(!confirm('Clear every tick for this session?'))return;delete at[dt];touch('settings',s);sync();render(true);}
});

/* r104 conversational voice */
setTimeout(function(){
 try{
  if(!window.TLVoice||document.getElementById('tl-voice-root'))return;
  TLVoice.mount({
   context:function(){
    var posts=[];
    try{sessAll().forEach(function(x){if(x&&x.date)posts.push({date:x.date,time:x.time||'',title:x.title||'Training',place:x.place||'',type:'training'});});}catch(e){}
    try{(S.settings.posts||[]).forEach(function(p){posts.push({date:p.date,time:p.time||'',title:p.title||'',place:p.place||'',type:p.type||'training'});});}catch(e){}
    return {role:'coach',shirt:'',today:isoToday(),posts:posts,fixtures:Object.keys(S.matches||{}).map(function(k){var m=S.matches[k];return {date:m.date,ko:m.ko,opp:m.opp,ha:m.ha,venue:m.venue,pp:m.pp,done:m.status==='done',kind:m.kind,comp:m.comp};})};
   },
   onIntent:function(intent){
    if(!intent)return;
    if(intent.intent==='draft'){
     if(!intent.confirmed){commsDraftAdd(intent.text);view.tab='hub';render();return;}
     var hit=commsDrafts().filter(function(d){return d.status==='draft'&&d.text===intent.text;})[0]||commsDrafts().filter(function(d){return d.status==='draft';})[0];
     if(hit)commsDraftSend(hit.id);
     return;
    }
    if(intent.intent==='attendance'&&!intent.confirmed)return;
    if(intent.intent==='clip'&&intent.action==='share')return;
    var go=intent.page||intent.go;
    if(intent.intent==='coach_att'||intent.intent==='attendance')go='att';
    if(intent.intent==='fixtures'||intent.intent==='kickoff'||intent.intent==='where')go='match';
    if(intent.intent==='stretch'){location.href='../stretch/index.html?v=120&back='+encodeURIComponent('/coach/');return;}
    if(intent.intent==='shop')go='shop';
    if(intent.intent==='training')go=intent.span==='week'?'plan':'run';
    if(intent.intent==='clip')go='rl';
    if(intent.intent==='news')go='hub';
    if(go&&ROUTABLE[go]){view.tab=go;if(grpOf(go)==='train')view.tm=modeOf(go);render();}
   }
  });
 }catch(e){}
},800);
setInterval(travelPoll,20000);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')travelPoll();});

render();sync();loadPhotos(true);splashDone();
try{setTimeout(function(){if(!window.TLCD)return;var g=nextGame();if(g&&g.date===isoToday()){var mp=typeof matchPack==='function'?matchPack():{};TLCD.showMatchday(g,{role:'coach',who:who(),coach:true,anim:(mp&&mp.settings&&mp.settings.anim)||'12_352_in_transition',noPin:true,onGo:function(){try{ACT.openMatch({id:g.id});}catch(e){try{console.warn('letsgo',e);}catch(x){}try{TLCD.pinToday(g);}catch(e2){}}}});}},400);}catch(e){}
try{window.tlCall=call;window.TLWeekCtx=function(){return {S:S,view:view,plist:plist,esc:esc,kitText:kitText,niceDate:niceDate,shortName:shortName,pitchHTML:pitchHTML,slotsOf:slotsOf,saveM:saveM,sync:sync,toast:toast,who:who,render:render,ansRow:ansRow,loadAnswers:loadAnswers,loadHub:loadHub,ACT:ACT,effPos:effPos,isoToday:isoToday};};if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){window.__tlTest=function(fn){return fn(S,view,render);};}}catch(e){}

})();
