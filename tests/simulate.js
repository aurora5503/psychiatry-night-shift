'use strict';
// 策略模擬：node tests/simulate.js [夜數] [起始種子]
const N=require('../src/engine.js'),cases=require('../src/cases.js');
const n=+process.argv[2]||4000,s0=+process.argv[3]||0;
const best=(a,f)=>a.reduce((m,x,i)=>f(x)>f(a[m])?i:m,0);
const len=(a,sg,skip=()=>false)=>a.reduce((m,x,i)=>skip(i)?m:m<0||sg*x[0].length>sg*a[m][0].length?i:m,-1);
function work(S,id,m){if(m.len)return blind(S,id,m);const c=S.cases[id],r=S.rec[id];let g=0;while(S.focus===id&&!r.done&&S.t<N.END&&g++<60){
  if(r.phase==='finding'){N.finding(S,id,N.found(S,id)[m.rush?1:0]);continue;}if(r.phase==='look'&&m.nolook){N.next(S,id);continue;}
  if(r.phase==='step'){N.step(S,id,m.rush?[4]:c.step.o.map((x,i)=>x[1]?i:-1).filter(i=>i>=0));continue;}
  if(r.phase==='look'){const ks=c.look.map((o,i)=>[o[3],i]).filter(x=>!r.looks.includes(x[1]));
    if(m.rush){if(!r.looks.length){N.look(S,id,ks.find(x=>x[0]==='t')[1]);continue;}N.next(S,id);continue;}
    const k=ks.find(x=>x[0]==='k');if(k)N.look(S,id,k[1]);else N.next(S,id);}
  else if(r.phase==='talk'){const o=c.talk.rounds[r.talk].o;let i=best(o,x=>x[2]);if(m.restrain){const j=o.findIndex(x=>x[3]==='r');if(j>=0)i=j;}if(m.soothe){const j=o.findIndex((x)=>x[3]==='s');if(j>=0)i=j;}if(m.rush)i=o.findIndex(x=>x[2]<0);N.talk(S,id,i);}
  else if(r.phase==='judge'){const o=c.judge.o;let i=best(o,x=>x[2]);if(m.rush&&r.judge.length<2)i=o.findIndex((x,j)=>!x[2]&&!r.judge.includes(j));if(m.restrain&&!r.judge.length){const j=o.findIndex(x=>x[3]==='r');if(j>=0)i=j;}N.judge(S,id,i);}
  else if(r.phase==='plan'){const o=c.plan.o;let i=best(o,x=>x[2]);const w=t=>{const j=o.findIndex((x,k)=>x[3]===t&&x[2]<.8&&!r.plan.includes(k));if(j>=0)i=j;};if(m.restrain)w('r');if(m.soothe)w('s');if(m.rush&&r.plan.length<2){const j=o.findIndex((x,k)=>x[2]<.8&&!r.plan.includes(k));if(j>=0)i=j;}N.plan(S,id,i);}
  else if(r.phase==='pull'){const w=m.take?'take':m.rush?'off':'g',i=c.pull.o.findIndex(x=>x[2]===w);N.pull(S,id,i<0?c.pull.o.findIndex(x=>x[2]!=='g'):i);}
  else if(r.phase==='note')N.note(S,id,m.rush?[c.note.length-1]:c.note.map((x,i)=>x[1]?i:-1).filter(i=>i>=0));
  if(m.triage||m.first)for(const o of N.open(S))if(S.rec[o].opened===null){N.answer(S,o);phone(S,o,m);}
}}
// 不看內容，每題都挑字最多（或最少）的，檢查字數會不會洩漏答案
function blind(S,id,m){const c=S.cases[id],r=S.rec[id];let g=0;while(S.focus===id&&!r.done&&S.t<N.END&&g++<60){
  if(r.phase==='finding'){N.finding(S,id,len(c.keyOpt,m.len,i=>!N.found(S,id).includes(i)));continue;}if(r.phase==='look'){if(r.looks.length<3)N.look(S,id,len(c.look,m.len,i=>r.looks.includes(i)));else N.next(S,id);}
  else if(r.phase==='talk')N.talk(S,id,len(c.talk.rounds[r.talk].o,m.len));
  else if(r.phase==='judge')N.judge(S,id,len(c.judge.o,m.len,i=>r.judge.includes(i)));
  else if(r.phase==='plan')N.plan(S,id,len(c.plan.o,m.len,i=>r.plan.includes(i)));
  else if(r.phase==='step')N.step(S,id,c.step.o.map((x,i)=>i).sort((a,b)=>m.len*(c.step.o[b][0].length-c.step.o[a][0].length)).slice(0,3));
  else if(r.phase==='pull')N.pull(S,id,len(c.pull.o,m.len));
  else N.note(S,id,c.note.map((x,i)=>i).sort((a,b)=>m.len*(c.note[b][0].length-c.note[a][0].length)).slice(0,3));}}
