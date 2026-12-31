'use strict';
// 值班夜的靜物插圖。全部是平塗向量，畫面裡只有物品，沒有人。
// art.desk / home / homeSmall / travel / bed / ecg，回傳 SVG 字串（bed 回傳 {svg, cap}）。
const art = (function () {
  let seq = 0;
  const uid = () => 'nsa' + (++seq).toString(36);
  const C = { ink: '#4a3b32', cream: '#fff0d2', paper: '#fbe9c6', line: '#c9a57c', wall: '#e8cfab', floor: '#ead5b5',
    wood: '#deb082', edge: '#9c6b50', terra: '#b5583c', terraD: '#8f4330', terraL: '#d58a63', teal: '#3f7a72', tealD: '#2f5f59',
    tealM: '#74a09a', tealL: '#b9e0cf', amber: '#f1c27a', sheet: '#f7ead0', water: '#9dbdb4', rose: '#d9a088', olive: '#a9a56f', steel: '#a99a86' };

  /* ---------- 基本筆畫 ---------- */
  const n = v => Math.round(v * 10) / 10;
  const P = (d, f, x = '') => `<path d="${d}" fill="${f}"${x && ' ' + x}/>`;
  const L = (d, c = C.line, w = 2, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x && ' ' + x}/>`;
  const R = (x, y, w, h, r, f, a = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" fill="${f}"${a && ' ' + a}/>`;
  const E = (x, y, a, b, f, z = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}"${z && ' ' + z}/>`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const T = (x, y, s, t, f = C.ink, a = 'middle', w = 700) => `<text x="${n(x)}" y="${n(y)}" font-size="${s}" fill="${f}" text-anchor="${a}" font-weight="${w}">${esc(t)}</text>`;
  const G = (x, y, s, o, r = 0) => `<g transform="translate(${n(x)} ${n(y)})${r ? ` rotate(${r})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${o}</g>`;
  // 平放在桌上的東西、轉了方向的椅子
  const Flat = (x, y, s, o, r = 0) => `<g transform="translate(${n(x)} ${n(y)}) scale(${s} ${n(s * 56) / 100}) rotate(${r})">${o}</g>`;
  const Turn = (x, y, s, o, k) => `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(k * .7)}) scale(${s})">${o}</g>`;
  const Sh = (x, y, a, b, o = .2) => E(x, y, a, b, '#6b3f28', `opacity="${o}"`);
  const svg = (w, h, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" font-family="inherit">${body}</svg>`;
  const grad = (id, a, b, v) => `<linearGradient id="${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const glow = (id, c, o) => `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  // 固定的亂數，讓紋理每次都一樣
  const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const grain = (x, y, w, h, c, k, seed = 7) => {
    const r = rnd(seed); let d = '';
    for (let i = 0; i < k; i++) { const a = x + r() * (w - 46), b = y + 8 + (h - 16) * (i + .5) / k, l = 16 + r() * 30; d += `M${n(a)} ${n(b)}q${n(l / 2)} ${n(r() * 5 - 3)} ${n(l)} -1`; }
    return L(d, c, 1.4, 'opacity=".5"');
  };

  /* ---------- 小物件（原點在物件中央，寬約 90~150） ---------- */
  const steam = () => L('M-14 -58q-7 -9 0 -18t0 -18M10 -58q-7 -9 0 -18t0 -18', '#fff7e4', 3.5, 'opacity=".9"');
  const puddle = (big) => big
    ? P('M-104 6C-112 -12 -70 -20 -30 -17C10 -30 78 -26 104 -10C124 4 88 20 48 18C14 32 -34 30 -56 22C-84 24 -100 18 -104 6Z', C.water, 'opacity=".85"') + L('M-86 4q20 -11 46 -11M34 9q24 3 44 -7', '#e6f1e4', 3) + E(122, 22, 9, 4, C.water) + E(-118, 24, 6, 3, C.water)
    : P('M-70 6C-76 -8 -36 -16 0 -12C36 -22 76 -12 70 0C62 12 22 10 0 16C-30 24 -64 18 -70 6Z', C.water, 'opacity=".85"') + L('M-54 4q16 -8 34 -8', '#e6f1e4', 3) + E(84, 14, 7, 3.4, C.water) + E(100, 20, 4, 2, C.water);
  const cup = ({ f = 0, c = C.tealM, d = C.teal, straw, hot } = {}) => Sh(10, 24, 50, 15)
    + P('M-42 -28C-40 4 -36 22 -26 28C-12 36 12 36 26 28C36 22 40 4 42 -28Z', c) + P('M-36 -14C-34 8 -30 22 -22 26C-26 12 -28 0 -28 -12Z', '#fff', 'opacity=".28"')
    + E(0, -30, 44, 16, '#f3efcf') + E(0, -29, 37, 12, d) + (f ? E(0, -31 + (1 - f) * 7, 36 - (1 - f) * 6, 10 - (1 - f) * 3, '#c4ddd0') + L('M-20 -31q12 -5 26 -4', '#eef7ea', 2.5) : '')
    + (straw ? L('M4 -28L22 -74L44 -80', C.terraL, 6) : '') + (hot ? steam() : '');
  const cupTipped = ({ c = C.tealM, d = C.teal } = {}) => Sh(6, 30, 58, 9) + P('M-34 -34C0 -32 28 -26 40 -20C50 -12 50 16 40 23C28 30 0 34 -34 36Z', c) + P('M-26 -28C4 -26 24 -21 36 -15L36 -9C20 -15 0 -19 -26 -20Z', '#fff', 'opacity=".28"')
    + E(-34, 1, 14, 36, '#f3efcf') + E(-34, 1, 9.5, 30, d);
  const cupLid = () => Sh(10, 38, 44, 11) + L('M34 -18q30 2 26 24q-4 18 -30 16', C.teal, 8) + P('M-36 -30L-30 32Q0 44 30 32L36 -30Z', C.tealM) + P('M-29 -22L-24 28L-14 32L-18 -22Z', '#fff', 'opacity=".28"')
    + P('M-40 -30Q-40 -46 -26 -48L26 -48Q40 -46 40 -30Q0 -20 -40 -30Z', C.terra) + R(4, -62, 20, 16, 5, C.terraL) + L('M-28 -38q26 6 54 0', '#e7ab87', 2.5);
  const paperCup = (hot) => Sh(8, 30, 34, 10) + P('M-28 -30L-20 30Q0 37 20 30L28 -30Z', '#fdf1d8') + P('M-26 -12L-22 14Q0 21 22 14L26 -12Q0 -4 -26 -12Z', C.terraL) + E(0, -30, 29, 10, '#fffaf0') + E(0, -29, 23, 7, '#c79f6a') + (hot ? steam() : '');
  const medCup = () => Sh(3, 13, 18, 5) + P('M-17 -12L-12 13Q0 17 12 13L17 -12Z', '#fffaf0') + L('M-9 -7l2 18M0 -6v20M9 -7l-2 18', '#e3cfa9', 1.6) + E(0, -12, 17.5, 6, '#fffdf6') + E(0, -11.4, 13.5, 4, '#dcc59c');
  const bento = (eaten) => Sh(8, 14, 92, 44) + P('M-84 -42L84 -42L92 40Q92 48 84 48L-84 48Q-92 48 -92 40Z', '#c98f5f') + R(-80, -36, 160, 74, 8, '#fbe3b8')
    + (eaten ? P('M-74 -30H-6V-4Q-22 -10 -34 2Q-52 -8 -74 6Z', '#fffaf0') : R(-74, -30, 68, 62, 6, '#fffaf0') + E(-40, 0, 7, 6, C.terra))
    + L(eaten ? 'M-64 -22l3 2M-46 -20l3 -2M-24 -20l2 2' : 'M-62 -18l3 2M-22 -20l3 -2M-60 20l3 -1M-20 20l2 2M-50 -8l2 2', '#8a6a4a', 2.4)
    + R(2, -30, 70, 28, 6, '#c67a45') + L('M12 -24l10 16M28 -24l10 16M44 -24l10 16', '#a35c33', 2.5)
    + P('M4 6Q14 -2 24 6Q32 0 38 10L36 30Q16 36 4 28Z', '#7f9a5c') + L('M12 12l8 10M26 10l2 14', '#5f7a45', 2) + (eaten ? '' : E(58, 18, 15, 13, '#fffaf0') + E(58, 18, 7.5, 7, '#eeb04e'));
  const sticks = () => R(-64, -7, 104, 14, 2, '#fffaf0') + R(-56, -7, 26, 14, 0, C.terraL) + L('M40 -3H66M40 3H66', '#b98352', 4);
  const bowl = (c, inner, top = '') => Sh(4, 14, 42, 13) + P('M-40 -8Q-36 24 -14 26H14Q36 24 40 -8Z', c) + E(0, -8, 40, 15, '#fff7e4') + E(0, -7, 34, 11, inner) + top;
  const tray = (eaten) => Sh(8, 16, 118, 56) + R(-114, -58, 228, 118, 16, '#b9805a') + R(-106, -51, 212, 102, 12, '#e4bd90')
    + G(-60, -8, .95, bowl('#e9c9a0', eaten ? '#f6e6c6' : '#fffaf0', eaten ? P('M-26 -8Q-8 -18 6 -6Q-6 2 -26 -8Z', '#fffaf0') : P('M-32 -8Q-24 -28 0 -28Q24 -28 32 -8Q0 4 -32 -8Z', '#fffaf0') + L('M-14 -18l4 2M4 -20l4 -2M10 -11l3 2', '#d9c49c', 2)))
    + G(28, -14, .8, bowl(C.tealM, '#d9a764', L('M-14 -8q8 -4 14 0', '#f3d9a4', 3) + E(12, -6, 5, 2.4, '#7f9a5c')))
    + R(66, -38, 32, 34, 6, '#fff7e4') + E(82, -21, 11, 11, '#7f9a5c') + L('M76 -24l10 6', '#5f7a45', 2) + G(24, 32, 1, spoon());
  const spoon = () => L('M-26 0H34', '#cbb99b', 6) + E(-34, 0, 14, 8.5, '#d8c8ab') + E(-34, 1, 9, 5, '#bda988');
  const porridge = (lid) => lid
    ? Sh(6, 24, 54, 13) + P('M-46 -14L-36 26Q0 36 36 26L46 -14Z', '#fdf1d8') + L('M-38 6Q0 16 38 6', C.terraL, 6) + E(0, -15, 50, 16, '#e7d3ad') + E(0, -18, 42, 12, '#f6e8ca') + E(0, -19, 9, 3.5, '#e0c698')
    : Sh(6, 24, 54, 13) + P('M-46 -14L-36 26Q0 36 36 26L46 -14Z', '#fdf1d8') + L('M-38 6Q0 16 38 6', C.terraL, 6) + E(0, -15, 48, 16, '#fffaf0') + E(0, -14, 41, 12, '#f7e7c2') + E(-14, -16, 5, 2.4, '#7f9a5c') + E(12, -11, 5, 2.4, '#7f9a5c') + E(6, -18, 4, 2, C.terraL);
  const cake = () => E(0, 5, 24, 15, '#a86a38') + E(0, 0, 24, 15, '#dc9f56') + E(0, -1, 18, 10.5, '#efc079') + L('M-9 -3q9 -5 18 0', '#c98a45', 2);

  // 有螢幕的東西
  const screenTxt = (v, y, s) => T(0, y, s, v, C.tealD);
  const meter = (v) => Sh(6, 6, 48, 66) + R(-11, 56, 22, 34, 3, '#fffaf0') + R(-6, 74, 12, 10, 2, C.terraL) + R(-46, -66, 92, 130, 26, C.teal) + R(-46, -66, 92, 124, 26, '#568e85') + R(-36, -52, 72, 62, 9, '#d6ecd6')
    + T(0, -36, 15, '血糖', C.teal) + (v ? screenTxt(v, 1, 34) : L('M-22 -14H-10M-5 -14H7M12 -14H24', C.teal, 4)) + E(0, 34, 13, 11, C.cream) + L('M-5 34H5', C.teal, 3);
  const thermo = (v) => Sh(6, 14, 92, 14) + R(-112, -9, 44, 16, 8, '#d9c6a4') + R(-116, -6, 20, 10, 5, C.steel) + R(-78, -24, 168, 46, 22, '#fff7e6') + R(54, -24, 36, 46, 20, C.terraL) + R(-62, -17, 104, 32, 7, '#d6ecd6') + screenTxt('', 0, 1) + T(-10, 9, 27, v, C.tealD) + E(72, -1, 7, 7, C.cream);
  const oxi = (value) => {const v=seen?value:"";return Sh(6, 16, 60, 34) + P('M-54 6Q-56 34 -34 36H40Q58 34 56 8Z', '#c0ad8d') + R(-58, -38, 116, 62, 20, '#fff4dc') + R(-48, -34, 82, 54, 8, v ? C.tealD : '#8d9c90') + T(-7, -17, 13, '血氧', v ? '#a9d3c4' : '#d5ddcf') + (v ? T(-7, 13, 29, v + '%', '#d8f3dd') : L('M-24 2H10', '#c9d3c4', 4)) + E(45, -7, 6, 6, C.terraL);};
  const phone = () => Sh(5, 5, 28, 46) + R(-25, -46, 50, 92, 9, C.ink) + R(-20, -39, 40, 78, 4, '#7fa79d') + R(-12, -20, 24, 16, 3, '#a9cdbf') + R(-7, 32, 14, 3, 1, '#55776f');

  // 紙類
  const slip = (t, v, k = 3) => P('M-52 -60H60V72H-44Z', '#6b3f28', 'opacity=".18"') + P('M-56 -66H52V62L42 66H-56Z', C.cream) + R(-56, -66, 108, 7, 0, C.tealM) + T(-2, -36, 18, t) + (v ? T(-2, 2, 30, v, C.terraD) : '') + L(Array.from({ length: k }, (_, i) => `M-44 ${(v ? 20 : -14) + i * 17}H${i % 2 ? 22 : 38}`).join(''), '#d3b388', 2.4);
  const clip = (t, done, k = 4) => P('M-58 -72H70V84H-52Z', '#6b3f28', 'opacity=".2"') + R(-64, -78, 128, 158, 8, '#a8714b') + R(-56, -66, 112, 138, 3, C.cream) + R(-26, -86, 52, 18, 7, '#8d8a70') + R(-18, -81, 36, 6, 3, '#c9c5a0') + T(0, -34, 20, t) + L('M-46 -24H46', C.tealM, 2.4)
    + Array.from({ length: k }, (_, i) => { const y = -4 + i * 20; return done ? L(`M-46 ${y}l5 6l10 -12`, C.teal, 3.6) + L(`M-22 ${y}q8 -6 14 0t14 0t14 0t14 0`, C.ink, 2.2, 'opacity=".7"') : R(-46, y - 7, 11, 11, 2, 'none', `stroke="${C.line}" stroke-width="2"`) + L(`M-26 ${y}H44`, '#dcc09a', 2); }).join('');
  const medBag = (c = C.teal) => Sh(6, 10, 46, 58) + P('M-46 -50H46L42 62H-42Z', '#fffaf0') + P('M-46 -50H46L45 -32H-45Z', '#ecd9b2') + T(0, -6, 24, '藥袋', c) + L('M-28 14H28M-28 28H28M-28 42H8', '#d3b388', 2.4) + L('M-45 -31H45', '#d3bb8f', 1.6);
  const ecgPath = (kind, x0, w, y, s) => {
    let d = `M${x0} ${y}`; const bw = 50 * s, k = Math.floor(w / bw);
    const p = (...a) => { for (let i = 0; i < a.length; i += 2) d += `l${n(a[i] * s)} ${n(a[i + 1] * s)}`; };
    const q = (...a) => { d += 'q' + a.map(v => n(v * s)).join(' '); };
    for (let i = 0; i < k; i++) {
      p(7, 0); q(3.5, -5, 7, 0); p(4, 0);
      if (kind === 'ste') { p(1.5, 3, 3, -26, 2.5, 14); q(6, -10, 12, -5); q(4, 4, 6, 14); p(7, 0); }
      else { p(1.5, 3, 3, -29, 3, 32, 1.5, -6); p(6, 0); q(5.5, -10, 11, 0); p(6, 0); }
    }
    return d + `H${x0 + w}`;
  };
  const gridP = (id, c1, c2) => `<pattern id="${id}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M4 0V20M8 0V20M12 0V20M16 0V20M0 4H20M0 8H20M0 12H20M0 16H20" stroke="${c1}" stroke-width=".6"/><path d="M0 0H20M0 0V20" stroke="${c2}" stroke-width="1.1" fill="none"/></pattern>`;
  const ecgPaper = (kind, w = 260) => {if(!seen)return ecgRoll(); const id = uid(); return `<defs>${gridP(id, '#f2cdb1', '#e3a98a')}</defs>` + P(`M${-w / 2 + 6} -34H${w / 2 + 6}V44H${-w / 2 + 6}Z`, '#6b3f28', 'opacity=".18"') + R(-w / 2, -40, w, 80, 2, '#fff3e0') + R(-w / 2, -40, w, 80, 2, `url(#${id})`) + L(ecgPath(kind, -w / 2 + 6, w - 14, 14, 1.25), C.ink, 2.4); };
  const ecgRoll = () => { const id = uid(); return `<defs>${gridP(id, '#f2cdb1', '#e3a98a')}</defs>` + Sh(8, 24, 74, 10) + P('M-20 -26H66Q72 0 66 26H-20Z', '#fff3e0') + P('M-20 -26H66Q72 0 66 26H-20Z', `url(#${id})`) + R(-66, -27, 58, 54, 14, '#ffeed6') + R(-66, -27, 58, 54, 14, `url(#${id})`) + E(-60, 0, 13, 27, '#f3cfae') + E(-60, 0, 7, 16, '#d99f7c') + E(-60, 0, 2.5, 6, '#fbe3cb'); };
  const envelope = (t) => P('M-66 -46H78V62H-66Z', '#6b3f28', 'opacity=".18"') + R(-72, -54, 144, 108, 5, '#d9a764') + R(-72, -54, 144, 20, 5, '#c79050') + E(0, -44, 5, 5, C.cream) + R(-44, -16, 88, 40, 3, C.cream) + T(0, 11, 22, t);
  const card = (t) => P('M-42 -22H46V34H-42Z', '#6b3f28', 'opacity=".18"') + R(-46, -28, 88, 56, 5, C.cream) + R(-46, -28, 88, 9, 4, C.terraL) + (t ? T(-2, 3, 17, t) : L('M-34 -6H26', C.line, 2.4)) + L('M-34 14H20', C.line, 2.4);
  const book = (c = C.terra) => Sh(8, 10, 52, 62) + R(-46, -60, 96, 122, 4, C.cream) + R(-50, -64, 96, 122, 5, c) + R(-50, -64, 12, 122, 4, '#000', 'opacity=".14"') + R(-26, -40, 58, 30, 3, C.cream) + L('M-16 -30H22M-16 -21H10', c, 3) + L('M-24 40H30', '#fff0d2', 2, 'opacity=".6"');
  const bookOpen = (mark) => Sh(6, 14, 92, 42) + P('M-90 -40Q-46 -56 0 -40Q46 -56 90 -40V44Q46 30 0 46Q-46 30 -90 44Z', C.terra) + P('M-84 -44Q-42 -58 0 -42V40Q-42 24 -84 38Z', C.cream) + P('M84 -44Q42 -58 0 -42V40Q42 24 84 38Z', '#fff7e4')
    + L('M-70 -32Q-40 -40 -14 -32M-70 -18Q-40 -26 -14 -18M-70 -4Q-40 -12 -14 -4M-70 10Q-46 2 -30 5M70 -32Q40 -40 14 -32M70 -18Q40 -26 14 -18M70 -4Q40 -12 14 -4', '#d3b388', 2.4) + L('M0 -42V40', C.line, 2) + (mark ? G(48, -40, .62, card('回診單'), 8) : '');
  const bookDown = () => Sh(6, 26, 84, 14) + P('M-80 20L-8 -34L0 -30L8 -34L80 20L70 28L0 -18L-70 28Z', C.cream) + P('M-84 14L-6 -44H6L84 14L76 22L0 -30L-76 22Z', C.terra) + L('M0 -42V-28', C.terraD, 3);
  const handbook = (open) => open
    ? G(0, 0, 1, Sh(6, 14, 82, 40) + R(-82, -44, 164, 90, 5, '#e2a08e') + R(-76, -46, 75, 86, 3, C.cream) + R(1, -46, 75, 86, 3, '#fff7e4') + L('M-64 -30H-16M-64 -16H-24M-64 -2H-16M14 14H62M14 26H50', '#d3b388', 2.4) + R(18, -34, 40, 34, 3, '#f3c9b4') + E(38, -17, 9, 9, C.cream))
    : Sh(6, 8, 50, 62) + R(-46, -58, 98, 122, 4, C.cream) + R(-50, -62, 98, 122, 5, '#e2a08e') + R(-50, -62, 11, 122, 4, '#c98370') + T(4, -28, 21, '媽媽') + T(4, -3, 21, '手冊') + P('M4 44C-18 28 -14 12 -4 14C1 14 4 19 4 22C4 19 7 14 12 14C22 12 26 28 4 44Z', C.cream);
  const album = () => Sh(6, 16, 104, 46) + R(-104, -54, 208, 112, 7, C.terraD) + R(-97, -56, 96, 106, 3, C.cream) + R(1, -56, 96, 106, 3, '#fff7e4')
    + [[-88, -46, '#c5d8c3'], [-44, -46, '#f0cd98'], [-88, 0, '#e7b59a'], [12, -44, '#cfdcc4'], [54, -4, '#f0cd98']].map((p, i) => R(p[0], p[1], 38, 38, 2, '#fffdf6') + R(p[0] + 4, p[1] + 4, 30, 28, 1, p[2]) + (i % 2 ? E(p[0] + 19, p[1] + 14, 6, 6, '#e98f5a') : L(`M${p[0] + 6} ${p[1] + 28}l9 -12l7 7l5 -5l6 10`, C.teal, 2.6))).join('') + L('M12 14H42M12 26H36M-40 10H-12', '#d3b388', 2.4);
  const news = () => Sh(4, 10, 78, 44) + P('M-74 -46L70 -52L78 44L-68 50Z', '#e6d4b0') + P('M-76 -50L68 -56L74 38L-70 44Z', '#fbf0d6') + T(-4, -26, 22, '早報') + L('M-64 -18L64 -22', C.ink, 2) + P('M-62 -10L-12 -12L-10 24L-60 26Z', '#cdbb95') + L('M0 -10L62 -12M0 2L62 0M0 14L62 12M0 26L48 25', '#b79f78', 2.4);
  const tissues = (k = 4) => [[-34, 8], [6, -8], [36, 12], [-6, 26], [64, -6]].slice(0, k).map(([x, y], i) => G(x, y, 1, Sh(3, 9, 17, 6) + P('M-16 4Q-20 -8 -8 -12Q0 -20 8 -12Q20 -10 16 2Q18 12 4 11Q-10 15 -16 4Z', '#fffaf0') + L('M-7 -5q6 4 4 10M5 -8q-2 6 5 9', '#dcc7a0', 2), i * 40)).join('');
  const tissueBox = () => Sh(6, 22, 60, 14) + P('M-54 -14L54 -14L48 28H-48Z', C.tealM) + P('M-46 -30H46L54 -14H-54Z', '#8fb5ad') + E(0, -22, 26, 5, C.tealD) + P('M-20 -22Q-16 -46 -2 -40Q10 -58 20 -22Q0 -16 -20 -22Z', '#fffaf0') + L('M-36 8H36', '#b9d4cb', 3);

  // 布料
  const pillow = (damp) => Sh(6, 10, 104, 40, .16) + P('M-98 -34Q-104 -44 -90 -42Q0 -52 90 -42Q104 -44 98 -34Q90 0 98 34Q104 44 90 42Q0 50 -90 42Q-104 44 -98 34Q-90 0 -98 -34Z', '#fffaf0') + L('M-86 -30q12 6 14 16M86 30q-12 -6 -14 -16M-84 32q8 -8 16 -9M84 -32q-8 8 -16 9M-30 -16Q0 -24 34 -14M-20 -2Q2 -8 24 0', '#e6d2ac', 2.6)
    + (damp ? P(damp > 1 ? 'M-62 2Q-58 -30 -10 -26Q40 -34 58 -6Q62 24 14 24Q-46 34 -62 2Z' : 'M-34 4Q-32 -20 4 -18Q38 -20 38 2Q34 22 4 20Q-32 24 -34 4Z', '#cbd8d2', 'opacity=".8"') : '');
  const blanket = (w, h, c = C.tealM, fold = '#fbeed3') => R(-w / 2, 0, w, h, 8, c) + R(-w / 2, 0, w, 26, 8, fold) + L(`M${-w / 2 + 6} 32H${w / 2 - 6}`, '#000', 2, 'opacity=".12"') + L([1, 2, 3].map(i => `M${n(-w / 2 + w * i / 4)} 40V${h}`).join('') + `M${-w / 2 + 8} ${n(26 + (h - 26) / 2)}H${w / 2 - 8}`, '#fff3d8', 1.8, 'opacity=".4" stroke-dasharray="6 7"');
  // 踢開的薄被：攤平、偏一邊，看得出底下是平的
  const crumple = (c = C.tealM) => { const d = 'M-122 -14Q-84 -30 -40 -22Q4 -36 50 -30Q88 -44 120 -34Q112 -4 124 22Q120 48 130 72Q92 84 48 76Q6 92 -40 80Q-78 92 -112 78Q-104 48 -116 24Q-110 4 -122 -14Z'; return P(d, '#6b3f28', 'opacity=".16" transform="translate(6 8)"') + P(d, c)
    + L('M-98 62Q-40 66 8 72Q60 60 112 60M-104 -2Q-96 28 -90 58', '#fff3d8', 1.8, 'opacity=".55" stroke-dasharray="6 7"') + L('M-34 -14Q-4 14 -22 48M26 -18Q22 12 52 40M-66 22Q-40 26 -30 40', '#000', 2.6, 'opacity=".15"') + P('M120 -34Q88 -44 50 -30Q66 -2 96 14Q112 20 124 22Q112 -4 120 -34Z', '#fbeed3') + L('M50 -30Q66 -2 96 14Q112 20 124 22', '#d9bd90', 2); };
  const folded = (c = C.tealM) => Sh(6, 26, 80, 14) + R(-76, 2, 152, 26, 10, c) + R(-76, -18, 152, 24, 10, '#fbeed3') + R(-76, -36, 152, 24, 10, c) + L('M-62 -24H62M-62 16H62', '#fff3d8', 2, 'opacity=".5" stroke-dasharray="6 7"');
  const towel = (mode, c = '#f4f1e6') => mode === 'crumple'
    ? Sh(5, 26, 60, 12) + P('M-56 -20Q-30 -30 -4 -22Q24 -32 52 -22Q48 -2 58 18Q36 32 10 25Q-18 34 -50 24Q-46 2 -56 -20Z', c) + L('M34 -24Q30 -2 40 24M42 -23Q38 -2 48 22', C.teal, 3) + L('M-30 -20Q-18 0 -28 22M4 -20Q-2 -2 8 14', '#b98a63', 2.2, 'opacity=".6"') + P('M-40 -2Q-30 -16 -10 -9Q14 -12 16 4Q10 18 -12 15Q-36 18 -40 -2Z', '#b3c4b4', 'opacity=".75"')
    : Sh(5, 24, 58, 10) + R(-54, 0, 108, 24, 8, c) + R(-54, -20, 108, 24, 8, '#fffdf4') + L('M34 -18V2M42 -18V2M34 4V22M42 4V22', C.teal, 3);
  const patch = (mode) => { // 拼布
    const cs = [C.terraL, C.tealM, C.amber, '#e9c9a0', C.olive, C.rose, C.tealL, C.terra, '#f3dcb0']; let s = '';
    for (let i = 0; i < 12; i++) { const x = -72 + (i % 4) * 36, y = -54 + Math.floor(i / 4) * 36, c = cs[(i * 4 + (i > 5 ? 2 : 0)) % 9]; s += R(x, y, 36, 36, 0, c) + (i % 2 ? E(x + 18, y + 18, 7, 7, '#fff0d2', 'opacity=".75"') : L(`M${x + 8} ${y + 8}l20 20M${x + 28} ${y + 8}l-20 20`, '#fff0d2', 2, 'opacity=".7"')); }
    s += R(-72, -54, 144, 108, 3, 'none', `stroke="${C.cream}" stroke-width="5"`);
    if (!mode) return Sh(6, 8, 78, 58) + s;
    const id = uid(); return `<defs><clipPath id="${id}"><path d="M-74 -14Q-66 -52 -30 -42Q0 -62 30 -40Q70 -46 70 -8Q80 34 40 38Q10 56 -22 40Q-72 44 -74 -14Z"/></clipPath></defs>` + Sh(4, 24, 74, 26) + `<g clip-path="url(#${id})">${s.replace(/stroke-width="5"/, 'stroke-width="0"')}${L('M-34 -46Q-18 -4 -46 34M8 -52Q-6 0 14 46M44 -42Q28 -8 56 26', '#5b3524', 5, 'opacity=".28"')}</g>`;
  };
  const bib = () => Sh(4, 14, 42, 44) + P('M-20 -44Q-46 -40 -44 0Q-42 44 0 46Q42 44 44 0Q46 -40 20 -44Q22 -14 0 -14Q-22 -14 -20 -44Z', '#fffaf0') + L('M-34 -6Q-34 36 0 38Q34 36 34 -6', C.tealM, 3) + E(0, 14, 11, 10, C.amber) + E(-9, 5, 4.5, 4.5, C.amber) + E(9, 5, 4.5, 4.5, C.amber) + E(0, -44, 5, 5, C.tealM, 'transform="translate(20 0)"') + E(-20, -44, 5, 5, C.tealM);
  const icePack = () => Sh(5, 22, 52, 12) + P('M-50 -18Q-50 -28 -38 -26Q0 -34 38 -26Q50 -28 50 -18Q46 0 50 18Q50 28 38 26Q0 32 -38 26Q-50 28 -50 18Q-46 0 -50 -18Z', '#a9cdc8') + L('M-34 -14q14 -6 26 -4M-30 12q10 4 22 3', '#e6f4ec', 3) + T(0, 8, 21, '冰敷', C.tealD);

  // 穿的、帶的
  const shoe = (c) => P('M-17 -44Q0 -54 17 -44Q24 -14 17 14Q18 40 0 44Q-18 40 -17 14Q-24 -14 -17 -44Z', '#cfd3b8') + P('M-20 -32Q0 -56 20 -32Q24 -14 19 2Q0 -10 -19 2Q-24 -14 -20 -32Z', c) + L('M-15 -24Q0 -38 15 -24', '#fff0d2', 2.4, 'opacity=".6"');
  const slippers = (mode, c = C.terra) => mode === 'neat' ? Sh(4, 30, 50, 20) + G(-24, 0, 1, shoe(c), -3) + G(24, 0, 1, shoe(c), 3)
    : mode === 'far' ? Sh(-60, 14, 28, 34) + Sh(76, 8, 44, 18) + G(-64, 0, 1, shoe(c), -34) + G(70, -4, 1, shoe(c), 78)
      : Sh(4, 18, 60, 30) + G(-30, 6, 1, shoe(c), -28) + G(32, -8, 1, shoe(c), 48);
  const glasses = () => Sh(4, 18, 56, 8) + L('M-50 -8L-34 -34M50 -8L66 -34', C.ink, 4.5) + R(-52, -14, 44, 32, 14, '#e4eedd', `stroke="${C.ink}" stroke-width="4.5" fill-opacity=".85"`) + R(8, -14, 44, 32, 14, '#e4eedd', `stroke="${C.ink}" stroke-width="4.5" fill-opacity=".85"`) + L('M-8 -2Q0 -9 8 -2', C.ink, 4.5) + L('M-42 -2l10 -7M18 -2l10 -7', '#fff', 3);
  const tote = (c = '#e9cfa0') => Sh(6, 52, 62, 11) + L('M-26 -34Q-24 -66 0 -66Q24 -66 26 -34', '#a8714b', 8) + P('M-52 -36H52L60 42Q60 52 50 52H-50Q-60 52 -60 42Z', c) + P('M-52 -36H52L53 -22H-53Z', '#000', 'opacity=".09"') + R(-24, -2, 48, 32, 4, C.tealM) + L('M-14 8H14M-14 18H6', C.cream, 3);
  // 沒有提帶的背包、紙袋（自傷相關的床用）
  const pack = (c = '#9db7b0') => Sh(6, 52, 56, 11) + R(-46, -46, 92, 98, 30, c) + P('M-46 -14Q0 -2 46 -14V-18Q46 -46 16 -46H-16Q-46 -46 -46 -18Z', '#000', 'opacity=".1"') + R(-32, 6, 64, 36, 9, '#fff', 'opacity=".28"') + L('M-24 16H24', '#5c7a72', 3) + E(0, -12, 4, 6, C.amber);
  const paperBag = () => Sh(6, 50, 48, 10) + P('M-40 -44L-30 -52L-20 -44L-10 -52L0 -44L10 -52L20 -44L30 -52L40 -44L44 50H-44Z', '#dcb98a') + P('M20 -44L30 -52L40 -44L44 50H26Z', '#000', 'opacity=".08"') + R(-22, -8, 36, 24, 4, C.cream) + L('M-14 0H6M-14 8H0', C.line, 2.6);
  const duffel = () => Sh(6, 40, 92, 12) + L('M-34 -22Q-30 -58 0 -58Q30 -58 34 -22', C.tealD, 8) + P('M-84 -12Q-84 -32 -62 -32H62Q84 -32 84 -12V30Q84 42 70 42H-70Q-84 42 -84 30Z', '#568e85') + L('M-70 -20H70', C.cream, 3, 'stroke-dasharray="5 5"') + R(-40, -2, 80, 30, 5, C.teal) + L('M-34 -32V42M34 -32V42', C.tealD, 5, 'opacity=".5"');
  const jacketF = (c = C.terraL) => Sh(6, 32, 66, 12) + R(-62, -36, 124, 68, 12, c) + P('M-26 -36L0 -4L26 -36Q0 -46 -26 -36Z', C.cream) + P('M-34 -38L-24 -36L0 -4L-14 6Z', C.terra) + P('M34 -38L24 -36L0 -4L14 6Z', C.terra) + L('M0 0V30M-62 4Q-44 0 -40 30M62 4Q44 0 40 30', C.terraD, 2.4, 'opacity=".6"') + E(6, 14, 2.6, 2.6, C.cream);
  // 椅子：正面微俯
  const chair = ({ c = C.tealM, coat, w = C.edge } = {}) => Sh(4, 82, 62, 11) + L('M-40 12L-46 82M40 12L46 82', w, 9) + L('M-30 6L-32 62M30 6L32 62', w, 7, 'opacity=".75"') + L('M-38 -78V4M38 -78V4', w, 8) + R(-44, -84, 88, 46, 13, c) + L('M-32 -74H32', '#fff', 3, 'opacity=".3"') + P('M-42 -8H42L52 14Q52 24 42 24H-42Q-52 24 -52 14Z', c) + P('M-52 14Q-52 24 -42 24H42Q52 24 52 14L51 11H-51Z', '#000', 'opacity=".14"')
    + (coat ? P('M-52 -88Q-30 -97 0 -93Q34 -98 52 -88L55 -28Q40 -18 24 -25Q4 -14 -14 -24Q-34 -16 -54 -27Z', C.terraL) + P('M-52 -88Q-30 -97 0 -93Q34 -98 52 -88L52 -80Q30 -88 0 -84Q-30 -88 -52 -80Z', C.terra) + P('M26 -84Q42 -84 46 -70L42 -2Q34 6 24 0L20 -70Z', '#c97a55') + L('M24 -8H42', C.terraD, 3) + L('M-30 -78Q-26 -50 -32 -26M-6 -80Q-2 -50 -6 -24', C.terraD, 2.4, 'opacity=".5"') + R(-22, -88, 18, 8, 2, C.cream) + E(-40, -62, 2.6, 2.6, C.cream) + E(-41, -44, 2.6, 2.6, C.cream) : '');
  const chairDown = (c = C.tealM) => Sh(0, 48, 100, 13) + G(0, 0, 1, chair({ c }).replace(/^<ellipse[^>]*>/, ''), -84);
  const table = (w = 200) => Sh(6, 84, w / 2, 11) + L(`M${-w / 2 + 16} 0V84M${w / 2 - 16} 0V84`, C.edge, 9) + P(`M${-w / 2 + 14} -40H${w / 2 - 14}L${w / 2} 0H${-w / 2}Z`, '#e4b888') + R(-w / 2, -2, w, 13, 4, '#b9805a') + L(`M${-w / 2 + 40} -28h40M${-w / 2 + 70} -14h50M10 -24h34`, '#c4956b', 1.6);

  // 病房裡的東西
  const iv = () => Sh(0, 96, 36, 8) + L('M0 -92V92', C.steel, 6) + L('M-28 94H28M-26 -88H26', C.steel, 6) + L('M-20 -88V-80', C.steel, 4) + P('M-42 -78H2Q8 -78 7 -70L4 -14Q2 -4 -8 -4H-32Q-42 -4 -44 -14L-47 -70Q-48 -78 -42 -78Z', '#e6f1e4', 'opacity=".96"') + P('M-45 -50H5L4 -14Q2 -4 -8 -4H-32Q-42 -4 -44 -14Z', '#b9d6cc') + R(-34, -44, 28, 24, 3, C.cream) + L('M-28 -36H-12M-28 -28H-18', C.teal, 2.6) + L('M-20 -4V6', C.steel, 4) + R(-25, 6, 10, 18, 4, '#d5e6da') + L('M-20 24Q-20 60 -40 72', '#c7d8c8', 3.4);
  const nightLight = (id) => (id ? E(0, -14, 110, 96, `url(#${id})`) : '') + Sh(4, 30, 32, 7) + P('M-9 0H9L15 30H-15Z', '#e6c9a0') + P('M-38 0Q-36 -42 0 -42Q36 -42 38 0Q0 10 -38 0Z', '#ffdf9c') + P('M-24 -10Q-20 -32 0 -33', 'none', 'stroke="#fff5da" stroke-width="5" stroke-linecap="round"') + E(0, 0, 38, 7, '#f1b96a');
  const trolley = () => Sh(4, 82, 86, 10) + L('M78 -56Q98 -58 98 -40', C.steel, 7) + L('M-70 -52V64M70 -52V64', C.steel, 7) + R(-80, -60, 160, 16, 5, '#d9c6a4') + R(-74, 0, 148, 14, 4, '#d9c6a4') + R(-74, 46, 148, 14, 4, '#cdb891') + R(-56, -86, 46, 26, 4, C.tealM) + R(0, -80, 52, 20, 4, C.cream) + R(-50, 22, 70, 24, 4, C.rose) + [-60, 60].map(x => L(`M${x} 60V68`, C.steel, 6) + E(x, 75, 11, 11, C.ink) + E(x, 75, 4.5, 4.5, '#d9c6a4')).join('');
  const bell = () => L('M0 34Q-4 66 30 74T92 62', '#e2d1ae', 6) + Sh(4, 6, 26, 40) + R(-22, -40, 44, 78, 18, '#fff7e4') + E(0, -14, 14, 14, C.terra) + E(-3, -18, 5, 4, C.terraL) + T(0, 24, 15, '呼叫');
  const remote = () => Sh(4, 6, 26, 62) + R(-22, -62, 44, 124, 13, C.ink) + E(0, -44, 8, 8, C.terraL) + [-20, -2, 16].map(y => [-10, 10].map(x => R(x - 6, y - 5, 12, 10, 3, '#cbb798')).join('')).join('') + R(-12, 34, 24, 14, 6, C.tealM);
  const magazine = () => Sh(4, 8, 44, 54) + R(-42, -54, 84, 108, 3, C.amber) + R(-42, -54, 84, 26, 3, C.teal) + T(0, -34, 18, '週刊', C.cream) + E(0, 6, 22, 22, C.terraL) + L('M-30 40H30', C.cream, 4);
  const tubes = () => Sh(4, 30, 74, 11) + [-46, -18, 10, 38].map((x, i) => R(x - 8, -46, 16, 60, 7, '#eef3e2') + R(x - 9, -52, 18, 16, 4, [C.terraL, C.olive, C.tealM, C.amber][i]) + L(`M${x - 3} -28V2`, '#fff', 3)).join('') + P('M-68 -10H60L68 30H-76Z', '#d9b387') + P('M-68 -10H60L62 0H-70Z', '#efd3a8') + T(-4, 23, 17, '採血管');
  const drawer = () => Sh(4, 74, 76, 10) + R(-72, -70, 144, 146, 8, '#d6a577') + R(-78, -78, 156, 16, 5, '#e8c194') + R(-62, 22, 124, 44, 5, '#e3b78a') + R(-14, 40, 28, 8, 4, C.edge) + P('M-62 -52H62V-24H-62Z', '#8a5b43') + P('M-68 -14L-62 -36H62L68 -14Z', '#a8714b') + P('M-52 -30L-44 -34L-10 -34L-14 -20H-54Z', C.cream) + P('M10 -22L14 -34H48L52 -20Z', C.tealM) + R(-72, -16, 144, 34, 5, '#ebc498') + R(-14, -4, 28, 8, 4, C.edge);
  const plant = () => Sh(4, 44, 34, 8) + [[-26, -30, -38], [0, -48, 0], [26, -30, 38], [-14, -8, -62], [14, -8, 62]].map(p => `<g transform="translate(0 4) rotate(${p[2]})">${P('M0 0Q-15 -26 0 -54Q15 -26 0 0Z', p[2] % 38 ? '#6d9270' : '#86a87c')}${L('M0 -4V-42', '#5b7d5f', 1.8)}</g>`).join('') + P('M-26 4H26L20 44H-20Z', C.terraL) + R(-29, 0, 58, 11, 4, C.terra);

  /* ---------- 場景底 ---------- */
  let night = 0; const n2 = v => Math.round(v * 100) / 100;
  const nightAt = t => t < 0 ? Math.max(.25, .7 + t / 400) : t < 180 ? .7 + t / 600 : t < 590 ? 1 : Math.max(0, 1 - (t - 590) / 100);
  function scene(kind, st, draw, o = {}) {
    const nk = night, dk = uid(), gx = o.gx || 470;
    const w = uid(), g = uid(), nl = uid(), sp = uid();
    const defs = `<defs>${grad(w, '#ecc698', '#cc9873')}${glow(g, '#ffe3a6', (st === 2 ? .85 : st ? .3 : .6))}<radialGradient id="${dk}" gradientUnits="userSpaceOnUse" cx="${gx}" cy="60" r="560"><stop offset="0" stop-color="#2b2f55" stop-opacity="0"/><stop offset=".32" stop-color="#2b2f55" stop-opacity="${n2(nk * (st === 2 ? .1 : .16))}"/><stop offset="1" stop-color="#232849" stop-opacity="${n2(nk * (st === 2 ? .42 : .55))}"/></radialGradient>${glow(nl, '#ffdc8c', .75)}<pattern id="${sp}" width="16" height="16" patternUnits="userSpaceOnUse"><path d="M0 0H16M0 0V16" stroke="#eccfa6" fill="none"/></pattern></defs>`;
    let b = R(0, 0, 640, 260, 0, C.floor);
    const top = (x, y, W, H, r) => `<g transform="rotate(${r} ${x + W / 2} ${y + H / 2})">` + R(x + 7, y + 12, W, H, 20, C.edge) + R(x, y, W, H, 20, '#f4d5ab') + R(x + 5, y + 5, W - 10, H - 10, 16, `url(#${w})`) + grain(x + 14, y + 6, W - 28, H - 12, '#a9714e', 13, W) + '</g>';
    if (kind === 'table') { // 低頭看床旁桌
      b += P('M0 0H200L112 260H0Z', '#dfc4a2') + P('M0 0H170L84 250H0Z', C.sheet) + P('M0 0H170L84 250H0Z', `url(#${sp})`) + top(128, 14, 484, 226, -3);
    } else if (kind === 'bed') { // 左邊床、右邊床旁桌
      b += R(28, -20, 322, 300, 16, '#d5b48c') + R(20, -24, 322, 300, 16, '#c99a70') + R(30, 6, 302, 270, 14, C.sheet) + R(30, 6, 302, 270, 14, `url(#${sp})`);
      if (o.table !== 0) b += top(378, 18, 236, 222, 2);
    } else if (kind === 'floor') { // 看向地面和椅子
      b += R(0, 0, 640, 92, 0, C.wall) + L('M0 30H640M0 56H640', '#dcbf97', 1.4, 'opacity=".5"') + R(0, 84, 640, 12, 0, '#c99a70') + R(0, 96, 640, 3, 0, '#a87753', 'opacity=".5"') + L('M0 140H640M0 196H640M120 99L70 260M250 99L226 260M390 99L412 260M520 99L570 260', '#d8bb92', 1.6);
      if (o.window) b += R(24, 8, 150, 62, 4, '#c99a70') + R(31, 14, 136, 50, 2, '#5f7189') + P('M31 50h16v-10h14v14h18v-20h16v14h20v-8h18v16h18v-10h16V64H31Z', '#4b5f6d') + L('M44 46h2M60 48h2M86 42h2M90 50h2M112 50h2M140 52h2', C.amber, 3) + R(96, 14, 5, 50, 0, '#c99a70');
    } else { // counter 櫃台面
      b += R(0, 0, 640, 78, 0, C.wall) + L('M0 26H640M0 52H640', '#dcbf97', 1.4, 'opacity=".5"') + R(0, 70, 640, 9, 0, '#b9805a') + R(0, 78, 640, 164, 0, `url(#${w})`) + grain(0, 80, 640, 156, '#a9714e', 16, 31) + R(0, 238, 640, 22, 0, C.edge) + R(0, 236, 640, 5, 0, '#f4d5ab');
    }
    b += E(o.gx || 470, 40, 330, 210, `url(#${g})`);
    return defs + b + draw(nl) + (nk ? R(0, 0, 640, 260, 0, `url(#${dk})`) : '') + (st === 1 ? R(0, 0, 640, 260, 0, '#3f4a66', 'opacity=".16"') : '');
  }
  // 床上常用的組合
  const bedding = (mode, c, damp) => G(182, 54, .95, pillow(damp), mode === 'mess' ? -6 : 0)
    + (mode === 'smooth' ? G(181, 116, 1, blanket(296, 160, c)) : mode === 'low' ? G(181, 172, 1, blanket(296, 100, c)) : mode === 'mess' ? G(196, 176, 1, crumple(c), -4) : mode === 'folded' ? G(181, 200, 1.1, folded(c)) : '');

  /* ---------- 各床的床邊 ---------- */
  // 每個項目：(state, ver) => [場景, 圖說, 畫法, 場景選項]
  const pick = (s, a) => a[s];
  let seen = false; // 這一床的體溫或血氧量過沒有
  const tm = x => seen ? x : '', tc = x => seen ? '體溫計顯示 ' + x : '體溫計放在旁邊';
  const S = {
    agitate: (s, v) => ['table', pick(s, ['便當還沒動，血糖機放在床邊。', '毛巾濕了一塊，血糖機放在床邊。', '血糖機顯示 102，便當吃了幾口。']), () =>
      G(338, 116, 1.05, bento(s === 2), -5) + G(s === 2 ? 350 : 340, 204, 1, sticks(), s === 2 ? 4 : -4) + G(528, 126, 1.08, meter(['', '', '102'][s]), 6)
      + (s === 1 ? G(188, 150, .72, towel('crumple')) : s === 2 ? G(190, 140, .82, cup({ f: .5 })) : v ? G(188, 144, .8, medBag(), -6) : '')],
    suicide: (s) => ['floor', pick(s, ['椅子空著，桌上的紙杯還滿著。', '椅子拉開了，紙杯還滿著。', '兩張椅子併在一起，桌上有兩杯熱茶。']), () =>
      (s === 2 ? G(150, 146, .98, chair()) + G(272, 146, .98, chair({ c: C.rose })) + G(150, 118, .62, paperBag()) : s === 1 ? Turn(120, 160, 1.12, chair(), 9) : G(170, 146, 1.05, chair()))
      + G(480, 158, 1.05, table(250)) + G(s === 2 ? 560 : 420, 108, .66, paperCup(s === 2)) + (s === 2 ? G(516, 110, .66, paperCup(true)) + G(432, 112, .7, tissueBox()) : G(530, 110, .72, tissueBox()))],
    afterod: (s, v) => ['bed', v ? pick(s, ['她的背包放在床上，桌上有一包紙巾。', '背包拿走了，紙巾揉成好幾團。', '桌上有寫好的安全計畫，背包放在旁邊。']) : pick(s, ['他的外套放在床上，桌上的水沒喝。', '被子掀開了，外套穿走了。', '被子蓋好了，外套摺好放在旁邊。']), () =>
      v ? bedding(s === 1 ? 'mess' : 'smooth', C.rose) + (s === 1 ? '' : G(262, 192, .9, pack('#c9a07e'))) + (s === 2 ? G(470, 100, 1, slip('安全計畫', '', 4), -4) + G(560, 184, .7, tissueBox()) : G(480, 100, .95, tissueBox()) + (s === 1 ? G(500, 186, .95, tissues(5)) : G(540, 180, .8, paperCup(false))))
        : bedding(s === 1 ? 'mess' : 'smooth', C.olive) + (s === 1 ? '' : G(s ? 500 : 236, s ? 92 : 178, .9, jacketF(), s ? 0 : -8)) + G(520, 172, .85, paperCup(false))],
    panic: (s, v) => ['bed', pick(s, ['心電圖攤在桌上，水杯沒動過。', '心電圖歪到一邊，紙巾揉成好幾團。', '心電圖收好了，水喝了半杯。']), () =>
      bedding(s === 2 ? 'smooth' : 'low', '#7fa0a6') + (s === 2 ? G(480, 96, .9, slip('門診單', '', 3), -4) + G(546, 180, .86, cup({ f: .5 })) : G(484, s ? 84 : 92, .92, ecgPaper('sinus', 230), s ? -11 : -4) + (s === 1 ? G(500, 186, .95, tissues(5)) : G(540, 182, .82, cup({ f: 1 })) + (v ? G(446, 180, .66, medBag(C.terra), -5) : '')))],
    stim: (s, v) => v ? ['bed', pick(s, [`枕頭濕了一大片，${tc('39.8')}。`, `${tc('39.8')}，杯子倒了。`, '點滴掛上了，桌上有兩個冰敷袋。']), () =>
      (s === 2 ? bedding('low', C.amber) + G(368, 142, 1.1, iv()) + G(496, 80, 1, icePack(), -4) + G(516, 176, .95, icePack(), 5) : bedding('mess', C.amber, 2) + G(496, 72, .9, thermo(tm('39.8')), -4) + (s ? G(488, 180, .8, puddle(1)) + G(528, 152, .9, cupTipped()) : G(510, 174, .9, towel('crumple'))))]
      : ['floor', pick(s, ['椅子歪一邊，枕頭掉在地上。', '椅子倒在地上，枕頭和外套丟在一旁。', '椅子扶正了，小燈亮著，桌上有杯水。']), (nl) =>
        s === 2 ? G(200, 146, 1.08, chair({ c: C.olive, coat: 1 })) + G(490, 158, 1.05, table(220)) + G(430, 110, .82, cup({ f: .5 })) + G(540, 116, .85, nightLight(nl))
          : (s === 1 ? G(170, 176, 1.05, chairDown(C.olive)) + G(520, 204, .9, jacketF(), -14) : Turn(130, 156, 1.1, chair({ c: C.olive }), 9) + G(566, 158, .9, table(120)) + G(566, 120, .64, cup({ f: 1 }))) + G(360, 180, .85, pillow(), s ? 22 : 12)],
    teen: (s, v) => ['floor', pick(s, ['三張椅子排得很開，書包放在地上。', '椅子推歪了，書包倒在一旁。', '兩張椅子靠在一起，桌上有熱茶和書包。']), () =>
      s === 2 ? G(130, 146, 1, chair()) + G(248, 146, 1, chair({ c: C.rose })) + G(480, 158, 1.05, table(270)) + G(420, 110, .72, paperCup(1)) + G(480, 110, .72, paperCup(1)) + G(562, 88, .8, pack(v ? '#8fa9b8' : '#d99f86'))
        : (s === 1 ? Turn(110, 158, 1.05, chair(), 10) : G(120, 146, 1.02, chair())) + G(330, 146, 1.02, chair({ c: C.rose })) + G(540, 146, 1.02, chair({ c: C.terraL })) + G(s ? 236 : 216, s ? 206 : 196, .85, pack(v ? '#8fa9b8' : '#d99f86'), s ? 74 : 0)],
    dystonia: (s, v) => ['bed', pick(s, [v ? '枕頭歪一邊，兩包藥袋旁有杯插吸管的水。' : '枕頭歪一邊，藥袋旁有杯插吸管的水。', '枕頭快滑下床，水灑出來，紙巾揉成團。', '枕頭擺正，被子拉平，水喝了半杯。']), () =>
      (s === 2 ? bedding('smooth', C.tealM) : G(s ? 104 : 132, s ? 74 : 58, .95, pillow(), s ? -38 : -20) + G(181, 172, 1, blanket(296, 100, C.tealM)))
      + (s === 1 ? G(524, 204, .75, puddle()) + G(500, 174, .8, cup({ f: .9, straw: 1 })) + G(424, 96, .85, tissues(4)) : G(s === 2 ? 450 : v ? 468 : 540, s === 2 ? 170 : 186, .86, cup({ f: s ? .35 : 1, straw: 1 })))
      + (s === 1 ? G(570, 76, .64, medBag(), 6) + (v ? G(500, 72, .62, medBag(C.terra), -5) : '') : G(s === 2 ? 540 : 440, s === 2 ? 106 : 92, .82, medBag(), -5) + (v ? (s === 2 ? '' : G(546, 94, .76, medBag(C.terra), 6)) : ''))],
    postpartum: (s) => ['floor', pick(s, ['椅子空著，桌上有圍兜和小毯子。', '媽媽手冊攤在地上，拖鞋歪在門邊。', '媽媽手冊和圍兜放好了，小燈亮著。']), (nl) =>
      (s === 1 ? R(520, 0, 96, 96, 4, '#c99a70') + R(530, 0, 76, 96, 2, '#e3b98b') + E(594, 52, 4.5, 4.5, C.edge) + Turn(170, 146, 1.05, chair({ c: C.rose }), -7) + G(336, 200, .82, handbook(1), -8) + G(562, 146, .74, slippers('askew', C.rose), 10)
        : G(190, 146, 1.1, chair({ c: C.rose })) + (s === 2 ? G(190, 112, .62, handbook(0), -4) : '') + G(460, 158, 1.05, table(260)) + (s === 2 ? G(546, 116, .85, nightLight(nl)) + G(384, 112, .66, bib()) + G(462, 118, .75, cupLid()) : G(400, 112, .72, bib(), -14) + G(510, 126, .72, folded('#f0cda4'))))],
    chestpain: (s, v) => [s ? 'table' : 'floor', pick(s, ['外套搭在椅背，心電圖紙放在床邊桌上。', '心電圖攤開了，外套堆在旁邊。', v ? '第二張心電圖也印好，外套摺好了。' : '心電圖夾上板子，外套摺好了。']), () =>
      s === 0 ? G(190, 146, 1.12, chair({ coat: 1 })) + G(470, 158, 1.05, table(270)) + G(428, 118, .92, ecgRoll(), -3) + G(550, 112, .7, cup({ f: .9 })) : s === 1 ? G(446, 86, 1.1, ecgPaper(v ? 'sinus' : 'ste', 280), -4) + G(212, 170, .95, jacketF(), -16) + G(500, 194, .74, cup({ f: .6 }))
        : v ? G(414, 76, 1.05, ecgPaper('sinus', 290), -3) + G(430, 176, 1.05, ecgPaper('sinus', 290), -3) + G(204, 140, .95, jacketF()) : G(428, 124, 1.18, clip('', 0, 1).replace(/<text.*?<\/text>/, '')) + G(428, 118, .92, ecgPaper('ste', 168)) + G(222, 140, 1.05, jacketF())],
    serotonin: (s, v) => ['bed', pick(s, [`被子推到一旁，${tc('38.5')}。`, '被子掉到床下，杯子倒了，水灑開。', '點滴掛上了，桌上有冰敷袋和摺好的毛巾。']), () =>
      (s === 1 ? G(182, 54, .95, pillow(2), -8) + G(292, 200, .9, crumple(C.olive), 50) + G(488, 178, .8, puddle(1)) + G(530, 150, .9, cupTipped()) + G(494, 72, .9, thermo(tm('38.5')), -4)
        : s === 0 ? bedding('mess', C.olive, 1) + G(496, 74, .9, thermo(tm('38.5')), -5) + G(v ? 556 : 550, 164, .78, medBag(v ? C.teal : C.terra), 5) + G(446, 170, .8, cup({ f: .9 }))
          : bedding('folded', C.olive) + G(364, 142, 1.1, iv()) + G(500, 84, 1.05, icePack(), -4) + G(506, 176, 1, towel('fold')))],
    edaccept: (s, v) => ['bed', v ? pick(s, [seen ? '血氧機顯示 98，住院單還空著。' : '血氧機放在旁邊，住院單還空著。', '被子摺到床尾，住院單還是空白的。', '血氧機顯示 98，交班單寫好了。']) : pick(s, ['檢傷單寫著 96，血氧機放在旁邊。', '血氧機顯示 89，枕頭立了起來。', '血氧機顯示 94，被子蓋得平平的。']), () =>
      (s === 1 && v ? bedding('folded', C.tealM) : s === 1 ? G(150, 92, .95, pillow(), -82) + G(181, 184, 1, blanket(296, 90, C.tealM)) : s === 2 ? bedding('smooth', C.tealM) : bedding('low', C.tealM))
      + (v ? G(458, 108, .86, clip(s === 2 ? '交班單' : '住院單', s === 2), -4) + G(560, 194, .72, oxi(s === 2 ? '98' : tm('98')), 4) + (s === 2 ? G(262, 196, .95, tote()) : s === 1 ? G(566, 86, .62, cup({ f: .4 })) : '')
        : s === 0 ? G(444, 102, .9, slip('檢傷單', '96'), -4) + G(552, 190, .8, oxi(''), 4) : G(496, 98, 1.25, oxi(s === 1 ? '89' : '94'), -3) + (s === 1 ? G(552, 192, .7, cup({ f: .9 })) : G(530, 194, .62, cupLid())))],
    escort: (s, v) => ['floor', v ? pick(s, ['點滴架推到一旁，椅子還沒人坐。', '椅子倒在地上，水杯也翻了。', '椅子扶正了，桌上有一杯有蓋的水。']) : pick(s, ['椅子還沒人坐，桌上的水沒動過。', '椅子被推歪了，桌上的水灑出來。', '椅子靠好了，桌上有一杯溫水。']), () =>
      (s === 1 ? (v ? G(204, 176, 1.05, chairDown(C.terraL)) : Turn(200, 150, 1.1, chair({ c: C.terraL }), 13)) : G(s === 2 ? 270 : 210, 146, 1.1, chair({ c: C.terraL })))
      + (v && s === 0 ? G(64, 124, 1.05, iv(), -4) : '') + G(480, 158, 1.05, table(240))
      + (s === 1 ? G(480, 134, .62, puddle(1)) + (v ? G(500, 120, .8, cupTipped()) : G(500, 112, .8, cup({ f: .4 }))) : s === 2 && v ? G(470, 108, .85, cupLid()) : G(470, 110, .85, cup({ f: s ? .5 : 1, hot: s === 2 })))],
    drunk: (s, v) => ['floor', v ? pick(s, ['外套搭在椅背，地上的拖鞋歪歪的。', '枕頭掉在地上，冰敷袋也滑到旁邊。', '拖鞋擺好了，桌上有冰敷袋和回診單。']) : pick(s, ['外套搭在椅背，地上的拖鞋歪歪的。', '拖鞋散開了，外套掉在地上。', '拖鞋擺好了，桌上有影像袋。']), () =>
      (s === 2 ? G(190, 146, 1.05, chair({ c: C.olive })) + G(190, 112, .72, jacketF()) + G(324, 206, .82, slippers('neat', C.teal)) + G(500, 158, 1.05, table(230)) + (v ? G(446, 110, .85, icePack()) + G(548, 116, .84, card('回診單'), 3) : G(500, 104, .78, envelope('影像')))
        : s === 0 ? G(200, 142, 1.08, chair({ c: C.olive, coat: 1 })) + G(420, 196, .95, slippers('askew', C.teal)) + G(560, 164, .9, table(120)) + G(560, 124, .62, cup({ f: .8 }))
          : v ? G(150, 142, 1.05, chair({ c: C.olive, coat: 1 })) + G(330, 172, .9, pillow(), 14) + G(512, 204, .95, icePack(), -12) : G(150, 142, 1.05, chair({ c: C.olive })) + G(292, 204, .95, jacketF(), -24) + G(490, 178, .95, slippers('far', C.teal)))],
    cloz: (s, v) => ['bed', pick(s, [`${tc('38.6')}，杯裡的溫水沒喝。`, '被子多蓋了一條，溫水還沒喝。', v ? '檢驗單放在桌上，溫水喝了半杯。' : '點滴掛上了，檢驗單放在桌上。']), () =>
      (s === 1 ? G(182, 54, .95, pillow()) + G(181, 104, 1, blanket(296, 170, C.rose)) + G(190, 156, 1.02, crumple(C.amber), 3) : bedding('smooth', C.rose))
      + (s === 2 ? G(v ? 446 : 474, 104, .9, slip('檢驗單', '', 4), -4) + G(562, 184, .76, cup({ f: v ? .4 : .8, hot: 1 })) + (v ? '' : G(368, 142, 1.05, iv()))
        : (s ? '' : G(496, 66, .92, thermo(tm('38.6')), -4)) + G(500, 184, .86, cup({ f: 1, hot: !s })))],
    lithium: (s) => ['table', pick(s, ['杯子裝了半杯水，旁邊有水痕。', '杯子倒了，水流到桌子中間。', '杯子換成有蓋的，旁邊掛著點滴。']), () =>
      s === 0 ? G(346, 164, 1.05, puddle(), -5) + G(352, 116, 1.15, cup({ f: .55 })) : s === 1 ? G(346, 148, 1.4, puddle(1), -4) + G(452, 122, 1.2, cupTipped()) : G(330, 134, 1.3, cupLid()) + G(500, 150, 1, towel('fold')) + G(92, 138, 1.2, iv())],
    sleep: (s, v) => ['bed', pick(s, [v ? '被子掀開了，推車停在床邊，燈還亮著。' : '被子掀開了，推車就停在床邊。', '被子踢到床尾，呼叫鈴放在枕頭上。', '推車不在了，小燈亮著，被子蓋好了。']), (nl) =>
      (s === 2 ? bedding('smooth', '#6f97a0') + G(500, 126, 1.25, nightLight(nl))
        : (v ? P('M640 0L300 0L30 60V150L640 60Z', '#fff2c4', 'opacity=".5"') : '') + (s === 1 ? G(182, 54, .95, pillow(), 8) + G(196, 214, .95, crumple('#6f97a0'), 9) + G(238, 50, .72, bell(), 14) : bedding('mess', '#6f97a0')) + G(490, 138, 1.12, trolley())), s === 2 ? {} : { table: 0 }],
    nms: (s) => ['bed', pick(s, [`${tc('39.4')}，枕頭濕了，晚餐沒動。`, '枕頭濕了一大片，毛巾揉成一團。', '點滴掛上了，桌上有冰敷袋和毛巾。']), () =>
      (s === 2 ? bedding('low', C.amber) + G(368, 142, 1.1, iv()) + G(496, 80, 1.05, icePack(), -4) + G(516, 170, 1.05, towel('fold'))
        : bedding(s ? 'mess' : 'low', C.amber, s + 1) + (s ? '' : G(496, 72, .9, thermo(tm('39.4')), -4)) + G(496, 168, .88, s ? towel('crumple') : tray()))],
    akathisia: (s) => ['floor', pick(s, ['椅子空著，拖鞋停在幾步外。', '椅子挪開了，拖鞋一前一後分得更遠。', '拖鞋擺在椅子旁，桌上有杯溫水。']), (nl) =>
      (s === 0 ? G(170, 144, 1.08, chair()) + G(400, 196, .9, slippers('askew', C.teal), 26) + G(566, 158, 1, table(110)) + G(566, 116, .85, nightLight(nl))
        : s === 1 ? Turn(110, 158, 1.1, chair(), -10) + G(390, 186, .95, slippers('far', C.teal), 10) + G(580, 158, 1, table(100)) + G(580, 116, .85, nightLight(nl))
          : G(200, 146, 1.08, chair()) + G(318, 206, .76, slippers('neat', C.teal)) + G(490, 158, 1.05, table(220)) + G(430, 110, .82, cup({ f: .8, hot: 1 })) + G(540, 116, .85, nightLight(nl))), { window: 1 }],
    mania: (s, v) => ['floor', pick(s, [v ? '椅子倒了，桌上有空藥杯和遙控器。' : '椅子倒了，遙控器掉在地上。', '兩張椅子都倒了，雜誌散在地上。', v ? '椅子扶正了，遙控器放回桌上。' : '椅子靠窗擺好，桌上有水和遙控器。']), () =>
      s === 2 ? G(120, 156, 1, chair()) + G(262, 156, 1, chair({ c: C.terraL })) + G(480, 160, 1.05, table(240)) + G(430, 112, .8, cup({ f: .7 })) + Flat(536, 138, .72, remote(), 66)
        : s === 1 ? G(150, 172, 1, chairDown()) + G(376, 150, .95, G(0, 0, 1, chairDown(C.terraL)), 0) + G(284, 226, .62, magazine(), -70) + G(560, 200, .8, magazine(), 24) + G(520, 136, .5, remote(), 60)
          : G(200, 176, 1.08, chairDown()) + G(496, 158, 1.05, table(220)) + (v ? G(450, 122, 1, medCup()) + Flat(546, 138, .7, remote(), 66) : G(376, 212, .72, remote(), 62) + Flat(500, 136, .85, magazine(), -80)), { window: 1 }],
    leave: (s, v) => ['counter', v ? pick(s, ['行李袋提到櫃台上，外套放在旁邊。', '行李袋擺在電梯門前。', '外套掛回椅背，桌上放著兩杯熱茶。']) : pick(s, ['櫃台上有外套、提袋和一本書。', '提袋收好了，外套疊在上面，書放一旁。', '回診單夾在書裡，外套也摺好了。']), () =>
      v ? (s === 0 ? G(214, 154, 1.25, duffel()) + G(456, 164, 1.1, jacketF(), -6)
        : s === 1 ? G(300, 164, 1.3, duffel())
          : G(170, 148, 1.02, chair({ coat: 1 })) + G(470, 158, 1.05, table(240)) + G(430, 110, .8, paperCup(1)) + G(516, 110, .8, paperCup(1)))
        : s === 0 ? G(160, 144, 1.15, tote()) + G(334, 160, 1.02, jacketF(), -4) + G(520, 154, .92, book(C.teal), 6)
          : s === 1 ? G(320, 170, 1.3, tote()) + G(330, 112, .92, jacketF()) + G(500, 176, .8, book(C.teal), 80) : G(216, 156, 1.18, bookOpen(1), -3) + G(470, 158, 1.12, jacketF())],
    wardrisk: (s) => ['floor', pick(s, ['桌上有一包紙巾，旁邊空著一張椅子。', '書趴在桌上，紙巾揉成好幾團。', '兩張椅子並排，書翻開了，茶還熱著。']), (nl) =>
      (s === 2 ? G(130, 156, 1.02, chair({ c: C.olive })) + G(258, 156, 1.02, chair({ c: C.rose })) : G(180, 156, 1.08, chair({ c: C.olive }))) + G(474, 158, 1.05, table(270))
      + (s === 0 ? G(420, 112, .8, tissueBox()) + G(548, 116, .85, nightLight(nl)) : s === 1 ? G(420, 118, .8, bookDown()) + G(516, 124, .72, tissues(5)) : Flat(426, 136, .84, bookOpen()) + G(528, 108, .74, paperCup(1)) + G(582, 118, .7, nightLight(nl))), { window: 1 }],
    withdraw: (s) => ['bed', pick(s, ['呼叫鈴滑到被子上，枕頭濕了一塊。', '被子滑到床邊，杯子倒了，枕頭更濕。', '呼叫鈴放在枕邊，點滴掛上了。']), () =>
      s === 0 ? bedding('low', C.terraL, 1) + G(150, 196, 1, bell(), -34) + G(446, 160, .9, cup({ f: .7 })) + G(538, 92, .92, towel('crumple'))
        : s === 1 ? G(182, 54, .95, pillow(2), 6) + G(280, 196, .92, crumple(C.terraL), 42) + G(488, 176, .8, puddle(1)) + G(528, 148, .9, cupTipped()) + G(470, 72, .9, towel('crumple'))
          : G(140, 54, .8, pillow()) + G(181, 116, 1, blanket(296, 160, C.terraL)) + G(262, 60, .68, bell()) + G(372, 142, 1.1, iv()) + G(504, 78, .95, towel('fold')) + G(504, 172, .95, cup({ f: .5 }))],
    delirium: (s, v) => ['bed', v ? pick(s, ['晚餐還沒動，旁邊有一個空藥杯。', '晚餐還沒動，血氧機顯示 97。', '眼鏡放在手邊，小燈亮著。']) : pick(s, ['晚餐還沒動，交班單寫著 97。', '血氧機顯示 88，晚餐還是沒動。', '眼鏡放在手邊，晚餐吃了幾口。']), (nl) =>
      bedding(s === 1 ? 'low' : 'smooth', C.olive)
      + (s === 2 ? G(v ? 460 : 540, v ? 176 : 72, .9, glasses(), -4) + (v ? G(520, 92, 1.15, nightLight(nl)) + '' : G(496, 166, .92, tray(1)))
        : s === 0 ? G(496, 176, .9, tray()) + (v ? G(546, 76, 1.15, medCup()) : G(486, 74, .62, slip('交班單', '97', 1), -3)) : G(496, 172, .9, tray()) + G(500, 72, .98, oxi(v ? '97' : '88'), -3))],
    fallhead: (s, v) => ['floor', pick(s, ['報紙和眼鏡掉在地上，拖鞋歪了。', '拖鞋散得更開，被子也拖到地上。', v ? '眼鏡和報紙收進袋子，藥袋放在旁邊。' : '眼鏡和報紙收進袋子，拖鞋擺好了。']), () =>
      s === 2 ? G(170, 146, 1.1, chair()) + G(470, 158, 1.05, table(270)) + G(440, 60, .56, news(), -8) + G(400, 52, .62, glasses(), -20) + G(424, 104, .92, tote()) + (v ? G(548, 100, .66, medBag(), 4) : G(290, 212, .7, slippers('neat', C.olive)))
        : R(500, 0, 104, 96, 3, '#c99a70') + R(510, 0, 84, 96, 2, '#eed2a6') + R(524, 14, 56, 26, 4, C.teal) + T(552, 34, 18, '浴室', C.cream) + (s === 0 ? G(200, 170, 1.05, news(), -10) + G(340, 210, .95, glasses(), 14) + G(500, 180, .95, slippers('askew', C.olive)) : G(150, 160, .92, crumple(C.tealM), -6) + G(316, 206, .8, news(), 12) + G(404, 136, .8, glasses(), -16) + G(520, 180, .95, slippers('far', C.olive)))],
    catatonia: (s, v) => ['table', pick(s, ['餐盤整盤沒動，湯匙還放在原位。', '兩個餐盤都沒動，湯匙還在原位。', '粥蓋起來放一旁，點滴掛上了。']), () =>
      s === 0 ? G(340, 122, 1.45, tray(), -3) + G(548, 106, .72, cup({ f: 1 })) : s === 1 ? G(262, 126, .98, tray(), -3) + G(466, 80, .82, tray(), -3) + G(480, 182, .92, cup({ f: 1 })) : G(330, 126, 1.35, porridge(1)) + G(504, 146, 1, towel('fold')) + G(92, 138, 1.2, iv())],
    refusal: (s, v) => ['bed', v ? pick(s, ['採血管擺在桌上，血氧機顯示 94。', '採血管推到桌邊，血氧機顯示 94。', '採血單寫著早上再抽，水喝了半杯。']) : pick(s, ['採血管擺在桌上，旁邊放著交班單。', '血氧機顯示 88，採血管推到一邊。', '採血管收走了，血氧機顯示 94。']), () =>
      bedding(s === 1 && !v ? 'mess' : s === 2 ? 'smooth' : 'low', '#7fa0a6')
      + (s === 0 ? G(488, 88, .98, tubes()) + (v ? G(500, 180, .95, oxi('94'), -2) : G(506, 184, .7, slip('交班單', '94', 1), -3)) : s === 1 ? (v ? G(544, 78, .66, tubes(), 6) + G(470, 160, 1.05, oxi('94'), -2) : G(494, 104, 1.25, oxi('88'), -3) + G(556, 200, .56, tubes()))
        : v ? G(462, 122, 1.05, slip('採血單', '', 0) + T(-2, 0, 22, '早上再抽', C.terraD) + L('M-44 14H40M-44 34H20', C.line, 2.4), -4) + G(566, 164, .72, cup({ f: .4 })) : G(496, 78, 1.05, oxi('94'), -3) + G(500, 184, .78, cupLid()))],
    dementia: (s, v) => ['bed', v ? pick(s, ['拼布抓皺了放在床上，枕頭歪一邊。', '抽屜拉開了，拼布掉到床邊。', '相簿和眼鏡拿回來了，小燈亮著。']) : pick(s, ['拼布抓皺了放在床上，枕頭歪一邊。', '拼布滑到床邊，被子掀成一團。', '兩個枕頭墊高了，拼布攤在被子上。']), (nl) =>
      s === 0 ? G(158, 54, .95, pillow(), -16) + G(181, 178, 1, blanket(296, 100, C.rose)) + G(226, 140, .95, patch(1), 8) + G(446, 160, .82, cup({ f: .8 })) + G(544, 90, .9, tissueBox())
        : s === 1 ? G(170, 54, .95, pillow(), 12) + (v ? G(170, 184, .95, crumple(C.rose), -4) + G(300, 122, .9, patch(1), 60) + G(490, 132, 1.25, drawer()) : G(150, 180, .95, crumple(C.rose), -6) + G(322, 160, .95, patch(1), 54) + G(500, 128, .9, cup({ f: .8 })))
          : v ? bedding('smooth', C.rose) + G(150, 196, .82, patch()) + G(494, 178, .88, album(), -2) + G(446, 82, .82, glasses(), -6) + G(556, 78, .95, nightLight(nl)) : G(155, 61, 1.04, pillow(), -5) + G(181, 126, 1, blanket(296, 150, C.rose)) + G(181, 200, .92, patch(), -3) + G(446, 160, .82, cup({ f: .5 })) + G(544, 86, .95, towel('fold')),
      v && s === 1 ? { table: 0 } : {}],
    bzdoff: (s, v) => ['bed', pick(s, ['毛巾濕了，杯子旁灑了幾滴水。', '毛巾掉到床上，枕頭濕了，水灑更多。', v ? '藥袋送來了，血氧機顯示 97。' : '藥收好了，旁邊有一碗熱粥。']), () =>
      s === 0 ? bedding('mess', '#8fa57f') + G(452, 82, .95, towel('crumple')) + G(530, 194, .72, puddle()) + G(540, 162, .9, cup({ f: .7 }))
        : s === 1 ? bedding('low', '#8fa57f', 2) + G(214, 170, 1.1, towel('crumple'), -10) + G(492, 180, .82, puddle(1)) + G(496, 136, .95, cup({ f: .3 }))
          : bedding('smooth', '#8fa57f') + G(452, 122, .98, medBag(), -4) + (v ? G(554, 160, .8, oxi('97'), 3) : G(556, 164, .8, porridge() + steam()))]
  };

  // 兩個版本只差顏色的床：換一組布料的顏色，不透露診斷
  const TWO = ['suicide', 'postpartum', 'lithium', 'nms', 'akathisia', 'wardrisk', 'withdraw', 'catatonia', 'panic', 'edaccept', 'sleep'];
  const SWAP = { [C.tealM]: '#93a3bd', [C.rose]: '#bfa0b5', [C.olive]: '#8fa58c', [C.terraL]: '#b98a78', [C.amber]: '#d9c190', '#7fa0a6': '#a78f9c', '#6f97a0': '#a58d74' };
  const recolor = s => s.replace(/#[0-9a-f]{6}/g, x => SWAP[x] || x);
  function bed(id, ver, state, opt) {
    night = nightAt(opt && opt.t !== undefined ? opt.t : 300); seen = !!(opt && opt.seen);
    const st = state === 1 || state === 2 ? state : 0, v = ver ? 1 : 0;
    const f = S[id]; if (!f) throw new Error('art.bed: 沒有這一床 ' + id);
    let [kind, cap, draw, o] = f(st, v); if (v && ["agitate","suicide","dystonia","postpartum","serotonin","lithium","nms","akathisia","withdraw"].includes(id)) {cap='床邊的紀錄夾和水杯。';draw=()=>R(190,95,203,103,6,C.cream)+L('M206 125h122M206 140h94M206 155h110',C.edge,2)+R(429,117,47,64,6,'#d9dfd6');kind='table';o={};} if (v && TWO.includes(id)) { const d0 = draw; draw = nl => recolor(d0(nl)); }
    if(!seen)cap=cap.replace(/血氧機顯示 ?\d+/g,"血氧機放在旁邊"); let body = scene(kind, st, draw, o || {});
    if (id === 'leave' && v && st) body = leaveScene(st, draw);
    return { svg: svg(640, 260, cap, body), cap };
  }
  const leaveScene = (s, draw) => scene('floor', s, nl => (s === 1 ? R(246, 0, 220, 98, 0, '#b58a64') + R(256, 0, 99, 96, 0, '#d9c6a4') + R(357, 0, 99, 96, 0, '#d9c6a4') + L('M356 0V96', C.edge, 3) + L('M284 0V96M428 0V96', '#e9dabb', 8, 'opacity=".6"') + R(484, 26, 26, 42, 6, C.cream) + P('M497 33l7 10h-14Z', C.terra) + P('M497 61l7 -10h-14Z', C.line) : '') + draw(nl));

  /* ---------- 值班室桌面 ---------- */
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const SKY = [[-180, '#8290ae', '#f2b48c', '#7b7f8c', '#a58f97'], [-120, '#66749a', '#c9959a', '#66717f', '#94828f'], [-60, '#546a8c', '#94869a', '#5b6c79', '#8d808f'], [0, '#4d6384', '#857f92', '#566d78', '#8b7f8e'], [240, '#3e5273', '#6a6d88', '#4a606c', '#70718a'], [500, '#3f5072', '#6f6c88', '#4b5f6d', '#737089'], [590, '#6d6790', '#c39aa0', '#665f7c', '#9b829a'], [650, '#a58aa0', '#efb58c', '#7f6e80', '#b58f94'], [690, '#efb98d', '#ffdca0', '#a98778', '#d8a688'], [720, '#f3c79a', '#ffe7b6', '#b08f7c', '#dfb394']];
  const skyAt = t => { let i = 0; while (i < SKY.length - 2 && t > SKY[i + 1][0]) i++; const a = SKY[i], b = SKY[i + 1], k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); return [1, 2, 3, 4].map(j => mix(a[j], b[j], k)); };
  const hhmm = t => { const m = (1200 + Math.round(t)) % 1440; return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };

  function windowPane(x, y, w, h, t, ids) {
    const [s1, s2, bd, hill] = skyAt(t), r = rnd(77), day = Math.max(0, Math.min(1, (t - 600) / 90)), lit = 1 - day;
    let far = `M${x} ${y + h}`, bl = '', b2 = '', win = '';
    let X = x; const base = y + h;
    while (X < x + w) { const bw = Math.round(15 + r() * 20), bh = 16 + r() * h * .36; const box = `M${n(X)} ${base}V${n(base - bh)}h${n(bw)}V${base}Z`; if (r() > .5) bl += box; else b2 += box; if (r() > .8) bl += `M${n(X + bw / 2 - 1)} ${n(base - bh)}v-8h2v8Z`;
      if (win.length < 560) for (let a = X + 4; a < X + bw - 3; a += 6) for (let b = base - bh + 5; b < base - 16; b += 7) if (r() > .76) win += `M${n(a)} ${n(b)}h2.2`; X += bw + (r() > .75 ? 4 : 0); }
    far += `V${n(base - h * .42)}Q${n(x + w * .14)} ${n(base - h * .66)} ${n(x + w * .3)} ${n(base - h * .44)}T${n(x + w * .58)} ${n(base - h * .46)}T${n(x + w * .84)} ${n(base - h * .5)}T${x + w} ${n(base - h * .4)}V${base}Z`;
    const mk = t / 720, my = y + h * (.24 + .12 * Math.sin(mk * 3)), mx = x + w * (.8 - .3 * mk);
    let rain = ''; for (let i = 0; i < Math.round(w / 24); i++) rain += `M${n(x + 8 + r() * (w - 16))} ${n(y + 3 + r() * (h - 16))}l-2 7`;
    const rail = base - 9, tx = x + 20 + (((t + 180) * 1.7) % (w - 130));
    const tr = `M${n(tx + 6)} ${n(rail - 5.5)}`+'h5m4 0'.repeat(8)+'h5';
    let pier = ''; for (let a = x + 18; a < x + w; a += 62) pier += `M${n(a)} ${rail + 2}V${base}`;
    return `<defs>${grad(ids[0], s1, s2, 1)}${glow(ids[4], '#fff1c0', .9)}<clipPath id="${ids[1]}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath></defs>`
      + `<g clip-path="url(#${ids[1]})">` + R(x, y, w, h, 0, `url(#${ids[0]})`)
      + (lit > .02 ? E(mx, my, h * .12, h * .12, '#fbd9a0', `opacity="${n(lit * Math.max(0, Math.min(1, (t + 150) / 60)))}"`) : '') + (day > .05 ? E(x + w * .72, base - h * (.3 + day * .32), h * 1.1, h * .9, `url(#${ids[4]})`, `opacity="${n(day)}"`) + E(x + w * .72, base - h * (.3 + day * .32), h * .15, h * .15, '#fff3c9', `opacity="${n(day)}"`) : '')
      + L(`M${n(x + w * .16)} ${n(y + h * .2)}h${n(w * .09)}M${n(x + w * .2)} ${n(y + h * .28)}h${n(w * .11)}M${n(x + w * .47)} ${n(y + h * .16)}h${n(w * .07)}M${n(x + w * .6)} ${n(y + h * .3)}h${n(w * .13)}M${n(x + w * .84)} ${n(y + h * .18)}h${n(w * .08)}`, mix('#c4a5a6', '#ffe9c8', day), 3, 'opacity=".6"')
      + P(far, hill, 'opacity=".75"') + P(bl, bd) + P(b2, mix(bd, hill, .45)) + (lit > .05 ? L(win, C.amber, 2.2, `opacity="${n(.25 + lit * .7)}"`) : '')
      + L(pier, mix('#8b7f86', '#c79f86', day), 3.4) + R(x, rail, w, 4, 0, mix('#b39c92', '#e2bd97', day)) + R(tx, rail - 9.5, 90, 9.5, 4, mix('#e9a95e', '#f7dfb2', day)) + L(tr, mix('#fff3c4', '#9db7ae', day), 3.6)
      + L(rain, '#dfe6e0', 1.2, `opacity="${n(.5 - day * .22)}"`) + '</g>';
  }
  const frame = (x, y, w, h) => R(x - 12, y - 12, w + 24, 13, 0, '#8f5d44') + L(`M${x - 4} ${y}V${y + h + 2}H${x + w + 4}V${y}`, '#e5b585', 8) + L(`M${x - 9} ${y}V${y + h + 5}H${x + w + 9}V${y}`, '#8f5d44', 2) + R(x + w * .44, y, 6, h, 0, '#c78f66') + R(x + w * .44 + 4, y, 2, h, 0, '#8f5d44') + R(x - 16, y + h + 6, w + 32, 7, 2, '#efc593');
  const lamp = (id) => Sh(6, 62, 48, 11) + L('M8 56L22 4L-6 -20', '#6b4a38', 6) + E(22, 4, 7, 7, C.terraL) + E(22, 4, 3, 3, '#6b4a38') + E(8, 58, 38, 11, '#a8603d') + E(8, 55, 38, 10, C.terraL) + P('M-72 6Q-66 -38 -28 -42Q-6 -42 6 -18Z', C.terra) + P('M-60 -6Q-52 -32 -28 -38Q-42 -22 -44 -4Z', C.terraL) + P('M-72 6Q-34 14 6 -18Q-34 -10 -72 6Z', '#ffe9a8') + L('M-72 6Q-34 14 6 -18', C.terraD, 2.4);
  const mug = (lv) => E(2, 42, 64, 22, '#6b3f28', 'opacity=".22"') + E(-4, 34, 58, 21, '#efc987') + E(-4, 31, 46, 15, '#dba968') + L('M34 0Q64 -8 60 14Q56 32 28 28', C.teal, 9) + P('M-40 -14Q-40 34 -18 40Q0 46 18 40Q40 34 40 -14Z', C.teal) + P('M-33 0Q-32 28 -20 34Q-24 14 -23 2Z', '#a9cdbf', 'opacity=".5"') + E(0, -15, 41, 16, '#efe9c4') + E(0, -14, 34, 12, '#d8cfa6')
    + (lv > 0 ? E(0, -14 + (3 - lv) * 2.8, 33 - (3 - lv) * 5, 11 - (3 - lv) * 2.2, '#70452f') + L(`M-14 ${-16 + (3 - lv) * 3}q8 -4 17 -3`, '#b98450', 2.2) : L('M-20 -10q20 8 40 0', '#b08a5c', 2.2)) + (lv === 3 ? G(0, 20, .8, steam()) : '');
  const snackBox = (k) => Sh(8, 14, 72, 36) + P('M-62 -30H62L70 34H-70Z', '#e9c08a') + P('M-62 -30H62L56 -20H-56Z', '#c98f5f') + P('M-56 -20H56L62 26H-62Z', '#fbe3b8') + P('M-62 -30L-74 -52H50L62 -30Z', '#f7dcaa') + L('M-50 -42H36', C.terraL, 3)
    + (k > 0 ? G(-32, 6, .82, cake()) : '') + (k > 1 ? G(32, 6, .82, cake()) : '') + (k > 2 ? G(0, -2, .82, cake()) : '') + (k < 3 ? L('M-6 18h2M4 10h2M12 20h2' + (k < 2 ? 'M26 4h2M36 14h2' : '') + (k < 1 ? 'M-30 8h2M-38 -4h2M-20 0h2' : ''), '#b9783e', 3) : '');
  const notebook = () => P('M-104 -66L100 -74L108 74L-96 78Z', '#6b3f28', 'opacity=".22" transform="translate(6 8)"') + R(-106, -72, 212, 146, 7, C.tealD) + R(-100, -70, 98, 136, 4, C.cream) + R(2, -70, 98, 136, 4, '#fff5dc') + L('M0 -70V66', '#c9a57c', 3) + T(-52, -40, 24, '呼叫簿') + L('M-88 -30H-24', C.teal, 2.6) + T(16, -44, 14, '夜班', '#7a6250', 'start', 400)
    + L([-10, 6, 22, 38, 52].map((y, i) => `M-86 ${y}H${i % 2 ? -26 : -16}M14 ${y - 16}H${i % 2 ? 78 : 88}`).join(''), '#d8bc92', 2) + [-54, -26, 2, 30, 56].map(y => L(`M-94 ${y}q-20 -10 -18 3q2 9 14 5`, '#8a7f70', 3.6)).join('');
  const pad = () => P('M-62 -66H74V80H-62Z', '#6b3f28', 'opacity=".22"') + R(-70, -74, 140, 146, 4, '#d9bb8c') + R(-70, -74, 140, 140, 4, C.paper) + R(-28, -84, 56, 18, 7, '#8d8a70') + R(-20, -79, 40, 6, 3, '#c9c5a0') + T(-28, -36, 20, '會診單') + T(44, -38, 12, '值班用', '#7a6250', 'middle', 400) + L('M-56 -24H56', '#8a6a4a', 2) + L('M-34 -10V52M-56 -6H56M-56 10H56M-56 26H56M-56 42H40', '#d0b083', 1.8);
  function deskPhone(t, ring, unread, sm, off) {
    const sc = ring ? '#cdf2df' : '#9fcabf', tx = ring ? '#143f39' : '#12332f';
    return `<g id="phone"${ring ? ' class="ringing"' : ''}>` + E(10, 10, 62, 82, '#6b3f28', 'opacity=".24"') + R(-48, -78, 96, 156, 18, '#44352e') + R(-44, -74, 88, 148, 15, '#6e564a') + R(-41, -71, 82, 142, 12, sc) + R(-13, -65, 26, 6, 3, '#44352e') + R(-33, -46, 66, 74, 9, ring ? '#98d0b9' : '#74a69a')
      + T(0, -27, 14, '公務手機', tx) + T(0, -2, 23, hhmm(t), tx) + T(0, 20, 15, ring ? '來電' : off ? '下班' : '值班中', tx) + R(-24, 40, 48, 14, 7, ring ? C.teal : '#5c9084') + R(-13, 62, 26, 3, 1, '#44352e')
      + (ring && unread > 0 ? E(40, -72, 18, 18, C.cream) + E(40, -72, 15.5, 15.5, C.terra) + T(40, -65, 20, unread > 99 ? '99' : unread, '#fff7e4') : '') + '</g>'
      + (ring ? L('M60 -34q11 14 9 32M-60 -40q-14 14 -12 34' + (sm ? '' : 'M76 -52q22 22 18 54M-76 -52q-22 22 -18 54'), '#ffe39a', 4.5) : '');
  }
  const stickies = (k, x, y, gap, s) => { // 陰影和字跡共用一份，只換紙色
    if (!k) return ''; const id = uid(), cs = ['#f6d57f', '#efb08c', '#b8d4bd', '#f3e0a8'];
    let o = `<defs><g id="${id}">${P('M22 14L14 22V14Z', '#000', 'opacity=".12"')}${L('M-14 -9H12M-14 1H14M-14 11H2', '#8a6a4a', 2.4)}</g></defs>`;
    for (let i = 0; i < k; i++) o += G(x + i * gap, y + (i % 2) * 3, s, P('M-20 -17H24V24H-20Z', '#8f5a3d', 'opacity=".25"') + P('M-22 -22H22V14L14 22H-22Z', cs[i % 4]) + `<use href="#${id}"/>`, [-5, 4, -2, 6][i % 4]);
    return o;
  };
  function desk(o) {
    o = o || {}; const clamp = (v, a, b) => Math.max(a, Math.min(b, Math.round(v || 0)));
    const t = Math.max(-180, Math.min(720, +o.t || 0)), notes = clamp(o.notes, 0, 8), cf = clamp(o.coffee, 0, 3), sn = clamp(o.snack, 0, 3), un = clamp(o.unread, 0, 999), ring = !!o.ring, sm = !!o.small;
    const W = sm ? 375 : 960, H = sm ? 300 : 340, ids = [uid(), uid(), uid(), uid(), uid()], day = Math.max(0, Math.min(1, (t - 600) / 90));
    const top = sm ? 88 : 102, lx = sm ? 330 : 860;
    let b = `<defs>${grad(ids[2], mix('#c58a63', '#dba877', day), mix('#cf9a6b', '#e8bd89', day))}${glow(ids[3], '#ffd993', .8 - day * .3)}</defs>`
      + R(0, 0, W, top, 0, mix('#c99a77', '#dfb68e', day)) + windowPane(sm ? 14 : 22, sm ? -2 : 0, sm ? 252 : 680, sm ? 70 : 82, t, ids) + frame(sm ? 14 : 22, 0, sm ? 252 : 680, sm ? 68 : 82)
      + R(0, top - 3, W, 3, 0, '#f0cb98') + R(0, top, W, H - top, 0, `url(#${ids[2]})`) + L([1, 2, 3].map(i => `M0 ${n(top + (H - top) * i / 4)}H${W}`).join(''), '#a56c4c', 1.6, 'opacity=".45"') + grain(0, top, W, H - top, '#8f5a3d', sm ? 8 : 9, 91) + grain(20, top + 5, W - 40, H - top, '#f3cb98', sm ? 4 : 5, 17)
      + E(sm ? 250 : 720, sm ? 150 : 170, sm ? 230 : 420, sm ? 150 : 190, `url(#${ids[3]})`) + R(0, H - 6, W, 6, 0, '#9a5a42');
    if (sm) b += G(lx, 58, .74, lamp()) + G(46, 126, .52, snackBox(sn), -6) + G(326, 158, .56, mug(cf)) + G(262, 128, .5, pad(), 5) + G(208, 212, .74, notebook(), -5) + G(68, 210, .84, deskPhone(t, ring, un, 1, o.off), -8) + stickies(notes, 146, 280, 29, .62);
    else b += G(lx, 72, 1.05, lamp()) + G(96, 172, .92, snackBox(sn), -7) + G(812, 262, .98, mug(cf)) + G(684, 188, .96, pad(), 6) + G(486, 220, 1.04, notebook(), -5) + G(276, 210, 1.0, deskPhone(t, ring, un, 0, o.off), -10) + stickies(notes, 420, 317, 46, .84);
    const cap = `值班室桌面，${hhmm(t)}。` + (ring ? `公務手機亮著，來電${un ? ' ' + un + ' 通' : ''}。` : '公務手機放在呼叫簿旁。');
    return svg(W, H, cap, b);
  }
  const home = () => desk({ t: -180, notes: 0, coffee: 3, snack: 3, unread: 0, ring: false });
  const homeSmall = () => desk({ t: -180, notes: 0, coffee: 3, snack: 3, unread: 0, ring: false, small: true });

  /* ---------- 移動 ---------- */
  function travel(place) {
    place = String(place || ''); const m = place.match(/(B?\d+)\s*(?:F|樓)/i), fl = m ? m[1].toUpperCase() : '';
    const bn = (m ? place.slice(0, m.index) : place).trim() || place, dept = m ? place.slice(m.index + m[0].length).trim() : '';
    const w = uid(), g = uid(), k = (fl ? parseInt(fl.replace('B', ''), 10) : 1);
    const fit = (s, max, big) => Math.min(big, Math.floor(max / Math.max(1, [...s].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 1 : .58), 0))));
    let b = `<defs>${grad(w, '#e6b98b', '#cf9b70')}${glow(g, '#ffdf98', .95)}</defs>` + R(0, 0, 640, 260, 0, '#f0dbb8') + R(0, 128, 640, 74, 0, '#dfc199') + R(0, 122, 640, 9, 0, '#b9805a') + R(0, 200, 640, 60, 0, '#d9b185') + R(0, 196, 640, 8, 0, '#a8714b') + L('M0 230H640M170 204L140 260M330 204L330 260M470 204L490 260', '#c79c70', 1.6)
      // 電梯
      + R(28, 48, 148, 152, 4, '#a8714b') + R(38, 58, 128, 142, 2, '#d9c6a4') + R(38, 58, 63, 142, 2, '#e4d3b2') + L('M102 58V200', C.edge, 3) + L('M58 70V190M122 70V190', '#f3e6c9', 7, 'opacity=".7"') + R(48, 6, 108, 38, 8, C.tealD) + (fl ? P('M66 17l9 14h-18Z', C.amber) + T(112, 36, 30, fl + 'F', '#ffe2a0') : T(102, 34, 24, /急診/.test(place) ? '急診' : '到達', '#ffe2a0')) + R(186, 112, 20, 40, 6, C.cream) + E(196, 123, 5, 5, C.amber) + E(196, 140, 5, 5, C.line)
      // 指示牌
      + R(224, 32, 196, dept ? 78 : 58, 8, '#6b3f28', 'opacity=".18"') + R(218, 26, 196, dept ? 78 : 58, 8, C.tealD) + R(224, 32, 184, dept ? 66 : 46, 5, 'none', 'stroke="#a9cdbf" stroke-width="1.6"') + T(316, dept ? 61 : 63, fit(bn, 170, 25), bn, C.cream) + (dept ? T(316, 88, fit(dept, 170, 18), dept, '#cfe6da', 'middle', 400) : '')
      + G(236, 176, .72, plant()) + R(276, 168, 136, 13, 5, C.terraL) + R(276, 179, 136, 5, 2, C.terra) + L('M290 184V208M398 184V208', C.edge, 7)
      // 門
      + E(520, 140, 170, 170, `url(#${g})`) + R(440, 24, 146, 178, 4, '#a8714b') + R(450, 34, 126, 168, 0, '#ffe7b0') + P('M450 34H500V202H450Z', '#fff2cc') + P('M476 34L576 34V202L476 214Z', `url(#${w})`) + P('M476 34L482 34V213L476 214Z', '#a8714b') + R(500, 52, 42, 54, 3, '#ffeebf') + L('M500 78H542', '#d9a96f', 2) + L('M492 124v24', C.edge, 6) + P('M450 202H476V214L420 260H350Z', '#ffe9b0', 'opacity=".75"');
    return svg(640, 260, (fl ? `電梯顯示 ${fl} 樓，` : '') + `指示牌寫著${bn}，門開了一點，裡面亮著燈。`, b);
  }

  /* ---------- 心電圖紙條 ---------- */
  function ecg(kind) {
    const id = uid(), k = kind === 'ste' ? 'ste' : 'sinus';
    return svg(300, 70, k === 'ste' ? '心電圖紙：ST 段高於基線。' : '心電圖紙：規則的波形，ST 段在基線上。', `<defs>${gridP(id, '#f4d3ba', '#e6b094')}</defs>` + R(0, 0, 300, 70, 3, '#fff4e2') + R(0, 0, 300, 70, 3, `url(#${id})`) + L(ecgPath(k, 0, 300, 48, 1.2), C.ink, 1.9));
  }

  return { desk, home, homeSmall, travel, bed, ecg, ids: Object.keys(S) };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = art;
