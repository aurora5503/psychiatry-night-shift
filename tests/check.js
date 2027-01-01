'use strict';
// node tests/check.js：檢查病例格式、計分上限和建置結果
const assert=require('node:assert/strict'),fs=require('fs'),p=require('path'),cp=require('child_process'),N=require('../src/engine.js'),cases=require('../src/cases.js');
const root=p.join(__dirname,'..'),one=(a,f,m)=>assert.equal(a.filter(f).length,1,m),db=cases.drugs,keys=new Set(db.formulary.map(f=>f.key));
assert.equal(new Set(cases.map(c=>c.id)).size,cases.length,'id 重複');
for(const c0 of cases)for(const v of [0,1]){const c=N.deep(c0,v),k=c.id+(v?' B':' A');
 assert.ok(['er','ward','cons'].includes(c.zone),k+' zone');assert.ok(c.title&&c.call&&c.tag,k+' 缺標題或來電');
 one(c.first,o=>o[2]===1,k+' first');one(c.judge.o,o=>o[2]===1,k+' judge');assert.ok(c.plan.o.some(o=>o[2]===1),k+' plan');
 one(c.keyOpt,o=>o[1]===c.keyIndex,k+' keyOpt');if(c.pull)assert.ok(c.pull.o.some(o=>o[2]==='g')&&c.pull.o.some(o=>o[2]!=='g'),k+' pull');
 if(c.talk)c.talk.rounds.forEach((r,i)=>assert.ok(r.o.some(o=>o[2]>0),k+' talk '+i));
 assert.ok(c.look.some(o=>o[3]==='k'),k+' look');assert.ok(c.note.some(o=>o[1]),k+' note');
 for(const m of c.meds)assert.ok(db.meds[m],k+' 藥卡 '+m);for(const r of c.refs)assert.ok(db.refs[r],k+' 出處 '+r);
 for(const m of JSON.stringify(c).matchAll(/\{(\w+)\}/g))assert.ok(keys.has(m[1]),k+' 藥名 '+m[0]);
}
for(const m in db.meds){db.meds[m].rx.forEach(r=>assert.ok(keys.has(r),m+' '+r));db.meds[m].src.forEach(r=>assert.ok(db.refs[r],m+' '+r));}
for(let s=0;s<3000;s++){assert.equal(Object.keys(N.create(cases,s,false).rec).length,8);assert.equal(Object.keys(N.create(cases,s,true).rec).length,4);}
const f=p.join(root,'index.html'),old=fs.readFileSync(f);cp.execFileSync(process.execPath,[p.join(root,'src/build.js')]);const now=fs.readFileSync(f);assert.ok(old.equals(now),'index.html 不是最新的，請重新執行 npm run build');
assert.ok(!/<script\s+src=|fetch\(|XMLHttpRequest|<audio/i.test(now.toString()),'不可連網');
const m=require('./simulate.js'),avg=(k,n=200)=>{let t=0;for(let i=0;i<n;i++)t+=m.play(777+i,m.modes[k]).res.safe;return t/n;};
const good=avg('分流並電話交代'),rush=avg('沒看清楚就下結論'),none=avg('整晚放著',20);assert.ok(good>=85&&rush<=50&&none<=10,'計分失衡 '+[good,rush,none]);
console.log('通過：',cases.length,'種狀況；分流並交代',good.toFixed(1),'沒看清楚',rush.toFixed(1),'放著',none);