// 分流：接起來後先請現場做；聽得出急就早一點去。用玩家在電話裡能知道的急迫度（win 的第一段）代表判讀結果。
function phone(S,id,m){const c=S.cases[id];N.ask(S,id,0);const busy=S.focus!==null||N.open(S).length>1;if(m.first&&busy){N.order(S,id,c.first.findIndex(x=>x[2]===1));N.later(S,id,c.win?(c.win[0]<20?30:60):120);}}
function play(seed,m){const S=N.create(cases,seed),r=N.rng(seed+99);let g=0;while(S.t<N.END&&g++<500){
  if(m.none){N.wait(S,N.END);break;}
  const o=N.open(S);if(!o.length){if(!N.wait(S))break;continue;}
  let id;if(m.triage){for(const x of o)if(S.rec[x].opened===null){N.answer(S,x);phone(S,x,m);}const q=N.open(S);if(!q.length)continue;id=q.slice().sort((a,b)=>left(S,a)-left(S,b))[0];}
  else{if(m.first)for(const x of o)if(S.rec[x].opened===null){N.answer(S,x);phone(S,x,m);}if(m.first&&!N.open(S).length)continue;const o2=N.open(S);id=m.first?(m.random?o2[Math.floor(r()*o2.length)]:o2[0]):m.random?o[Math.floor(r()*o.length)]:o[0];if(S.rec[id].opened===null)N.answer(S,id);}
  if(!N.go(S,id)){if(S.rec[id].done)continue;N.wait(S,S.t+1);continue;}
  work(S,id,m);if(S.focus===id&&!S.rec[id].done){N.leave(S);}
 }
 return {S,res:N.result(S)};}
const left=(S,id)=>{const c=S.cases[id],r=S.rec[id];return c.win?(c.win[r.stage]-r.age)/(r.first===1?N.hold(c):1):9999;};
const modes={分流並電話交代:{triage:1,first:1},只分流:{triage:1},隨機順序:{random:1},照來電順序:{},隨機但都電話交代:{random:1,first:1},依序但都電話交代:{first:1},不看床邊直接答對:{triage:1,first:1,nolook:1},沒看清楚就下結論:{triage:1,first:1,rush:1},一律先約束打針:{triage:1,first:1,restrain:1},一律只安撫:{triage:1,first:1,soothe:1},急診與會診全部自己攬:{triage:1,first:1,take:1},不看內容挑最長:{triage:1,first:1,len:1},不看內容挑最短:{triage:1,first:1,len:-1},整晚放著:{none:1}};
if(require.main===module){const out={};const seen=new Set();for(const k in modes){let a=0,b=0,lo=101,hi=-1,end=0,ag=0,an=0,er=0,en=0,cr=0;const all=[];for(let i=0;i<n;i++){const {S,res}=play(s0+i,modes[k]);a+=res.safe;b+=res.time;all.push(res.safe);
   for(const x of res.list){seen.add(x.id+x.c.ver);if(x.c.agit&&x.c.talk){ag+=x.credit;an++;}if(x.c.pull){er+=x.credit;en++;}if(x.st==='lost')cr++;}
   if(S.t!==N.END&&N.open(S).length)end++;}
  all.sort((x,y)=>x-y);out[k]={安全平均:+(a/n).toFixed(1),時間平均:+(b/n).toFixed(1),P5:all[Math.floor(n*.05)],P95:all[Math.floor(n*.95)],激躁床平均:+(100*ag/an).toFixed(1),會診床平均:+(100*er/en).toFixed(1),每晚急救數:+(cr/n).toFixed(2),卡住:end};}
 console.table(out);console.log('病例版本涵蓋',seen.size,'/ '+cases.length*2);}
module.exports={play,modes,cases,N};
