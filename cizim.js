// Çizimler: simgeler, portreler, bina ve şantiye. ChatGPT görseli varsa (img/liste.json) onun yerine geçer.
const GORSEL = {};
async function gorselYukle() {
  try { const l = await (await fetch('img/liste.json')).json();
    await Promise.all(l.map(ad => new Promise(r => { const im = new Image(); im.onload = () => { GORSEL[ad.split('.')[0]] = im; r(); }; im.onerror = r; im.src = 'img/' + ad; }))); } catch (e) {}
}
const IK = {
 harita:'<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z" fill="#BFD4F5"/><path d="M9 3l6 3v15l-6-3z" fill="#7FA6E8"/><path d="M15 9c2 0 3 1.400 3 3 0 2-3 5-3 5s-3-3-3-5c0-1.600 1-3 3-3z" fill="#FF6B1A"/>',
 santiye:'<path d="M5 22V4h3v18z" fill="#FF6B1A"/><path d="M2 5h19v2.500H2z" fill="#FF6B1A"/><path d="M17 7.500v5" stroke="#14213A" stroke-width="1"/><path d="M14.500 12.500h5v4h-5z" fill="#8C9BB5"/><path d="M11 22v-4h11v4z" fill="#14213A"/>',
 arsa:'<path d="M2 14l10-5 10 5-10 6z" fill="#B98A5A"/><path d="M2 14l10 6v2L2 16zM22 14l-10 6v2l10-6z" fill="#8A6238"/><path d="M11 3h1.500v12H11z" fill="#14213A"/><path d="M12.500 3h7l-2 2.500 2 2.500h-7z" fill="#FF6B1A"/>',
 malzeme:'<path d="M2 15h9v5H2zM12.500 15h9v5h-9zM7 9h9v5H7z" fill="#C6533A"/><path d="M2 15h9v1.500H2zM12.500 15h9v1.500h-9zM7 9h9v1.500H7z" fill="#E27A5C"/><path d="M4 4h16v2H4z" fill="#8C9BB5"/>',
 sirket:'<path d="M4 9h16v12H4z" fill="#1F55C9"/><path d="M4 9h16v3H4z" fill="#163F98"/><path d="M9 9V6h6v3h-2V7.500h-2V9z" fill="#14213A"/><path d="M10.500 13h3v3h-3z" fill="#FFC53D"/>',
 para:'<path d="M2 7h18v11H2z" fill="#2F9E5B"/><path d="M4 5h18v11h-1.500V6.500H4z" fill="#1F7A43"/><circle cx="11" cy="12.500" r="3" fill="#D8F3DF"/>',
 cimento:'<path d="M5 4h14l1.500 17h-17z" fill="#C9CDD6"/><path d="M5 4h14l.3 3H4.700z" fill="#9AA3B4"/><path d="M7.500 11h9v5h-9z" fill="#1F55C9"/>',
 demir:'<path d="M3 18L17 4M7 20L21 6M11 22L22 11" stroke="#5C6B86" stroke-width="2.600" stroke-linecap="round"/><path d="M3 18L17 4M7 20L21 6" stroke="#B4BFD3" stroke-width=".8" stroke-dasharray="1.500 1.500"/>',
 tugla:'<path d="M2 14h9.500v6H2zM12.500 14H22v6h-9.500zM7 7h10v6H7z" fill="#C6533A"/><g fill="#7E2E1E"><circle cx="5" cy="17" r="1"/><circle cx="8.500" cy="17" r="1"/><circle cx="15.500" cy="17" r="1"/><circle cx="19" cy="17" r="1"/><circle cx="10.300" cy="10" r="1"/><circle cx="13.700" cy="10" r="1"/></g>',
 ince:'<path d="M4 3h13v6H4z" fill="#FF6B1A"/><path d="M4 3h13v2H4z" fill="#FFA36B"/><path d="M17 5h4v7h-9v3" fill="none" stroke="#14213A" stroke-width="1.500"/><path d="M10.500 15h3v7h-3z" fill="#8A6238"/>',
 kazi:'<path d="M2 18h12v3H2z" fill="#14213A"/><path d="M4 11h7l2 6H3z" fill="#FFC53D"/><path d="M10 12l5-7 5 5" fill="none" stroke="#E09A00" stroke-width="2.200"/><path d="M18 10l4 1-1 4-4-1z" fill="#5C6B86"/>',
 kaba:'<path d="M3 14a9 9 0 0118 0z" fill="#FFC53D"/><path d="M10 4.500h4V14h-4z" fill="#E09A00"/><path d="M1.500 14h21v2.500h-21z" fill="#FFC53D"/>',
 kaya:'<path d="M2 20l4-9 5-3 6 2 5 10z" fill="#8C9BB5"/><path d="M6 11l5-3 2 6-5 6z" fill="#B4BFD3"/>',
 orta:'<path d="M2 8h20v13H2z" fill="#B98A5A"/><path d="M2 8h20v3H2z" fill="#8A6238"/><g fill="#6E4C2A"><circle cx="7" cy="15" r="1.200"/><circle cx="14" cy="17" r="1.200"/><circle cx="18" cy="14" r="1"/></g>',
 gevsek:'<path d="M2 12c3-3 5 2 8-1s6 2 12-1v11H2z" fill="#D9B77C"/><path d="M2 17c4-2 6 1 10-1s6 1 10 0v5H2z" fill="#5AA3D0"/>',
 gorev:'<path d="M4 3h16v19H4z" fill="#BFD4F5"/><path d="M8 1.500h8v4H8z" fill="#14213A"/><path d="M7.500 12l3 3 6-6" fill="none" stroke="#2F9E5B" stroke-width="2.400"/>',
 ayar:'<path d="M12 2l2 3 3.500-.8.8 3.500 3 2-1.800 2.800 1.300 3.300-3.400 1.200L16.500 21l-3.500-.8L12 22l-2-2.200-3.500 1L5.600 17 2 15.500l1.800-3L2 9.500l3.200-2L6 4l3.500 1z" fill="#8C9BB5"/><circle cx="12" cy="12" r="3.500" fill="#fff"/>',
 yildiz:'<path d="M12 2l3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21l1.400-7L2 9.300l7-.8z" fill="#FFC53D"/>',
 kilit:'<path d="M5 10h14v11H5z" fill="#5C6B86"/><path d="M8 10V7a4 4 0 018 0v3" fill="none" stroke="#5C6B86" stroke-width="2.400"/>',
 anahtar:'<circle cx="7.500" cy="8" r="5" fill="none" stroke="#FFC53D" stroke-width="3"/><path d="M11 11.500l9 9M16 16.500l3-3" stroke="#FFC53D" stroke-width="3"/>'
};
const ikon = (k, b = 24) => GORSEL['ikon_' + k] ? `<img src="${GORSEL['ikon_' + k].src}" width="${b}" height="${b}" alt="">` : `<svg width="${b}" height="${b}" viewBox="0 0 24 24" aria-hidden="true">${IK[k] || IK.gorev}</svg>`;
// portreler
const YUZ = {
 usta:['#D9A07A','#5b4636','<path d="M18 30a22 22 0 0144 0z" fill="#FFC53D"/><path d="M36 9h8v21h-8z" fill="#E09A00"/><path d="M14 29h52v5H14z" fill="#FFC53D"/>','#FF6B1A','<path d="M30 52q10-6 20 0q-10 3-20 0z" fill="#5b4636"/>'],
 denetci:['#E8B896','#2b2b33','<path d="M18 34a22 22 0 0144 0l-4-2q-18-12-36 0z" fill="#2b2b33"/><g fill="none" stroke="#14213A" stroke-width="2.200"><circle cx="31" cy="42" r="6"/><circle cx="49" cy="42" r="6"/><path d="M37 42h6"/></g>','#1F55C9',''],
 komsu:['#EBC0A0','#8C8C94','<path d="M16 44a24 26 0 0148 0q-4-16-14-18-12 6-20 0-10 3-14 18z" fill="#B9BAC4"/><circle cx="40" cy="13" r="8" fill="#B9BAC4"/>','#A64D79',''],
 satici:['#D9A07A','#1d1d22','<path d="M18 36a22 22 0 0144 0q-6-10-22-9-16-1-22 9z" fill="#1d1d22"/>','#3A3F4E','<path d="M36 64h8l-4 14z" fill="#C6533A"/>'],
 sahip:['#EBC0A0','#8C5A3C','<path d="M14 58a26 34 0 0152 0l-8 4q2-30-18-30t-18 30z" fill="#2F7D8C"/>','#2F7D8C',''],
 rakip:['#E0AC88','#3a2a20','<path d="M18 36a22 24 0 0144 0q-2-8-10-10-14 4-26 0-6 3-8 10z" fill="#3a2a20"/>','#8E2F5C','<path d="M26 54q14 14 28 0v6q-14 12-28 0z" fill="#3a2a20"/>']
};
const portre = k => { if (GORSEL['kisi_' + k]) return `<img class="portre" src="${GORSEL['kisi_' + k].src}" alt="">`; const y = YUZ[k] || YUZ.usta;
 return `<svg class="portre" viewBox="0 0 80 88" aria-hidden="true"><path d="M6 88q2-24 34-24t34 24z" fill="${y[3]}"/><path d="M32 54h16v14q-8 7-16 0z" fill="${y[0]}"/><ellipse cx="40" cy="42" rx="19" ry="22" fill="${y[0]}"/><path d="M40 20a19 22 0 010 44z" fill="#00000012"/><circle cx="32" cy="42" r="2.200" fill="#14213A"/><circle cx="48" cy="42" r="2.200" fill="#14213A"/><path d="M27 36q5-3 9 0M44 36q5-3 9 0" stroke="${y[1]}" stroke-width="2.200" fill="none"/><path d="M40 43q-4 7 1 7" stroke="#0003" stroke-width="1.800" fill="none"/><path d="M34 56q6 3 12 0" stroke="#8A3B2A" stroke-width="2" fill="none"/>${y[4]}${y[2]}</svg>`; };
