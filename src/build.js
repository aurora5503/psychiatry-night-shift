'use strict';
// 組出單一離線檔：node build.js
const fs=require('fs'),p=require('path'),cases=require('./cases.js'),db={...cases.drugs,hospital:cases.hospital.name,places:cases.hospital.places};
const rd=f=>fs.readFileSync(p.join(__dirname,f),'utf8'),J=x=>JSON.stringify(x).replace(/</g,'\\u003c');
const strip=s=>s.replace(/\n?if\(typeof module[^\n]*\n?/g,'\n');
const VER=require('crypto').createHash('sha1').update(J(cases)+rd('engine.js')).digest('hex').slice(0,12);
const html=`<!DOCTYPE html>
<html lang="zh-Hant-TW" data-ver="${VER}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; form-action 'none'; connect-src 'none'">
<title>精神科值班夜</title><style>
${rd('style.css')}</style></head><body>
<a class="skip" href="#app">跳到主要內容</a>
<header><div class="wrap"><button id="home" class="small quiet" data-a="home" hidden>首頁</button><strong id="hd">值班室</strong><span class="clock" id="clock">20:00</span></div><div id="ringbar"></div></header>
<main id="app"></main><dialog id="dlg"></dialog><div id="live" class="sr" role="status" aria-live="polite"></div>
<footer><div class="wrap">虛構病例，教學用，非醫院官方教材。走路時間和病情變化速度是遊戲設定。</div></footer>
<script type="application/json" id="case-data">${J(cases)}</script>
<script type="application/json" id="drug-data">${J(db)}</script>
<script>${strip(rd('engine.js'))}</script>
<script>${strip(rd('art.js'))}</script>
<script>${rd('app.js')}</script>
</body></html>
`;
fs.writeFileSync(p.join(__dirname,'../index.html'),html);
console.log('index.html',Buffer.byteLength(html));
