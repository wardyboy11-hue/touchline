/* r122 This week homes. Phone viewport. Fake names only. */
const {chromium,devices}=require('/tmp/pw/node_modules/playwright');
const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../..');
const PORT=+process.env.PORT||8842, BASE='http://127.0.0.1:'+PORT;
const SHOTS=process.env.SHOTS||'/opt/cursor/artifacts';
fs.mkdirSync(SHOTS,{recursive:true});
const MT={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/json','.jpg':'image/jpeg'};
const RUN=(fs.readFileSync(path.join(root,'update.js'),'utf8').match(/RUN='(\d+)'/)||[])[1];
const srv=http.createServer((q,r)=>{
 let u=decodeURIComponent(q.url.split('?')[0]);
 if(u==='/version.json'){r.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});r.end(JSON.stringify({v:RUN}));return;}
 let f=path.join(root,u); if(f.endsWith('/'))f+='index.html';
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('no');return;}r.writeHead(200,{'content-type':MT[path.extname(f)]||'application/octet-stream'});r.end(d);});
}).listen(PORT);
const H={'access-control-allow-origin':'*'};
let ok=0,bad=0;const fails=[];
const T=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(c)ok++;else{bad++;fails.push(n);}};
const w=ms=>new Promise(r=>setTimeout(r,ms));
const phone={...devices['Pixel 7']};
function fake(day){return `(()=>{const T=new Date('${day}').getTime(),D0=Date.now(),R=Date;class FD extends R{constructor(...a){if(a.length)super(...a);else super(T+(R.now()-D0));}static now(){return T+(R.now()-D0);}}window.Date=FD;})()`;}
const FX={id:'fx1',opp:'Westhoughton',date:'2026-12-05',ko:'10:30',ha:'A',comp:'League',venue:'Westhoughton Parish',addr:'Westhoughton, Bolton BL5 2AB',kit:'A',kitColours:'white shirts, black shorts',surface:'grass',bring:'shin pads and a full bottle',done:false,pp:0};
function fam(role,extra){
 return Object.assign({first:role==='parent'?'Jo':'Sam',role,num:'7',mine:{},rsn:{},lift:{},notes:[],at:Date.now(),photo:'',
  posts:[
   {id:'t1',type:'training',date:'2026-12-02',time:'20:00',title:'Training',place:"St Peter's, Orrell",status:'published'},
   {id:'mp1',type:'match',date:'2026-12-05',time:'10:30',title:'Match at Westhoughton',place:'Westhoughton Parish',status:'published',bring:'Away kit. Grass pitch, bring studs.'}
  ],
  feed:[{t:'Meet at 10:00',note:'Warm up starts straight away.'}],
  vote:{motm:{open:false,elig:role==='parent',cands:[],mine:[]},poty:{open:false}},
  x:{welcome:'',news:[{t:'Bring a drink for the game.'}],fixtures:[FX],events:[],lifts:[],media:[],contacts:[]}
 },extra||{});
}
function player(id,name,num,pos){return {id,name,num,active:true,pos};}
const PLAYERS={
 p1:player('p1','Alex Keeper','1',['GK']),
 p2:player('p2','Ben Right','2',['CB']),
 p3:player('p3','Cal Centre','3',['CB']),
 p4:player('p4','Dan Left','4',['CB']),
 p5:player('p5','Eli Wing','5',['RWB']),
 p6:player('p6','Finn Wing','6',['LWB']),
 p7:player('p7','Gus Six','7',['CDM']),
 p8:player('p8','Hal Eight','8',['CM']),
 p9:player('p9','Ian Eight','9',['CM']),
 p10:player('p10','Jed Striker','10',['ST']),
 p11:player('p11','Kai Striker','11',['ST']),
 p12:player('p12','Lee Sub','12',['CB']),
 p14:player('p14','Mo Sub','14',['CM']),
 p15:player('p15','Ned Sub','15',['ST'])
};
function match(over){
 return Object.assign({id:'m1',opp:'Westhoughton',date:'2026-12-05',ko:'10:30',ha:'A',venue:'Westhoughton Parish',addr:'Westhoughton, Bolton BL5 2AB',kit:'A',kitColours:'white shirts, black shorts',surface:'grass',bring:'shin pads and a full bottle',status:'plan',formation:'352',half:35,comp:'League',avail:{},lineup:{GK:'p1',RCB:'p2',CB:'p3',LCB:'p4',RWB:'p5',LWB:'p6',CDM:'p7',RCM:'p8',LCM:'p9',RST:'p10',LST:'p11'},period:1,clock:{acc:0,running:false,t0:0},stints:{},events:[],ratings:{},notes:'',postId:'mp1',pickDraft:{lineup:{GK:'p1',RCB:'p2',CB:'p3',LCB:'p4',RWB:'p5',LWB:'p6',CDM:'p7',RCM:'p8',LCM:'p9',RST:'p10',LST:'p11'},note:''}},over||{});
}
function coachState(m){
 return {ideas:{},revs:{},gd:{},players:PLAYERS,matches:{m1:m},settings:{id:'main',half:35,roles:{},posts:[
  {id:'t1',type:'training',date:'2026-12-02',time:'20:00',title:'Training',status:'published'},
  {id:'mp1',type:'match',date:'2026-12-05',time:'10:30',title:'Match at Westhoughton',status:'published',bring:'Grass pitch, bring studs.'}
 ],sched:{trainDay:2,trainStart:'20:00',trainEnd:'21:00',trainMins:60,matchDay:5,meetBefore:30}},dirty:{},lastSync:Date.now()};
}
const ANS={rows:[
 {postId:'t1',playerId:'p1',answer:'Y',reason:'',lift:'N'},
 {postId:'t1',playerId:'p7',answer:'N',reason:'Family party',lift:''},
 {postId:'t1',playerId:'p10',answer:'Y',reason:'',lift:'Y'},
 {postId:'mp1',playerId:'p7',answer:'Y',reason:'',note:'Can we park on the street?'}
]};
const LIFTS={rows:[{id:'l1',ref:'t1',refDate:'2026-12-02',type:'need',pid:'p10',who:'Jo',area:'Standish',status:'open'}]};
async function routes(p,role,data){
 await p.route(/^https?:\/\/(?!127\.0\.0\.1)/,r=>r.fulfill({status:200,contentType:'application/json',headers:H,body:'{"ok":true,"data":{}}'}));
 await p.route('**/macros/**',r=>{
  let a={};try{a=JSON.parse(r.request().postData()||'{}');}catch(e){}
  let d={rows:[],docs:[],serverTime:Date.now(),ok:true};
  if(a.action==='f.home')d=data;
  else if(a.action==='answers')d=ANS;
  else if(a.action==='lift.list')d=LIFTS;
  else if(a.action==='sync')d={docs:[],serverTime:Date.now()};
  else if(a.action==='f.weeknote')d={ok:true,id:'n1'};
  else if(a.action==='f.answer'||a.action==='f.lift')d={ok:true};
  r.fulfill({status:200,contentType:'application/json',headers:H,body:JSON.stringify({ok:true,data:d})});
 });
}
async function shot(p,name){
 const file=path.join(SHOTS,name+'.png');
 await p.screenshot({path:file,fullPage:true});
 console.log('SHOT',file);
}
async function famPage(b,role,day,data){
 const ctx=await b.newContext({...phone});
 const p=await ctx.newPage(); const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(fake(day));
 await routes(p,role,data||fam(role));
 await p.addInitScript(()=>{localStorage.setItem('fam.pushAsk','9999999999999');localStorage.setItem('fam.code','PARENT1');localStorage.setItem('fam.ok1','1');localStorage.setItem('fam.wel.PARENT1','1');localStorage.setItem('fam.tour','1');localStorage.setItem('fam.pushOff','1');});
 await p.goto(BASE+'/parents.html');
 await w(2200);
 await p.evaluate(()=>{['splash','tl-md'].forEach(i=>{const s=document.getElementById(i);if(s)s.remove();});try{r();}catch(e){}});
 await w(400);
 return {ctx,p,errs};
}
async function coachPage(b,day,m){
 const ctx=await b.newContext({...phone});
 const p=await ctx.newPage(); const errs=[];
 p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(fake(day));
 await p.addInitScript(s=>{localStorage.setItem('tl.code','COACH1');localStorage.setItem('tl.who','Tim');localStorage.setItem('tl.state.v1',JSON.stringify(s));},coachState(m));
 await routes(p,'coach',{});
 await p.goto(BASE+'/coach/');
 await w(2500);
 await p.evaluate(()=>{const s=document.getElementById('splash');if(s)s.remove();const m=document.getElementById('tl-md');if(m)m.remove();});
 await w(500);
 return {ctx,p,errs};
}
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
 // Parent, Wednesday evening: training still ahead, game on Saturday
 {const {ctx,p,errs}=await famPage(b,'parent','2026-12-02T17:30:00');
  const t=await p.innerText('#root');
  T('parent this week has training Yes and No',/Training/.test(t)&&await p.locator('#att-train button:has-text("Yes")').count()>0);
  T('parent game shows opponent, kick off, kit and grass',/Westhoughton/.test(t)&&/10:30/.test(t)&&/white shirts/.test(t)&&/grass/i.test(t)&&/studs/i.test(t));
  await p.locator('#att-train button:has-text("Yes")').first().click();
  await w(400);
  T('parent Yes shows Need a lift',/Need a lift/.test(await p.innerText('#wk-lift')));
  await p.locator('#wk-lift button:has-text("Yes")').click();
  await w(300);
  T('parent game has a question box',await p.locator('#wk-ask textarea').count()>0);
  await p.fill('#wkq_mp1','Where do we park?');
  await p.click('#wk-ask button');
  await w(500);
  T('parent question shows in alerts',/Where do we park/.test(await p.innerText('#wk-alerts')));
  T('parent alerts list the drink note',/Bring a drink/.test(await p.innerText('#wk-alerts')));
  T('parent no page errors',errs.length===0); if(errs.length)console.log(errs);
  await shot(p,'r122-parent-this-week');
  await ctx.close();}
 // Parent game day
 {const {ctx,p,errs}=await famPage(b,'parent','2026-12-05T08:30:00');
  const t=await p.locator('#wk-gameday').evaluate(el=>el.textContent||'');
  T('parent game day countdown',/to kick off/.test(t));
  T('parent game day leave reminder',/Leave by/.test(t));
  T('parent game day maps and message',/Google Maps/.test(t)&&/Apple Maps/.test(t)&&/Message the coaches/.test(t)&&/Read alerts aloud/.test(t));
  if(!(/Google Maps/.test(t)&&/Message the coaches/.test(t)))console.log('GAMEDAY TEXT',t.slice(0,800));
  T('parent game day kit and pitch',/white shirts/.test(t)&&/grass/i.test(t));
  T('parent game day no page errors',errs.length===0); if(errs.length)console.log(errs);
  await shot(p,'r122-parent-gameday');
  await ctx.close();}
 // Player normal
 {const {ctx,p,errs}=await famPage(b,'player','2026-12-02T17:30:00',fam('player'));
  const t=await p.innerText('#root');
  T('player this week has training and the game',/Training/.test(t)&&/Westhoughton/.test(t));
  T('player role and session links',/Your role|Your job|352/.test(t)&&/Session videos/.test(t));
  T('player sees kit and grass',/grass/i.test(t)&&/studs/i.test(t));
  T('player no page errors',errs.length===0); if(errs.length)console.log(errs);
  await shot(p,'r122-player-this-week');
  await ctx.close();}
 // Player game day
 {const {ctx,p,errs}=await famPage(b,'player','2026-12-05T08:40:00',fam('player'));
  const t=await p.locator('#root').evaluate(el=>el.textContent||'');
  T('player game day message and playlist',/Message the coaches/.test(t)&&/playlist|Spotify|Pre-match music/i.test(t));
  if(!(/Message the coaches/.test(t)&&/Spotify|Pre-match music/i.test(t)))console.log('PLAYER DAY',t.slice(0,500),'\n---\n',t.slice(-500));
  T('player game day role still there',/352|Your role|Your job/.test(t));
  T('player game day no page errors',errs.length===0); if(errs.length)console.log(errs);
  await shot(p,'r122-player-gameday');
  await ctx.close();}
 // Player after the game: award 90 minutes after kick off
 {const data=fam('player'); data.x.fixtures[0]=Object.assign({},FX,{motm:'Sam'});
  const {ctx,p,errs}=await famPage(b,'player','2026-12-05T12:15:00',data);
  const t=await p.innerText('#motm-home');
  T('player MoM award after 90 minutes',/Man of the match/.test(t)&&/Sam/.test(t));
  T('player MoM no page errors',errs.length===0); if(errs.length)console.log(errs);
  await p.locator('#motm-home').scrollIntoViewIfNeeded();
  await shot(p,'r122-player-motm');
  await ctx.close();}
 // Coach Wednesday
 {const {ctx,p,errs}=await coachPage(b,'2026-12-02T17:30:00',match());
  const t=await p.innerText('#root');
  T('coach this week ask buttons',/Ask who is coming to training/.test(t)&&/Ask who is playing/.test(t));
  T('coach game kit and grass on this week',/white shirts/.test(t)&&/grass/i.test(t));
  T('coach no page errors wed',errs.length===0); if(errs.length)console.log(errs);
  await shot(p,'r122-coach-this-week');
  await p.click('button:has-text("Open attendance")');
  await w(800);
  const at=await p.innerText('#root');
  T('attendance shows yes, no, reason and lift',/Family party/.test(at)&&/Needs a lift/.test(at)&&/Alex Keeper|1 Alex/.test(at));
  T('attendance no page errors',errs.length===0);
  await shot(p,'r122-coach-attendance');
  await ctx.close();}
 // Coach Friday team selector
 {const {ctx,p,errs}=await coachPage(b,'2026-12-04T18:00:00',match());
  const t=await p.locator('#wk-team').evaluate(el=>el.textContent||'');
  T('friday team selector and fair minutes',/team for/i.test(t)&&/keeper/i.test(t)&&/minutes/.test(t));
  T('comment box is on the team card',await p.locator('#wk-note').count()>0);
  await p.fill('#wk-note','Swap the right side if their winger is quick.');
  await w(200);
  T('coach friday no page errors',errs.length===0); if(errs.length)console.log(errs);
  await p.locator('#wk-team').scrollIntoViewIfNeeded();
  await shot(p,'r122-coach-team');
  await ctx.close();}
 // Coach match day
 {const {ctx,p,errs}=await coachPage(b,'2026-12-05T08:20:00',match({teamAgreed:1,pickShare:{status:'agreed',lineup:{GK:'p1',RCB:'p2',CB:'p3',LCB:'p4',RWB:'p5',LWB:'p6',CDM:'p7',RCM:'p8',LCM:'p9',RST:'p10',LST:'p11'},by:'Deano',note:'Happy with this.'}}));
  await w(600);
  const info=await p.evaluate(()=>({has:!!document.getElementById('wk-cmatch'),text:(document.getElementById('root')||document.body).innerText.slice(0,900)}));
  if(!info.has)console.log('MATCHDAY',info.text);
  const t=info.has?await p.locator('#wk-cmatch').evaluate(el=>el.textContent||''):'';
  T('match day lifts, pdf, squad, kit, grass',/Still need a lift/.test(t)&&/Jo/.test(t)&&/FA squad PDF/.test(t)&&/Open match squad/.test(t)&&/grass/i.test(t)&&/white shirts/.test(t));
  T('match day shows subs',/Lee Sub|12 /.test(t));
  T('coach match day no page errors',errs.length===0); if(errs.length)console.log(errs);
  await shot(p,'r122-coach-matchday');
  await ctx.close();}
 // Subs prompt, 16 minutes, offline-capable local state
 {const live=match({status:'live',teamAgreed:1,clock:{acc:16*60,running:false,t0:0},period:1});
  Object.keys(live.lineup).forEach(function(k){const id=live.lineup[k];live.stints[id]=[{in:0,out:null,slot:k}];});
  const {ctx,p,errs}=await coachPage(b,'2026-12-05T10:46:00',live);
  await p.evaluate(()=>{location.hash='#/m/m1';});
  await w(1200);
  const t=await p.innerText('#root');
  T('subs reminder is on screen',/SUB OPTIONS|Changes for/.test(t));
  T('Yes is on the fair option',await p.locator('#wk-sub-yes').count()>0);
  T('subs screen no page errors',errs.length===0); if(errs.length)console.log(errs);
  const card=p.locator('#wk-sub-yes');
  if(await card.count())await card.scrollIntoViewIfNeeded();
  await shot(p,'r122-coach-subs');
  await ctx.close();}
 console.log(ok+' passed, '+bad+' failed');
 if(fails.length)console.log('FAILS\n'+fails.join('\n'));
 await b.close(); srv.close(); process.exit(bad?1:0);
})().catch(e=>{console.error(e);process.exit(2);});