const karis = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join()})`; };
const RENK = { apartman:['#E7C9A0','#C99A68','#A6543C'], butik:['#DDE3EA','#A9B5C4','#3C4B66'], site:['#F0E4D2','#CDB594','#4F8A5B'], ofis:['#9CC3E6','#5E8FC0','#2E4D7A'], rezidans:['#B9D3E8','#6F9AC2','#24406B'], karma:['#F2D7B8','#D09A66','#1F55C9'] };
// haritadaki bina: arsa dikdörtgeninden yükselen blok
const ASAMA_GORSEL = p => { const k = p.ai >= p.as.length ? 'bitti' : p.as[p.ai]; return { yikim: 'saha_eski', ruhsat: 'saha_malzeme', hafriyat: 'saha_cukur', temel: 'saha_temel', kaba: p.p < .45 ? 'saha_kaba1' : 'saha_kaba2', ince: 'saha_ince', iskan: 'saha_ince', bitti: 'bina_' + p.tip }[k]; };
// Haritadaki arsa: önce eşkenar dörtgen taban, sonra tam ortasına bina. T: tabanın ekrandaki genişliği. Çizimin yüksekliğini döndürür.
const TABAN_EN = { saha_cukur: .8, saha_temel: .74, saha_kaba1: .58, saha_kaba2: .53, saha_ince: .53, saha_eski: .52, bina_apartman: .54, bina_butik: .54, bina_site: 1, bina_ofis: .54, bina_rezidans: .4, bina_karma: .86, bina_avm_k: .84, bina_avm_s: .86, bina_avm_d: 1.02, bina_avm_r: .8 };
function tabanKoy(c, ad, x, y, T) { const im = GORSEL['taban_' + ad]; if (!im) return 0; const h = T * im.height / im.width; c.drawImage(im, x - T / 2, y + T * .315 - h, T, h); return T * .3; }
// Kazı çukuru yere gömülü çizilir: görselin yalnızca ağız kısmı, şantiye bariyerlerinin içindeki toprağa kırpılarak konur.
// AGIZ: görseldeki ağzın köşeleri (üst, sağ, alt, sol), görselin kendi pikseliyle.
const AGIZ = { saha_cukur: [[190, 6], [377, 100], [190, 214], [5, 100]] };
function cukurKoy(c, ad, x, y, T) { const im = GORSEL[ad], q = AGIZ[ad], k = T * .72 / (q[1][0] - q[3][0]) * (im.width / 381), cx = (q[1][0] + q[3][0]) / 2, cy = (q[0][1] + q[2][1]) / 2, ox = x - cx * k, oy = y + T * .014 - cy * k, n = im.width / 381;
 c.save(); c.beginPath(); q.forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](ox + a * n * k / n, oy + b * n * k / n)); c.closePath(); c.clip(); c.drawImage(im, ox, oy, im.width * k / n, im.height * k / n);
 // ağzın kenarı: içe düşen hafif gölge, çukurun derinliğini belli eder
 c.lineWidth = Math.max(1, T * .012); c.strokeStyle = '#3B241466'; c.stroke(); c.restore(); return y - (oy + q[0][1] * k); }
function sahaKoy(c, ad, x, y, T) { const im = GORSEL[ad]; if (!im) return 0; if (AGIZ[ad]) return cukurKoy(c, ad, x, y, T); const g = T * (TABAN_EN[ad] || .6), h = g * im.height / im.width, alt = y + g * .285; if (!['saha_cukur', 'saha_temel', 'bina_site'].includes(ad)) { c.fillStyle = '#14213A33'; c.beginPath(); c.moveTo(x - g * .48, alt - g * .27); c.lineTo(x, alt); c.lineTo(x + g * .74, alt - g * .34); c.lineTo(x + g * .3, alt - g * .6); c.fill(); } c.drawImage(im, x - g / 2, alt - h, g, h); return h - g * .285; }
function binaCiz(c, m, kose, kat, topKat, tip, s, insaat, renk) {
  const img = GORSEL['bina_' + tip];
  if (img && !insaat) { const g = Math.hypot(kose[1][0] - kose[0][0], kose[1][1] - kose[0][1]) * 1.9, h = g * img.height / img.width, y = Math.max(...kose.map(k => k[1])); c.drawImage(img, m[0] - g / 2, y - h + g * .06, g, h); return; }
  if (kat < .05) return;
  const R = renk ? [karis(renk, '#FFFFFF', .62), karis(renk, '#FFFFFF', .35), renk] : RENK[tip], H = kat * 3.2 * s * .85, ust = kose.map(k => [k[0], k[1] - H]);
  const yuz = [0, 1, 2, 3].map(i => [i, (i + 1) % 4]).filter(([a, b]) => kose[a][0] > kose[b][0]);
  c.fillStyle = '#14213A30'; c.beginPath(); kose.forEach((k, i) => c[i ? 'lineTo' : 'moveTo'](k[0] + H * .35, k[1] + H * .1)); c.fill();
  yuz.forEach(([a, b]) => { const A = kose[a], B = kose[b], egim = Math.abs((B[1] - A[1]) / (B[0] - A[0] || 1)), g = Math.hypot(B[0] - A[0], B[1] - A[1]);
    c.fillStyle = insaat ? (A[1] > B[1] ? '#A9AFBA' : '#8D94A3') : (A[1] > B[1] ? R[0] : R[1]); c.beginPath(); c.moveTo(...A); c.lineTo(...B); c.lineTo(B[0], B[1] - H); c.lineTo(A[0], A[1] - H); c.fill();
    const kh = H / kat; if (kh > 4) { const n = Math.max(2, Math.round(g / (kh * 1.15))); c.fillStyle = insaat ? '#4B5366' : '#2F5E8ECC';
      for (let k = 0; k < Math.floor(kat); k++) for (let j = 0; j < n; j++) { const t0 = (j + .24) / n, t1 = (j + .76) / n, y0 = k * kh + kh * .28, y1 = k * kh + kh * .8; c.beginPath();
        c.moveTo(A[0] + (B[0] - A[0]) * t0, A[1] + (B[1] - A[1]) * t0 - y0); c.lineTo(A[0] + (B[0] - A[0]) * t1, A[1] + (B[1] - A[1]) * t1 - y0); c.lineTo(A[0] + (B[0] - A[0]) * t1, A[1] + (B[1] - A[1]) * t1 - y1); c.lineTo(A[0] + (B[0] - A[0]) * t0, A[1] + (B[1] - A[1]) * t0 - y1); c.fill(); } } });
  c.fillStyle = insaat ? '#C4C9D2' : karis(R[2], '#FFFFFF', .12); c.beginPath(); ust.forEach((k, i) => c[i ? 'lineTo' : 'moveTo'](...k)); c.fill();
  c.strokeStyle = '#FFFFFF90'; c.lineWidth = Math.max(.6, s * .25); c.stroke();
}
function vincCiz(c, x, y, s, t, yuk) { const h = yuk * s, k = 26 * s, a = Math.cos(t * .4); c.strokeStyle = '#FF6B1A'; c.lineWidth = Math.max(1.5, s * 1.1); c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.moveTo(x - k * .35 * a, y - h); c.lineTo(x + k * a, y - h); c.stroke(); c.lineWidth = Math.max(.7, s * .3); c.strokeStyle = '#14213A'; c.beginPath(); c.moveTo(x + k * .75 * a, y - h); c.lineTo(x + k * .75 * a, y - h * .6); c.stroke(); c.fillStyle = '#14213A'; c.fillRect(x - k * .35 * a - 2 * s, y - h - s, 4 * s, 4 * s); }
// ChatGPT sahneleri: aynı sokak, aynı ışık, arsanın içinde inşaatın her hâli. Gerektiğinde tek tek yüklenir.
const SAHNE = {}, sahneAl = ad => { let s = SAHNE[ad]; if (!s) { s = SAHNE[ad] = new Image(); s.onload = () => s.hazir = 1; s.src = 'img/sh_' + ad + '.jpg'; } return s.hazir ? s : null; };
const yumusak = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
// aşama ve ilerlemeden [alttaki sahne, üste gelen sahne, yükselme oranı]
function sahneSec(p, asama) { const b = 'b_' + p.tip, o = p.p || 0, k = (x, y, a, z) => [x, y, yumusak((o - a) / (z - a))];
  return { yikim: k('eski', 'bos', .15, 1), ruhsat: ['bos', 'bos', 1], hafriyat: k('bos', 'cukur', 0, .6), temel: k('cukur', 'temel', .05, .75), kaba: o < .42 ? k('temel', 'kaba1', 0, .42) : k('kaba1', 'kaba2', .42, 1), ince: k('kaba2', 'ince', 0, .7), iskan: k('ince', b, 0, 1), bitti: [b, b, 1] }[asama]; }
let sahneTuval;
function sahneGorsel(c, W, H, p, zemin, asama, mevsim, t) {
  const [a, b, o] = sahneSec(p, asama), A = sahneAl(a), B = sahneAl(b), ciz = (k, im) => { const z = Math.max(W / im.width, H / im.height); k.drawImage(im, (W - im.width * z) / 2, H - im.height * z, im.width * z, im.height * z); };
  if (!A && !B) { if (GORSEL.manzara) ciz(c, GORSEL.manzara); return; }
  ciz(c, o >= 1 && B ? B : A || B);
  if (A && B && a !== b && o > 0 && o < 1) { // yeni hâl yerden yukarı doğru belirir
    const d = c.getTransform().a, v = sahneTuval ||= document.createElement('canvas'); v.width = W * d; v.height = H * d; const k = v.getContext('2d'); k.setTransform(d, 0, 0, d, 0, 0); ciz(k, B);
    const ust = H * (.98 - o * 1.05), g = k.createLinearGradient(0, ust - H * .1, 0, ust + H * .04); g.addColorStop(0, '#0000'); g.addColorStop(1, '#000'); k.globalCompositeOperation = 'destination-in'; k.fillStyle = g; k.fillRect(0, 0, W, H); c.drawImage(v, 0, 0, W, H); }
  const rk = { 'Kış': '#D5E2F055', 'Sonbahar': '#F2A65A22' }[mevsim]; if (rk) { c.fillStyle = rk; c.fillRect(0, 0, W, H); }
  if (mevsim === 'Kış') { c.fillStyle = '#FFFFFFE0'; for (let i = 0; i < 60; i++) { c.beginPath(); c.arc((i * 53 + Math.sin(t * .7 + i) * 12 + W) % W, (i * 37 + t * (14 + i % 5 * 4)) % H, 1.5 + i % 3 * .7, 0, 7); c.fill(); } }
}
// şantiye kesiti: her pencere bir dairedir
function santiyeCiz(c, W, H, p, zemin, asama, mevsim, t) {
  if (GORSEL.saha_kaba1) return sahneGorsel(c, W, H, p, zemin, asama, mevsim, t);
  const gok = { 'Kış':['#A9BDD6','#E3EAF2'], 'İlkbahar':['#7DB8E8','#DDF0FA'], 'Yaz':['#4FA3E3','#D6EEFB'], 'Sonbahar':['#8FA9CF','#F6DFC6'] }[mevsim], yer = H * .74;
  let g = c.createLinearGradient(0, 0, 0, yer); g.addColorStop(0, gok[0]); g.addColorStop(1, gok[1]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const ar = GORSEL.manzara; if (ar) { const o = Math.max(W / ar.width, yer / ar.height); c.drawImage(ar, (W - ar.width * o) / 2, yer - ar.height * o, ar.width * o, ar.height * o); const rk = { 'Kış': '#E3EAF28C', 'Sonbahar': '#F2A65A30', 'İlkbahar': '#FFFFFF30', 'Yaz': '#FFFFFF1C' }[mevsim]; c.fillStyle = rk; c.fillRect(0, 0, W, yer); }
  else { for (const [r, y, n] of [['#FFFFFF55', .42, 11], ['#5E7FA855', .3, 15]]) { c.fillStyle = r; for (let i = 0; i < n; i++) { const b = W / n, q = Math.abs(Math.sin(i * 12.9 + n)); c.fillRect(i * b, yer - yer * y * (.4 + q * .6), b * (.65 + q * .25), yer); } }
    c.fillStyle = '#4A688F66'; c.beginPath(); c.ellipse(W * .82, yer, W * .085, yer * .17, 0, Math.PI, 0); c.fill(); for (const x of [.72, .92]) c.fillRect(W * x - 1.500, yer * .6, 3, yer * .4); }
  const zr = [['#8C9BB5','#74839E'], ['#A87B4E','#8A6238'], ['#D2B27A','#5AA3D0']][zemin]; c.fillStyle = zr[0]; c.fillRect(0, yer, W, H); c.fillStyle = zr[1]; if (zemin === 2) c.fillRect(0, yer + (H - yer) * .62, W, H); else for (let i = 0; i < 26; i++) { const q = Math.abs(Math.sin(i * 7.3)), r = Math.abs(Math.sin(i * 3.1)); c.beginPath(); c.ellipse(q * W, yer + 8 + r * (H - yer - 10), zemin ? 2.500 : 9, zemin ? 2 : 4, q, 0, 7); c.fill(); }
  c.fillStyle = '#5E9E55'; c.fillRect(0, yer - 3, W, 5);
  const sut = Math.max(2, Math.ceil(p.n / p.kat)), bl = Math.min(3, Math.max(1, Math.ceil(sut / 7))), kh = Math.min(26, (yer - 46) / p.kat), gen = Math.min(W * .7, Math.max(110, sut * Math.min(30, kh * 1.5))), x0 = (W - gen) / 2, sira = p.as.indexOf(asama), oran = k => { const i = p.as.indexOf(k); return asama === 'bitti' || sira > i ? 1 : sira === i ? p.p : 0; };
  const kz = oran('hafriyat'), tm = oran('temel'), kb = oran('kaba') * p.kat, ic = oran('ince'), R = RENK[p.tip];
  if (p.as[0] === 'yikim' && oran('yikim') < 1) { const q = 1 - oran('yikim'); c.fillStyle = '#B7A48E'; c.fillRect(x0, yer - 80 * q, gen, 80 * q); c.fillStyle = '#6B5B4B'; for (let i = 0; i < 6; i++) for (let j = 0; j < Math.floor(4 * q); j++) c.fillRect(x0 + (i + .25) * gen / 6, yer - 18 - j * 19, gen / 14, 11); }
  const cd = 24 * kz; if (kz) { c.fillStyle = '#4A3826'; c.fillRect(x0 - 8, yer - 1, gen + 16, cd); }
  if (tm) { c.fillStyle = '#C4C9D2'; c.fillRect(x0 - 4, yer + cd - 10 * tm, (gen + 8), 10 * tm); if (p.temel === 2) { const n = 9; for (let i = 0; i < n; i++) c.fillRect(x0 + (i + .35) * gen / n, yer + cd, gen / n * .28, (H - yer - cd) * .9 * tm); } if (p.temel === 0) { c.fillStyle = '#4A3826'; for (let i = 0; i < 5; i++) c.fillRect(x0 + (i + .6) * gen / 5, yer + cd - 10 * tm, gen / 9, 10 * tm); } if (tm > .99) { c.fillStyle = '#8D94A3'; c.fillRect(x0, yer - 1, gen, cd - 9); } }
  if (kb > 0) { const bw = (gen - (bl - 1) * 10) / bl, ss = Math.ceil(sut / bl); let no = 0;
    for (let k = 0; k < p.kat; k++) for (let b = 0; b < bl; b++) { const x = x0 + b * (bw + 10), y = yer - (k + 1) * kh; const o = Math.max(0, Math.min(1, kb - k)); if (!o) continue;
      c.fillStyle = '#A9AFBA'; c.fillRect(x, y + kh * (1 - o), bw, kh * o); if (ic * p.kat > k) { c.fillStyle = k % 2 ? R[0] : karis(R[0], R[1], .25); c.fillRect(x, y, bw, kh); } c.fillStyle = '#FFFFFF66'; c.fillRect(x, y, bw, 1.500);
      for (let j = 0; j < ss; j++) { const d = no++; const px = x + (j + .16) * bw / ss, pw = bw / ss * .68; if (d >= p.n) { c.fillStyle = '#4B536644'; } else c.fillStyle = ic * p.kat <= k ? '#4B5366' : d < p.sahipN ? '#8E5BC4' : d < p.sahipN + p.satilan ? '#FFC53D' : d < p.sahipN + p.satilan + p.kira ? '#35B06A' : '#4F86BF'; if (o > .9) c.fillRect(px, y + kh * .25, pw, kh * .55); } }
    if (asama === 'bitti') { c.fillStyle = R[2]; for (let b = 0; b < bl; b++) c.fillRect(x0 + b * (bw + 10) - 3, yer - p.kat * kh - 5, bw + 6, 6); } }
  if (['temel', 'kaba', 'ince'].includes(asama)) vincCiz(c, x0 - 22, yer, 1.600, p.bekle ? 1 : t, (Math.min(yer - 18, p.kat * kh + 34)) / 1.600);
  if (asama !== 'bitti') { for (let i = 0; i < W / 24; i++) { c.fillStyle = i % 2 ? '#FF6B1A' : '#FFFFFF'; c.fillRect(i * 24, yer - 9, 24, 7); } }
  else if (GORSEL.saha_agac) { const im = GORSEL.saha_agac, h = Math.min(74, yer * .42), g = h * im.width / im.height; c.drawImage(im, Math.max(2, x0 - g - 8), yer - h + 3, g, h); c.drawImage(im, Math.min(W - g - 2, x0 + gen + 8), yer - h + 3, g, h); } else { for (const x of [.07, .16, .86, .95]) { c.fillStyle = '#7A5230'; c.fillRect(W * x - 2, yer - 18, 4, 16); c.fillStyle = '#4F8A5B'; c.beginPath(); c.arc(W * x, yer - 25, 12, 0, 7); c.fill(); } }
  if (mevsim === 'Kış') { c.fillStyle = '#FFFFFFCC'; for (let i = 0; i < 34; i++) c.fillRect((i * 53 + Math.sin(t + i) * 9) % W, (i * 37 + t * 16) % yer, 2.500, 2.500); }
}
