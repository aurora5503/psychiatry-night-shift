'use strict';
// 讀進所有病例。_order.json 的順序會影響抽籤，新病例加在最後面，舊的班次代碼仍可能改變
const fs=require('fs'),p=require('path'),N=require('./engine.js');
const read=f=>JSON.parse(fs.readFileSync(p.join(__dirname,'..',f),'utf8')),hospital=read('data/hospital.json');
Object.assign(N.PLACE,hospital.places);
const cases=read('cases/_order.json').map(id=>{const c=read('cases/'+id+'.json');if(c.place){if(!hospital.places[c.place])throw Error(id+'：hospital.json 沒有地點 '+c.place);c.place=hospital.places[c.place];}return c;});
module.exports=Object.assign(cases,{hospital,drugs:read('data/drugs.json')});
