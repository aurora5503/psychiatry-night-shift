'use strict';
// 值班引擎。畫面按鈕和測試程式用同一套規則。分鐘、變化速度和分數都是遊戲設定。
const NightShift=(()=>{
// 17:00 到隔天 08:00
const START=1020,END=900,BED=360,DOZE=20;
// 電話裡交代對的事以後，病情變化的速度
// rush 2＝幾分鐘都會變的床，1＝今晚很急，0＝可以排後面
const hold=c=>[.01,.12,.35][c.rush],WEIGHT=[2,3,5],CREDIT=[1,.75,.45];
// 扣分：偶爾漏一項扣得少，漏越多扣越重
const MISS=[0,.06,.18,.42,.6],SLIP=[0,.08,.22,.4],nth=(a,n)=>a[Math.min(n,a.length-1)];
const pick=(x,v)=>x&&typeof x==='object'&&!Array.isArray(x)&&Array.isArray(x.v)&&Object.keys(x).length===1?x.v[v]:x;
const deep=(x,v)=>{x=pick(x,v);if(Array.isArray(x))return x.map(y=>deep(y,v));if(x&&typeof x==='object'){const o={};for(const k in x)o[k]=deep(x[k],v);return o;}return x;};
function rng(seed){let a=(seed>>>0)+0x6D2B79F5;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const shuffle=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const clock=t=>{const n=(START+Math.round(t))%1440;return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');};
// 地點由 data/hospital.json 帶入
const PLACE={er:'急診',ward:'病房'};
const COST={open:1,ask:1,order:1,later:1,talk:3,judge:1,plan:6,pull:2,take:26,note:4,senior:3,retry:5,step:4};
// 值班室在身心科病房裡面，走過去 1 分鐘；從別棟回來 7 分鐘
const travelMin=(from,c)=>c.zone==='ward'?(from&&from!==PLACE.ward?7:1):from===c.place?2:7;
// 抽籤的份量，沒列的是 2
const OFTEN={suicide:4,afterod:4,panic:4,stim:4,teen:4,escort:3,drunk:2,edaccept:2,postpartum:1,chestpain:1,agitate:1,dystonia:1,serotonin:.6,wardrisk:3,mania:3,leave:3,akathisia:2,cloz:1.5,lithium:1,nms:.7,delirium:4,withdraw:4,refusal:2,dementia:3,bzdoff:2,fallhead:1,catatonia:1};
// 上一班看過的床，這一班比較少抽到
let seenLast=[];const wt=i=>(OFTEN[i]||2)*(seenLast.includes(i)?.35:1);
const draw=(ids,r,k=ids.length)=>{const p=ids.slice(),o=[];while(p.length&&o.length<k){let x=r()*p.reduce((s,i)=>s+wt(i),0),j=0;while(j<p.length-1&&(x-=wt(p[j]))>=0)j++;o.push(p.splice(j,1)[0]);}return o;};
// 一晚八床：急診 3–4、身心科病房 3–4、內外科 1–2，至少一床急診激躁。
function roster(cases,r,short){
  const z=k=>cases.filter(c=>c.zone===k).map(c=>c.id);
  const mix=[[4,3,1],[3,4,1],[3,3,2],[4,3,1]][Math.floor(r()*4)];
  // 常見的抽中機會大，少見的急症小；同一晚急診最多兩床自傷
  const a=draw(['agitate','escort','drunk','stim'],r,1)[0],self=['suicide','afterod','teen'];
  if(short)mix.splice(0,3,2,1,1);
  let n=0;const er=[a,...draw(z('er').filter(i=>i!==a),r).filter(i=>!self.includes(i)||++n<=2)].slice(0,mix[0]);
  return [...er,...draw(z('ward'),r,mix[1]),...draw(z('cons'),r,mix[2])];
}
function create(cases,seed=0,short=false,avoid=[]){
  seenLast=avoid;const r=rng(seed*7919+13),ids=roster(cases,r,short),by=Object.fromEntries(cases.map(c=>[c.id,c]));
  const S={t:0,at:null,seed,short,cases:{},rec:{},log:[],events:[],focus:null,desk:{returns:0},sleep:0,mood:{},done:0};
  const vers=ids.map(()=>r()<.5?0:1);
  ids.forEach((id,i)=>{const c=deep(by[id],vers[i]);c.place=c.place||PLACE[c.zone];c.ver=vers[i];if(c.win){c.rush=c.win[0]<=16?2:c.win[0]<=20?1:0;if(c.win[0]<=18)c.win=c.win.map(x=>Math.round(x*1.3));}if(c.talk&&c.talk.when!==undefined&&c.talk.when!==vers[i])delete c.talk;S.cases[id]=c;});
  // 三波來電。每波裡最急的那通不會第一個響。
  const u=id=>S.cases[id].win?S.cases[id].win[0]:999;
  const ord=shuffle(ids,r).sort((a,b)=>u(a)-u(b)),waves=[[],[],[]];
  ord.forEach((id,i)=>waves[(short?[0,1,0,1]:[0,1,2,1,0,2,0,1])[i]].push(id));
  // 傍晚的事不放到凌晨，深夜的事不放在五點
  if(short){waves[2]=[];}
  const move=(k,to,ban)=>{waves[k].slice().forEach((id,i)=>{if(!S.cases[id][ban])return;for(const j of to){const n=waves[j].findIndex(x=>!S.cases[x][ban]);if(n>=0){[waves[k][i],waves[j][n]]=[waves[j][n],waves[k][i]];return;}}});};
  if(!short)move(2,[1,0],'early');move(0,short?[1]:[1,2],'late');
  // 傍晚一波，晚上一波，半夜兩通分開打（01:45 起，隔兩三個小時）。短班的第二波在睡前。
  const base=[0,(short?330:270)+Math.floor(r()*60),525+Math.floor(r()*60)];
  waves.forEach((w,k)=>{if(!w.length)return;w.sort((a,b)=>u(b)-u(a));if(w.length===3&&r()<.4)w.push(w.splice(1,1)[0]);let t=base[k];w.forEach((id,j)=>{t+=j?(k===2?130+Math.floor(r()*60):1+Math.floor(r()*4)):0;S.rec[id]=blank(t);});});
  const eligible=shuffle(ids.filter(i=>S.cases[i].keyOpt&&S.cases[i].keyOpt.length>=3&&!S.cases[i].phoneEnd),rng(seed+760));eligible.slice(0,2+(seed%2)).forEach(i=>S.rec[i].quiz=true);
  dispatch(S);return S;
}
const blank=at=>({at,rang:false,opened:null,asked:[],orders:[],first:null,eta:null,etaAsked:false,broke:false,missed:false,bed:null,arrive:null,stage:0,age:0,safe:false,phase:'call',looks:[],talk:0,talkScore:0,judge:[],plan:[],pull:null,note:null,senior:false,done:false,end:null,follow:null,log:[],used:[]});
const say=(S,id,k,txt,x)=>{const e={t:S.t,k,txt,...x};S.rec[id].log.push(e);return e;};
const ev=(S,id,type,txt)=>{S.events.push({t:S.t,id,type,txt});S.log.push([S.t,id,type,txt]);};
const open=S=>Object.keys(S.rec).filter(id=>S.rec[id].rang&&!S.rec[id].done).sort((a,b)=>S.rec[a].at-S.rec[b].at);
function dispatch(S){for(const id in S.rec){const r=S.rec[id],c=S.cases[id];
  if(!r.rang&&S.t>=r.at){r.rang=true;ev(S,id,'ring',c.who+'來電');}
  if(r.rang&&!r.done&&r.opened===null&&!r.missed&&S.t>=r.at+14){r.missed=true;ev(S,id,'again',c.who+(S.at===c.place?'又來找你':'又打來一次'));}
  if(!r.done&&c.win&&r.eta!==null&&r.arrive===null&&!r.etaAsked&&S.t>r.eta+4&&!r.log.some(e=>e.k==='change'&&e.t>S.t-15)){r.etaAsked=true;r.broke=true;S.mood[c.who]='late';const x=c.who+'：「你剛說 '+clock(r.eta)+(r.stage===2?' 會到，這邊很急，現在能過來嗎？」':' 會到，還在忙嗎？」');say(S,id,'phone',x);ev(S,id,'again',x);}
  if(r.follow&&!r.follow.done&&S.t>=r.follow.at){r.follow.done=true;say(S,id,r.follow.call?'phone':'see',r.follow.txt);ev(S,id,r.follow.call?'report':'quiet',r.follow.txt);}
}}
function rate(S,id){const r=S.rec[id];const w=r.watch?.5:1;if(r.first===null)return w;if(r.etaAsked)return .8*w;return r.first===1?Math.min(w,hold(S.cases[id])):w;}
function acute(c,r){if(r.stage!==2)return;
 const fast=(t,resp)=>{c.plan.o[0][0]=t;c.plan.o[0][1]=resp;};
 if(c.id==='dystonia'&&!c.ver){c.keyFind="他吸氣開始有喘鳴聲。";c.keyIndex=0;c.keyOpt=[[c.keyFind,0],...c.keyOpt.filter(x=>x[1]!==0).slice(0,2)];fast('請急診馬上顧氣道，同時打解痙攣的針','氣道團隊到了，跟急診一起顧氣道，針也打了，呼吸一直看著。');c.plan.o[1][0]='請氣道團隊馬上處理喘鳴，建議打 {diphen}';c.plan.o[1][1]='急診先顧氣道，同時打針解痙攣，呼吸一直看著。';}
 if(c.id==='delirium')fast('請外科馬上處理呼吸，查缺氧和昨晚的藥','外科在床邊顧呼吸、量血壓，也把昨晚到今天的藥再對一次。');
 if(c.id==='lithium'&&!c.ver)fast('馬上叫急救和腎臟科，顧呼吸、談緊急透析','急救團隊先穩住呼吸和血壓，腎臟科評估洗腎，鋰濃度、腎功能和電解質繼續追。');
 if(c.id==='catatonia')fast('先處理缺氧、顧呼吸，穩了再談試藥','內科先抽痰、給氧氣。呼吸穩了，你再打給主治談試藥。');
 if(c.id==='chestpain')fast('請急診先處理低血壓，心電圖和抽血同時追','急診開始急救，胸痛的經過和第一張心電圖都給心臟科了。');
 if(c.id==='drunk'&&!c.ver)fast('先請急診顧呼吸、固定脖子，穩了馬上照 CT','急診在床邊顧呼吸和血壓，CT 也聯絡好了。');
 }
function tick(S,min,attend){const to=Math.min(END,S.t+min);while(S.t<to){S.t++;
  for(const id in S.rec){const r=S.rec[id],c=S.cases[id];if(!c.win||!r.rang||r.done||r.safe||id===attend||r.at>=S.t)continue;
    r.age+=rate(S,id);if(r.age>=c.win[r.stage]){r.stage++;acute(c,r);if(r.left)r.leftAt=r.left;if(r.stage>=3){r.done=true;r.end=S.t;say(S,id,'change',c.term);ev(S,id,'lost',c.term);}else{say(S,id,'change',c.stages[r.stage-1]);ev(S,id,'worse',c.stages[r.stage-1]);}}
    // 接手前最後一通：一定會先打來
    if(!r.done&&r.stage===2&&!r.last&&(c.win[2]-r.age)/rate(S,id)<=9){r.last=true;const x=c.who+'：「不能再等了，你現在能過來嗎？再幾分鐘我們就先處理。」';say(S,id,'change',x);ev(S,id,'worse',x);}}
  dispatch(S);}}
// 做錯當下就說清楚會怎樣；下次怎麼做留到結算
// 寫「問過了」以前，床邊要真的問過：病例＋版本 → 紀錄第幾項要靠哪一個動作
const SAID={drunk1:[1,3,'最近心情、有沒有想傷害自己或別人'],teen0:[0,1,'有沒有想死'],afterod1:[0,0,'現在還想不想死'],leave0:[1,1,'有沒有想傷害自己或別人'],edaccept0:[1,2,'聽到什麼、今晚安不安全'],edaccept1:[1,2,'聽到什麼、今晚安不安全']};
// 為了幾分鐘就會變的床先離開，不扣分
// away 記這次離開：之後第一個去的是幾分鐘就會變的床，才免扣；回來就結清，最多免一階
const settle=r=>{const a=r.away;if(a&&a.free&&r.stage>a.stage)r.excused=1;r.away=null;};
const stageOf=r=>{const a=r.away,x=r.excused||(a&&a.free&&r.stage>a.stage)?1:0;return r.stage>=3?r.stage:Math.max(r.stageAt||0,r.stage-x);};
const fb=(c,k,i)=>{const [eff,nx]=String((c.fb&&c.fb[k]&&c.fb[k][i])||'').split('｜');return {eff,nx};};
const why=(c,k,i,on)=>on?{why:fb(c,k,i).eff}:{};
const R=(S,id)=>S.rec[id],C=(S,id)=>S.cases[id];
const live=(S,id)=>S.rec[id]&&S.rec[id].rang&&!S.rec[id].done&&S.t<END;
// 接電話
function answer(S,id){const r=R(S,id);if(!live(S,id)||r.opened!==null)return false;r.opened=S.t;const c=C(S,id),m=S.mood[c.who];
  if(m){say(S,id,'phone',m==='late'?c.who+'：「前面那床等了滿久的……這次有另一床。」':c.who+'：「前面那床謝謝你準時到。這次是另一床。」');S.mood[c.who]=null;}
  const ch=r.log.filter(e=>e.k==='change').pop();r.log=r.log.filter(e=>e.k!=='change');say(S,id,'phone',c.call);
  if(ch){say(S,id,'phone','「等你接電話這段時間，狀況又變了。」');r.log.push(ch);}r.phase='decide';tick(S,COST.open,S.at===c.place&&r.arrive!==null?id:S.focus);return true;}
function ask(S,id,i){const r=R(S,id),c=C(S,id);if(!live(S,id)||r.opened===null||r.arrive!==null||r.asked.includes(i)||r.stage)return false;r.asked.push(i);if(c.cover&&c.cover[i]!==undefined)r.known=[...(r.known||[]),c.cover[i]];say(S,id,'you',c.ask[i][0]);say(S,id,'phone',c.ask[i][1]);tick(S,COST.ask,S.focus);return true;}
// 口頭醫囑（病房）或口頭建議（會診）：說錯了對方會反問，可以再說一次
function order(S,id,i){const r=R(S,id),c=C(S,id);if(!live(S,id)||r.opened===null||r.arrive!==null||r.first===1||r.orders.includes(i))return false;const o=c.first[i];r.orders.push(i);r.first=o[2]===1?1:0;if(o[2]===1)r.ordT=S.t;say(S,id,'you',o[0]);say(S,id,'phone',o[1],why(c,'O',i,o[2]!==1));tick(S,COST.order,S.focus);return true;}
// 晚點去：說幾點到；病房也可以先不過去（eta=null），有變化再打
function later(S,id,eta){const r=R(S,id),c=C(S,id);if(!live(S,id)||r.opened===null||r.arrive!==null||(r.eta!==null&&!r.etaAsked&&S.t+travelMin(S.at,c)<=r.eta)||r.last||(eta===null&&c.zone!=='ward'))return false;
  if(eta===null){r.eta=null;r.etaAsked=false;say(S,id,'you','先這樣，有變化再打給我。');
    if(c.phoneEnd&&r.first===1){say(S,id,'phone',c.phoneEnd);tick(S,COST.later,S.focus);r.done=true;r.byPhone=true;r.end=S.t;r.phase='end';S.done++;if(c.later)r.follow={at:S.t+c.later[0],txt:c.later[1],done:false};return true;}
    r.noGo=true;say(S,id,'phone',c.phoneEnd?'「他又按鈴了，你還是來一趟好不好？」':'「好，我再看看，有變化打給你。」');}
  else{r.eta=S.t+eta;r.etaAsked=false;r.noGo=false;say(S,id,'you',(r.broke?'抱歉還在忙，':'')+'我 '+clock(r.eta)+' 前到，有變化馬上打給我。');say(S,id,'phone','「好，那我們等你。」');}
  tick(S,COST.later,S.focus);return true;}
function go(S,id){const r=R(S,id),c=C(S,id);if(!live(S,id)||r.opened===null||S.focus===id)return false;
  const m=travelMin(S.at,c);if(S.focus!==null){watch(S,S.focus);R(S,S.focus).left=S.t;}
  for(const k in S.rec){const a=S.rec[k].away;if(k!==id&&a&&a.free===undefined){a.free=c.rush===2&&!r.safe;if(a.free)S.rec[k].leftFor=id;}}S.focus=null;const st=S.t;tick(S,m);S.at=c.place;if(r.away)settle(r);if(r.done){return true;}
  r.log=r.log.filter(e=>!(e.t>=st&&e.k==='phone'&&e.txt.includes('「你剛說 ')));
  S.focus=id;if(r.left)r.returned=true;if(r.arrive===null){r.arrive=S.t;r.stageAt=r.stage;if(r.stage===2&&c.worse&&c.worse.a)say(S,id,'change',c.worse.a);r.phase=r.phase==='decide'?'look':r.phase;if(r.eta!==null&&!r.broke&&S.t<=r.eta+4)S.mood[c.who]='kept';}
  r.travel=S.t-st;return true;}
// 看到一半要走，先交代現場看著
function watch(S,id){const r=R(S,id),c2=C(S,id);r.left=S.t;r.away={stage:r.stage};if(r.safe||r.watch||!C(S,id).win)return;r.watch=true;r.last=false;if(r.stage===2)r.age=Math.min(r.age,c2.win[2]-12*rate(S,id));say(S,id,'you','我先去另一床，請幫我看著，有變化馬上打給我。',{w:1});say(S,id,'phone',C(S,id).who+'：「好，我看著。」',{w:1});}
function leave(S){if(S.focus===null)return false;const id=S.focus;watch(S,id);R(S,id).left=S.t;S.focus=null;if(!R(S,id).safe&&C(S,id).win)tick(S,1);return true;}
function desk(S){S.focus=null;if(S.at!==null){S.at=null;S.desk.returns++;tick(S,3);}return true;}
const here=(S,id)=>live(S,id)&&S.focus===id;
function look(S,id,i){const r=R(S,id),c=C(S,id),o=c.look[i];if(!here(S,id)||r.phase!=='look'||r.looks.includes(i))return false;r.looks.push(i);tick(S,o[1],id);
  const w=c.worse,alt=w&&r.stage?(r.stage===2&&w[2]&&w[2][i])||(w[1]&&w[1][i]):0;if(alt)(r.alt=r.alt||[]).push(i);const x=alt||o[2],body=typeof x==='string'?{txt:x}:x;say(S,id,'you',o[0]);say(S,id,o[3]==='t'?'warn':'see',body.t!==undefined?body.t:body.txt,{doc:body.doc,...why(c,'L',i,o[3]==='t')});return true;}
// 床邊重點只列看過的發現；沒看到最關鍵的、看過不到兩項、或人已經很急，就不出這題
function found(S,id){const r=R(S,id),c=C(S,id);return (c.keyOpt||[]).map((x,i)=>r.looks.includes(x[1])&&!(r.alt||[]).includes(x[1])?i:-1).filter(i=>i>=0);}
function assessPhase(S,id){const r=R(S,id),c=C(S,id);if(!r.quiz||r.quizDone||r.stage===2)return 'judge';const a=found(S,id);return a.length>=2&&a.some(i=>c.keyOpt[i][1]===c.keyIndex)?'finding':'judge';}
function finding(S,id,i){const r=R(S,id),c=C(S,id);if(!here(S,id)||r.phase!=='finding'||!found(S,id).includes(i))return false;const o=c.keyOpt[i];r.quizDone=true;r.found=o[1]===c.keyIndex;r.foundTxt=o[0];say(S,id,'see','你選的重點：'+o[0]);r.phase='judge';return true;}
function next(S,id){const r=R(S,id),c=C(S,id);if(!here(S,id)||r.phase!=='look')return false;r.phase=c.talk&&!r.talkDone&&!(r.stage===2&&c.worse&&c.worse.skip2)?'talk':assessPhase(S,id);return true;}
function talk(S,id,i){const r=R(S,id),c=C(S,id);if(!here(S,id)||r.phase!=='talk')return false;const o=c.talk.rounds[r.talk].o[i];if(o[3]==='r'&&o[2]<0)r.unneededRestraint=true;r.talkPicks=(r.talkPicks||[]).concat(i);tick(S,COST.talk,id);
  say(S,id,'pt',c.talk.rounds[r.talk].p);say(S,id,'you',o[0]);say(S,id,o[2]>0?'see':'warn',o[1],why(c,'T',r.talk+'.'+i,o[2]<=0));r.talkScore+=o[2]>0?1:0;r.talk++;
  if(r.talk>=c.talk.rounds.length){const good=r.talkScore===c.talk.rounds.length;r.talkOk=good;say(S,id,good?'see':'warn',good?c.talk.ok:c.talk.bad);if(!good)tick(S,COST.retry,id);r.phase=assessPhase(S,id);r.talkDone=true;}return true;}
// 判斷前想再看一眼
function back(S,id){const r=R(S,id),c=C(S,id);if(!here(S,id)||r.phase!=='judge'||r.looks.length>=c.look.length)return false;r.phase='look';return true;}
function judge(S,id,i){const r=R(S,id),c=C(S,id),o=c.judge.o[i];if(!here(S,id)||r.phase!=='judge'||r.judge.includes(i))return false;r.judge.push(i);tick(S,o[2]?COST.judge:COST.retry,id);say(S,id,'you',o[0]);say(S,id,o[2]?'see':'warn',o[1],why(c,'J',i,!o[2]));if(o[2]){r.phase='plan';}return true;}
function plan(S,id,i){const r=R(S,id),c=C(S,id),o=c.plan.o[i];if(!here(S,id)||r.phase!=='plan'||r.plan.includes(i))return false;if(o[3]==='r'&&o[2]<.6)r.unneededRestraint=true;r.plan.push(i);tick(S,o[2]>=.8?COST.plan:COST.retry,id);say(S,id,'you',o[0]);say(S,id,o[2]>=.8?'see':'warn',o[1],why(c,'P',i,o[2]<.8));
  if(o[2]>=.8){r.safe=true;r.phase=c.step?'step':c.pull?'pull':'note';}return true;}
// 約束時要提醒的事：漏掉的會變成後續來電
function step(S,id,ix){const r=R(S,id),c=C(S,id);if(!here(S,id)||r.phase!=='step')return false;r.step=ix.slice();tick(S,COST.step,id);say(S,id,'you',ix.length?ix.map(i=>c.step.o[i][0]).join('；'):'（沒有特別提醒）');
  ix.filter(i=>!c.step.o[i][1]).forEach(i=>say(S,id,'warn',['','','','急診醫師把他翻回來：「趴著會壓到呼吸。」','急診醫師：「不會綁到早上，兩小時內就要評估。」'][i],why(c,'S',i,true)));
  const ask=[ix.includes(0)?'':'多久看一次',ix.includes(1)?'':'什麼情況可以鬆'].filter(Boolean);
  say(S,id,ask.length?'warn':'see',ask.length?'急診醫師：「那'+ask.join('？')+'？……好，我們照規定至少每 2 小時評估，穩了就鬆開。」':'急診醫師：「好，剛打針看密一點，之後每 2 小時評估、寫紀錄，穩了就鬆開。這些我們會做，有問題再找你。」');r.phase=c.pull?'pull':'note';return true;}
function pull(S,id,i){const r=R(S,id),c=C(S,id),o=c.pull.o[i];if(!here(S,id)||r.phase!=='pull')return false;r.pull=o[2];say(S,id,'phone',c.pull.p);say(S,id,'you',o[0]);say(S,id,o[2]==='g'?'see':'warn',o[1],why(c,'U',o[2],o[2]!=='g'));tick(S,COST.pull,id);if(o[2]==='take'){const n=S.events.length;for(let k=COST.pull;k<COST.take&&S.events.length===n;k++)tick(S,1,id);}r.phase='note';return true;}
function note(S,id,ix){const r=R(S,id),c=C(S,id);if(!here(S,id)||r.phase!=='note')return false;r.note=ix.slice();tick(S,COST.note,id);
  say(S,id,'you',(c.zone==='ward'?'交班':'會診回覆')+'寫下：'+(ix.length?ix.map(i=>c.note[i][0]).join('；'):'（空白）'));r.done=true;r.end=S.t;r.phase='end';S.done++;S.focus=null;
  // 處理完以後：例行觀察由護理師和急診自己記錄，出事才打電話
  if(c.follow){const f=c.note.findIndex(n=>n[2]===c.follow.need);r.told=ix.includes(f);r.follow={at:S.t+c.follow.after,txt:r.told?c.follow.ok:c.follow.miss,call:!r.told&&!c.follow.miss.startsWith('急診紀錄'),done:false};if(!r.told)r.lapse=true;}
  else if(r.pull==='take'){r.follow={at:S.t+38,txt:c.home?'後來的情況：大家以為後面都是你在追，沒有人再聯絡。'+c.who+'發現以後，隔天補打了電話。':'後來的情況：大家以為你在追，有一段時間沒有人看。'+c.who+'發現以後，他們自己補看了。',done:false};r.lapse=true;}
  else if(c.later)r.follow={at:S.t+c.later[0],txt:c.later[1],done:false};
  return true;}
const canSenior=(S,id)=>!R(S,id).senior||R(S,id).stage>R(S,id).seniorStage;
function senior(S,id){const r=R(S,id);if(!live(S,id)||r.opened===null||!canSenior(S,id))return false;const again=r.senior;r.senior=true;r.seniorStage=r.stage;tick(S,COST.senior,S.focus);say(S,id,'you',again?'再打給主治，說狀況變了。':r.arrive===null?'打給主治，把電話裡聽到的講一遍。':'打給主治，把目前看到的講一遍。');say(S,id,'senior',again?'「好，那就照剛剛講的先做，旁邊不要離人。再變就請他們先處理，邊做邊打給我。」':C(S,id).senior);return true;}
// 等待：到下一件會發生的事
function nextAt(S){const f=[END];for(const id in S.rec){const r=S.rec[id],c=S.cases[id];if(!r.rang)f.push(r.at);if(r.rang&&!r.done&&r.eta!==null&&r.arrive===null&&!r.etaAsked)f.push(r.eta+5);if(r.follow&&r.follow.call&&!r.follow.done)f.push(r.follow.at);if(r.rang&&!r.done&&r.opened===null&&!r.missed)f.push(r.at+14);if(c.win&&r.rang&&!r.done&&!r.safe)f.push(S.t+Math.max(1,Math.ceil((c.win[r.stage]-r.age)/rate(S,id))));}return Math.min(...f.filter(x=>x>S.t),END);}
function wait(S,to){const n=Math.min(END,to===undefined?nextAt(S):to);if(n<=S.t)return false;const from=Math.max(S.t,BED),rest=to===undefined&&!open(S).length;S.focus=null;tick(S,n-S.t);if(rest)S.sleep+=Math.max(0,S.t-from-DOZE);return true;}
// 計分：病人安全（結果×看診品質）與時間運用（從來電到有人處理）
// 每一項：k 種類、did 你做了什麼、eff 對病人的影響、next 下次怎麼做
function quality(S,id){const r=R(S,id),c=C(S,id),w=c.zone==='ward';let q=1;const miss=[],q0=s=>String(s).replace(/[。]$/,''),qt=s=>/^「/.test(s)?s:'「'+q0(s)+'」';
  const add=(k,did,f,auto,rank)=>miss.push({k,did,eff:f.eff,next:f.nx||auto,rank:['J','P'].includes(k)?-1:rank});
  const best=c.plan.o.find(o=>o[2]===1)[0],diag=c.judge.o.find(o=>o[2])[0],say0=c.first.find(o=>o[2]===1)[0];
  (r.orders||[]).filter(i=>c.first[i][2]!==1).forEach(i=>{q-=.05;add('O','電話裡你先說：'+qt(c.first[i][0]),fb(c,'O',i),'電話裡先說：'+qt(say0),4);});
  if(r.byPhone){c.ask.forEach((a,i)=>{if(!r.asked.includes(i)){q-=.15;add('A','電話裡沒有問：'+qt(a[0]),{eff:'沒問到這句就決定不過去，可能漏掉要親自看的狀況。'},'掛電話以前先問：'+qt(a[0]),3);}});return {q:Math.max(0,q),miss};}
  const keys=c.look.map((o,i)=>o[3]==='k'?i:-1).filter(i=>i>=0),un=keys.filter(i=>!r.looks.includes(i)&&!(r.known||[]).includes(i));q-=nth(MISS,un.length);
  if(r.arrive!==null)un.forEach(i=>add('L','沒有做：'+c.look[i][0],fb(c,'L',i),'到床邊先做：'+c.look[i][0],3));
  r.looks.filter(i=>c.look[i][3]==='t').forEach(i=>{q-=.06;add('t','你做了：'+c.look[i][0].replace(/^先/,''),fb(c,'L',i),'先看病人，再決定。',3);});
  if(c.talk&&r.talkOk===false)q-=.12;
  if(c.talk)(r.talkPicks||[]).forEach((i,n)=>{const o=c.talk.rounds[n].o;if(o[i][2]<=0)add('T',(/^「/.test(o[i][0])?'你說：':'安撫時你選：')+o[i][0],fb(c,'T',n+'.'+i),(/^「/.test(o.find(x=>x[2]>0)[0])?'可以說：':'可以這樣做：')+o.find(x=>x[2]>0)[0].replace(/([^。」])$/,'$1。'),4);});
  const jw=r.judge.filter(i=>!c.judge.o[i][2]);q-=nth(SLIP,jw.length);jw.forEach(i=>add('J','一開始判斷：'+c.judge.o[i][0],fb(c,'J',i),'先想到：'+diag+'。',2));
  let pw=0;r.plan.forEach(i=>{const s=c.plan.o[i][2];if(s<.8){q-=(pw++?.25:.15)*(1-s);add('P',(w?'一開始處置：':'一開始建議：')+c.plan.o[i][0].replace(/^建議/,'').trim(),fb(c,'P',i),(w?'改成：':/^建議/.test(best)?'':'建議：')+best+'。',2);}else q-=(1-s)*.2;});
  if(c.step&&r.step)c.step.o.forEach((o,i)=>{const on=r.step.includes(i);if(o[1]&&!on){q-=.1;add('S','約束時沒有交代：'+o[0],fb(c,'S',i),'',i<2?1:3);}if(!o[1]&&on){q-=.15;add('S','約束時交代了：'+o[0],fb(c,'S',i),'',1);}});
  if(c.follow&&r.note&&r.told===false)q-=.08;
  if(r.pull&&r.pull!=='g'){q-=r.pull==='take'?.18:.15;add('U','你回：'+c.pull.o.find(o=>o[2]===r.pull)[0],fb(c,'U',r.pull),'可以回：'+c.pull.o.find(o=>o[2]==='g')[0],1);}
  if(r.note){const need=c.note.map((n,i)=>n[1]?i:-1).filter(i=>i>=0),nu=need.filter(i=>!r.note.includes(i)),bad=r.note.filter(i=>!c.note[i][1]),nm=w?'交班':'會診回覆';q-=.04*nu.length+.06*bad.length;
    const sd=SAID[c.id+c.ver];if(sd&&r.note.includes(sd[0])&&!r.looks.includes(sd[1])&&!r.stage){q-=.05;add('N',nm+'寫了：'+c.note[sd[0]][0]+'，可是你沒問過',{eff:'下一個人會照著相信，不會再問。'},'先問'+sd[2]+'，再把他的話寫下來。',1);}
    nu.forEach(i=>add('N',nm+'沒有寫：'+c.note[i][0],fb(c,'N',i),'把這一項寫進'+nm+'。',c.note[i][2]?1:5));bad.forEach(i=>add('N',nm+'寫了：'+c.note[i][0],fb(c,'N',i),'這一項不要寫，改寫誰在看、什麼時候再評估。',1));}
  const go0=(c.rush===2?'這種電話最急，先去。走不開就在電話裡先說：':'接到電話先說：')+qt(say0),chg=n=>n>=3?c.term:c.stages[Math.max(0,n-1)];
  if(r.arrive===null&&r.stage>=3)add('W','等了 '+(r.end-r.at)+' 分，你沒有到',{eff:chg(3)},r.first===1?'你電話裡交代過了，可是一直沒有人過去。走不開就打回去，請現場醫師先看，拿不準就打給主治。':(c.rush===2?'這種電話最急，要先去。':'')+'真的走不開就打回去問現況，請現場醫師先看，拿不準就打給主治。電話裡先說：'+qt(say0),-1);
  else if(r.arrive!==null&&r.stage){const lateBy=r.arrive-r.at;if(r.stageAt)add('W','等了 '+lateBy+' 分你才到',{eff:'等你的時候，狀況變了。'+chg(r.stageAt)},r.first===1?((r.orders||[]).length>1?'後來改對了，可是慢了。第一通就先說：'+qt(say0)+'，然後早一點過去。':'交代得對，可是這床等不了這麼久。交代完就早一點過去。'):go0+'，再說幾點到。',0);if(r.stage>stageOf(r)&&r.leftFor&&r.phase==='end'&&r.stage-(r.stageAt||0)===1)add('W',clock(r.leftAt||r.left)+' 你先去看也很急的「'+C(S,r.leftFor).title+'」',{eff:'你走了以後，這床又變差。'+chg(r.stage)},'更急的先去是對的，這裡不扣分。走以前當面講誰看著、你＿點回來。',6);else if(r.stage>r.stageAt&&r.left)add('W',clock(r.leftAt||r.left)+' 你看到一半離開'+(r.phase!=='end'?(r.returned?'，後來回去也沒看完':'，沒有再回去'):''),{eff:'你走了以後，狀況又變差。'+chg(r.stage)},'走以前當面講：「我＿點回來。'+(!w?'變差先找現場醫師，再打給我。':['cloz','lithium','nms'].includes(c.id)?'變差先請內科，再打給我。':c.id==='mania'?'他又往前衝，就叫大家一起來，馬上打給我。':'人不要離開她，變差馬上打給我。')+'」時間到就回來。',0);}
  else if(r.arrive!==null&&r.phase!=='end'&&r.stage<3)add('W','到早上還沒看完',{eff:'早班要從頭再問一次，今晚該做的還沒做。'},'先把建議講出來、寫下來，細節再補。',0);
  if(r.broke){q-=.03;if(!r.stageAt)add('B','說好的時間沒有到',{eff:'他們以為你快到了，就沒有先找別人。'},'走不開就早一點打回去，改時間或先交代要做什麼。',4);}
  if(r.unneededRestraint)q-=.6;if(r.quizDone&&!r.found){q-=.05;add('K','最關鍵的發現，你選了：'+r.foundTxt,{eff:c.keyFind},'',3);}
  return {q:Math.max(0,q),miss:miss.map((m,i)=>[m.rank,i,m]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x[2])};}
function result(S){let sw=0,ss=0,tw=0,ts=0;const list=Object.keys(S.rec).sort((a,b)=>S.rec[a].at-S.rec[b].at).map(id=>{const r=R(S,id),c=C(S,id),w=c.win?WEIGHT[c.rush]:1,{q,miss}=quality(S,id);
   const st=r.stage>=3?'lost':r.phase!=='end'?'open':r.stage===2?'severe':r.stage===1?'late':'good';
   let cr=st==='lost'||st==='open'?0:CREDIT[stageOf(r)]*q;if(st==='open'&&r.safe)cr=.35*q;if(st!=='lost'&&st!=='open'&&r.arrive!==null&&r.plan.some(i=>c.plan.o[i][2]===1)&&(r.judge.some(i=>!c.judge.o[i][2])||r.plan.some(i=>c.plan.o[i][2]<.8)))cr=Math.max(cr,.4*CREDIT[stageOf(r)]);sw+=w;ss+=w*cr;
   if(c.win){tw+=w;const d=(r.arrive===null?END:r.arrive)-r.at,k=c.win[1]*(r.first===1&&!r.broke?3:1.7);if(st!=='lost'&&(st!=='open'||r.safe))ts+=w*Math.max(0,1-d/k);}
   return {id,c,r,st,q,miss,credit:cr,w};});
  return {list,safe:Math.round(100*ss/sw),time:Math.round(100*ts/tw)};}
return {END,hold,create,answer,ask,order,later,go,leave,desk,look,next,finding,found,talk,judge,back,plan,step,pull,note,senior,canSenior,wait,nextAt,open,result,quality,clock,travelMin,rng,shuffle,deep,PLACE,COST};
})();
if(typeof module!=='undefined')module.exports=NightShift;
