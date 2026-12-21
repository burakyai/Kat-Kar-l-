// AVM ekranları: üstten kat krokisi, dükkân ve marka teklifleri, güvenlik firması, malzeme ihalesi, AVM paketi. bildirim.js'ten önce yüklenir.
Object.defineProperty(K.Oyun.prototype, 'avmIzin', { get() { return CU.sahip(CZ, 'avmP'); }, configurable: true });
const AVK = () => tut.avk || 0;
const logo = (k, b = 40) => { const m = K.MK[k]; if (!m) return ''; return GORSEL['logo_' + k] ? `<img class="lg" src="${GORSEL['logo_' + k].src}" width="${b}" height="${b}" alt="">` : `<span class="lg yz" style="width:${b}px;height:${b}px;background:${m.c};font-size:${Math.round(b * .34)}px">${m.ad.split(' ').map(x => x[0]).join('').slice(0, 2)}</span>`; };
const firmaLogo = (ad, b = 48) => GORSEL['logo_' + ad] ? `<img class="lg" src="${GORSEL['logo_' + ad].src}" width="${b}" height="${b}" alt="">` : ikon('a_guv', b);
const katAd = k => k ? `${k}. kat` : 'Zemin kat';
const DURUM = ['Boş', 'Kirada', 'Satıldı', 'Arsa sahibinin'];
const gunYaz = g => g >= 360 ? `${Math.floor(g / 360)} yıl${g % 360 >= 30 ? ' ' + Math.floor(g % 360 / 30) + ' ay' : ''}` : g >= 30 ? `${Math.floor(g / 30)} ay` : `${Math.max(0, Math.ceil(g))} gün`;

// ——— kroki: katın dükkânları atriyumun çevresine dizilir, çapa mağazalar iki uçta
function krokiYerlesim(p, k) {
  const W = 360, H = 250, D = 62, Y = 72, l = p.dk.map((d, j) => ({ d, j })).filter(x => x.d.k === k), cap = l.filter(x => x.d.t === 'c'), dig = l.filter(x => x.d.t !== 'c'), r = [];
  const sol = cap[0], sag = cap[1], x0 = sol ? Y : 0, x1 = sag ? W - Y : W;
  if (sol) r.push({ ...sol, x: 0, y: 0, w: Y, h: H }); if (sag) r.push({ ...sag, x: W - Y, y: 0, w: Y, h: H });
  // üst ve alt sıra: alanı dengeleyerek iki sıraya böl, kenar sütunu boşsa oraya da dükkân koy
  const yanlar = []; if (!sol) yanlar.push({ x: 0, y: D, w: Y, h: H - 2 * D, dik: 1 }); if (!sag) yanlar.push({ x: W - Y, y: D, w: Y, h: H - 2 * D, dik: 1 });
  const ser = [{ x: x0, y: 0, w: x1 - x0, h: D, l: [], t: 0 }, { x: x0, y: H - D, w: x1 - x0, h: D, l: [], t: 0 }, ...yanlar.map(s => ({ ...s, l: [], t: 0 }))];
  const top = dig.reduce((t, x) => t + x.d.a, 0), uz = ser.reduce((t, s) => t + (s.dik ? s.h : s.w), 0);
  // yemek dükkânları üst ve alt sıraya yarı yarıya, mağazalar en boş kenara
  const ym = dig.filter(x => x.d.t === 'y'), dg = dig.filter(x => x.d.t !== 'y'); ym.forEach((x, n) => { const s = ser[n % 2]; s.l.push(x); s.t += x.d.a * 1.6; });
  for (const x of [...dg].sort((a, b) => b.d.a - a.d.a)) { const s = ser.reduce((m, s) => (s.t / (s.dik ? s.h : s.w)) < (m.t / (m.dik ? m.h : m.w)) ? s : m); s.l.push(x); s.t += x.d.a; }
  for (const s of ser) s.t = s.l.reduce((t, x) => t + x.d.a * (x.d.t === 'y' ? 1.6 : 1), 0);
  for (const s of ser) { s.l.sort((a, b) => a.j - b.j); let o = 0; for (const x of s.l) { const g = (s.dik ? s.h : s.w) * x.d.a * (x.d.t === 'y' ? 1.6 : 1) / (s.t || 1); r.push(s.dik ? { ...x, x: s.x, y: s.y + o, w: s.w, h: g } : { ...x, x: s.x + o, y: s.y, w: g, h: s.h }); o += g; } }
  return { W, H, D, Y, x0, x1, r, top, uz };
}
function kroki(i) {
  const p = S.proje[i], k = Math.min(AVK(), K.TIP[p.tip].kk - 1), L = krokiYerlesim(p, k), { W, H, D, Y } = L, yemek = p.dk.some(d => d.k === k && d.t === 'y'), sec = tut.dk;
  const ax = Y + 26, ay = D + 22, aw = W - 2 * Y - 52, ah = H - 2 * D - 44;
  let s = `<div class="krkk"><svg class="krk" viewBox="-6 -6 ${W + 12} ${H + 12}" role="img" aria-label="${katAd(k)} krokisi">
  <rect x="-4" y="-4" width="${W + 8}" height="${H + 8}" rx="10" fill="#E9E4DA" stroke="#14213A" stroke-width="2"/><rect x="${Y}" y="${D}" width="${W - 2 * Y}" height="${H - 2 * D}" fill="#FBFAF7"/>
  <rect x="${ax}" y="${ay}" width="${aw}" height="${ah}" rx="${ah / 2}" fill="${yemek ? '#FDF3E3' : '#D7E9F7'}" stroke="#9DB8D1" stroke-dasharray="${yemek ? '0' : '5 4'}"/>`;
  if (yemek) for (let a = 0; a < 14; a++) { const cx = ax + 22 + (a % 7) * (aw - 44) / 6, cy = ay + ah * (a < 7 ? .32 : .7); s += `<circle cx="${cx}" cy="${cy}" r="6" fill="#fff" stroke="#C9A97C"/><circle cx="${cx}" cy="${cy}" r="2" fill="#C9A97C"/>`; }
  else s += `<text x="${W / 2}" y="${H / 2 + 4}" text-anchor="middle" font-size="11" fill="#5B7A99" font-weight="600">GALERİ BOŞLUĞU</text>`;
  // yürüyen merdiven ve asansör
  s += `<g transform="translate(${ax + aw / 2 - 30},${ay + (yemek ? ah / 2 - 7 : ah - 18)})"><rect width="22" height="14" rx="2" fill="#B8C3D1"/><path d="M3 11 L19 3" stroke="#fff" stroke-width="2"/><rect x="38" width="22" height="14" rx="2" fill="#B8C3D1"/><path d="M41 3 L57 11" stroke="#fff" stroke-width="2"/></g>`;
  if (k === 0) s += `<g fill="#1F7A43"><path d="M${W / 2 - 14} ${H + 5} h28 l-14 -9z"/></g><text x="${W / 2}" y="${H + 4}" text-anchor="middle" font-size="0">Ana giriş</text>`;
  for (const x of L.r) { const d = x.d, m = d.m && K.MK[d.m], ben = d.d === 0 || d.d === 1, renk = d.d === 3 ? '#E7DCF3' : d.d === 2 ? '#C9CED8' : m ? m.c + '33' : '#FFFFFF', kenar = sec === x.j ? '#FF6B1A' : '#14213A';
    s += `<g class="dk" data-a="dukkan" data-v="${x.j}" tabindex="0" role="button" aria-label="${O.dukkanAd(p, x.j)} ${DURUM[d.d]}${m ? ' ' + m.ad : ''}"><rect x="${x.x + 1}" y="${x.y + 1}" width="${Math.max(1, x.w - 2)}" height="${Math.max(1, x.h - 2)}" rx="3" fill="${renk}" stroke="${kenar}" stroke-width="${sec === x.j ? 3 : 1.2}" ${d.d === 0 ? 'stroke-dasharray="4 3"' : ''}/>`;
    const b = Math.min(x.w, x.h) - 8, cx = x.x + x.w / 2, cy = x.y + x.h / 2;
    if (m && b > 12) { const im = GORSEL['logo_' + d.m]; s += im ? `<image href="${im.src}" x="${cx - b / 2}" y="${cy - b / 2 - (x.h > 40 ? 5 : 0)}" width="${b}" height="${b}" preserveAspectRatio="xMidYMid meet"/>` : `<rect x="${cx - b / 2}" y="${cy - b / 2}" width="${b}" height="${b}" rx="${b / 5}" fill="${m.c}"/><text x="${cx}" y="${cy + b * .13}" text-anchor="middle" font-size="${b * .36}" fill="#fff" font-weight="700">${m.ad.split(' ').map(z => z[0]).join('').slice(0, 2)}</text>`; }
    else if (d.d === 3 && b > 10) s += `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="${Math.min(11, x.w / 4)}" fill="#6A3FA0" font-weight="700">SAHİP</text>`;
    else if (d.d === 0 && b > 10) s += `<text x="${cx}" y="${cy + 6}" text-anchor="middle" font-size="${Math.min(18, b * .6)}" fill="#1F55C9" font-weight="700">+</text>`;
    if (x.h > 40 && x.w > 30) s += `<text x="${cx}" y="${x.y + x.h - 5}" text-anchor="middle" font-size="8.5" fill="#14213A" opacity=".75">${d.a} m²</text>`;
    s += '</g>'; }
  return s + '</svg></div>';
}
const avmOzet = p => oz([['Doluluk', D(() => '%' + Math.round(O.avmDoluluk(p) * 100))], ['Popülerlik', D(() => Math.round(p.pop) + ' / 100')], ['Günlük ziyaretçi', D(() => O.avmZiyaret(p).toLocaleString('tr'))], ['Aylık kira', D(() => tl(O.avmKiraAy(p)))], ['Aylık gider', D(() => tl(O.avmGiderAy(p)))], ['Güvenlik', D(() => p.guv == null ? 'Yok' : K.GUV[p.guv].ad.split(' ')[0])]]);
const avmMini = p => `<div class="krkm">${ikon('m_avm', 54)}<div><b>${p.dk.length} dükkân, ${p.gla.toLocaleString('tr')} m² kiralanabilir alan</b><small>${K.TIP[p.tip].kk} kat. AVM açılınca dükkânları markalara kiralar ya da satarsın.</small></div></div>`;

EKRAN.avm = i => { const p = S.proje[i], a = O.arsa[i], T = K.TIP[p.tip], k = Math.min(AVK(), T.kk - 1), bos = p.dk.filter(d => d.d === 0).length;
  return { b: T.ad, a: `${a.mah}, ${O.ilce[a.d]}`, im: () => JSON.stringify([AVK(), tut.dk, p.dk.map(d => d.d + (d.m || '')), p.guv, p.hasar]),
    h: `<canvas class="sah" id="sah"></canvas><div class="avb"><div><b>${D(() => '%' + Math.round(O.avmDoluluk(p) * 100))}</b> dolu<small>${p.dk.filter(d => d.m).length} marka, ${O.avmCesit(p)} kategori</small></div></div>
    ${p.hasar ? '<p class="uy k">Depremde hasar aldı. Onarılana kadar kira gelmez, yeni kiracı alınmaz.</p>' : ''}
    <div class="sec katlar" style="grid-template-columns:repeat(${T.kk},minmax(0,1fr))">${Array.from({ length: T.kk }, (_, j) => `<button data-a="avk" data-v="${j}" aria-pressed="${j === k}">${katAd(j)}<small>${p.dk.filter(d => d.k === j && d.d === 0).length} boş</small></button>`).join('')}</div>
    ${kroki(i)}<div class="leg"><span><i style="background:#fff;border:1px dashed #14213A"></i>Boş, dokun</span><span><i style="background:#FFC53D"></i>Kirada, logolu</span><span><i style="background:#C9CED8"></i>Satıldı</span><span><i style="background:#E7DCF3"></i>Arsa sahibinin</span></div>
    ${avmOzet(p)}
    <div class="iki"><button class="ana" data-a="avmdoldur" ${bos && !p.hasar ? '' : 'disabled'}>Boşları en iyi tekliflerle doldur</button><button class="mavi" data-a="avmguv">${ikon('a_guv', 26)} Güvenlik</button></div>
    ${p.n ? `<button data-a="avmkonut">Rezidans daireleri · ${O.bosDaire(p)} boş</button>` : ''}
    ${p.hasar ? `<button class="ana tam" data-a="onar" data-v="${p.i}">Onar · ${tl(O.onarBedel(p))}</button>` : ''}
    <p class="mut">Kiracı sözleşmesi bitince popülerlik yüksekse yeniler, düşükse ayrılır. Güvenlik firması yoksa hırsızlık olur, markalar kaçar.</p>`, son: () => sahne(() => ({ p, z: a.zemin, as: 'bitti' })) }; };

EKRAN.dukkan = j => { const i = tut.avm, p = S.proje[i], d = p.dk[j], m = d.m && K.MK[d.m], ad = O.dukkanAd(p, j), ben = d.d === 0 || d.d === 1;
  const tek = d.d === 0 && !p.hasar ? O.dukkanTeklif(i, j) : [], tip = d.t === 'c' ? `Çapa mağaza (${K.KAT_AVM[d.cp].toLowerCase()})` : d.t === 'y' ? 'Yemek katı' : 'Mağaza';
  return { b: `Dükkân ${ad}`, a: `${katAd(d.k)} · ${d.a} m² · ${tip}`, im: () => JSON.stringify([d, tut.sa, tut.th]),
    h: `<button data-a="avmdon">‹ Krokiye dön</button>${oz([['Alan', d.a + ' m²'], ['Durum', DURUM[d.d]], ['Değeri', tl(O.dukkanDeger(p, j))]])}
    ${m ? `<div class="mrk">${logo(d.m, 64)}<div><h3>${m.ad}</h3><small>${K.KAT_AVM[m.kat]}${d.d === 1 ? ` · ayda ${tl(d.r)} · ${gunYaz(d.b - S.gun)} kaldı` : d.d === 2 ? ' · dükkânın yeni sahibine kira öder' : ''}</small></div></div>` : ''}
    ${d.d === 0 ? (p.hasar ? '<p class="uy k">AVM onarılmadan yeni kiracı gelmez.</p>' : tek.length ? `<h3 class="bsl">Marka teklifleri</h3><div class="lis tek">${tek.map(t => { const q = K.MK[t.m]; return `<div class="mrk">${logo(t.m, 52)}<div><h3>${q.ad}</h3><small>${K.KAT_AVM[q.kat]} · ${'★'.repeat(q.q)}${'☆'.repeat(3 - q.q)}<br>Ayda <b>${tl(t.r)}</b> · ${gunYaz(t.g)} sözleşme</small></div><button class="ana" data-a="kirala" data-v="${t.m}">Kirala</button></div>`; }).join('')}</div><p class="mut">Teklifler ${gunYaz(p.tk[j].g - S.gun)} sonra yenilenir. Popülerlik arttıkça daha prestijli markalar gelir.</p>` : '<p class="uy">Şu an bu dükkâna uygun marka yok. AVM’nin popülerliği arttıkça yeni markalar gelir.</p>') : ''}
    ${d.d === 3 ? '<p class="uy">Kat karşılığı anlaşmasıyla arsa sahibine düştü. Kirasını o alır.</p>' : ''}${d.d === 2 ? `<p class="uy">Bu dükkânı ${tl(d.sf || 0)} karşılığında sattın.</p>` : ''}
    ${ben ? `<button class="${tut.sa ? 'ana' : ''} tam" data-a="dsat">${tut.sa ? `Emin misin? ${tl(O.dukkanDeger(p, j))} al ve sat` : `Dükkânı sat${d.d === 1 ? ', kiracısıyla' : ''} · ${tl(O.dukkanDeger(p, j))}`}</button>` : ''}
    ${d.d === 1 ? `<button class="tam" data-a="tahliye">${tut.th ? `Emin misin? ${tl(O.tahliyeBedel(p, j))} tazminat öde` : 'Sözleşmeyi bitir · üç aylık kira tazminat'}</button>` : ''}` }; };

EKRAN.guvenlik = () => { const i = tut.avm, p = S.proje[i];
  return { b: 'Güvenlik firması', a: `${K.TIP[p.tip].ad}, ${p.gla.toLocaleString('tr')} m²`, im: () => '' + p.guv,
    h: `<button data-a="avmdon">‹ Krokiye dön</button><p>Güvenlik firması hırsızlığı önler, ziyaretçiyi ve markaları rahatlatır. Ücreti AVM’nin büyüklüğüne göre aylık ödenir.</p><div class="lis">${K.GUV.map((g, f) => `<div class="mrk">${firmaLogo(g.k, 56)}<div><h3>${g.ad}</h3><small>${g.n}<br>Güven ${Math.round(g.q * 100)} / 100 · ayda <b>${tl(g.f * p.gla * S.endeks)}</b></small></div>${p.guv === f ? '<button disabled>Senin firman</button>' : `<button class="mavi" data-a="guv" data-v="${f}">Anlaş</button>`}</div>`).join('')}</div>${p.guv != null ? '<button data-a="guv" data-v="-1">Sözleşmeyi bitir, güvenliksiz kal</button>' : '<p class="uy k">Şu an güvenlik firman yok.</p>'}` }; };

// ——— malzeme ihalesi kutusu (şantiye ekranında)
const mihaleKutu = p => { if (!p.ted && !p.mi && !O.mihaleUygun(p)) return ''; const i = p.i;
  if (p.ted) { const t = K.TED[p.ted.f]; return `<div class="mih"><div class="mrk">${firmaLogo(t.k, 52)}<div><h3>${t.ad}</h3><small>Malzeme %${Math.round(p.ted.ind * 100)} ucuz, doğrudan şantiyeye gelir · teslim güveni ${Math.round(p.ted.g * 100)} · kalite ${Math.round(p.ted.kq * 100)}</small></div></div><button data-a="mihiptal">Anlaşmayı bitir, depodan çalış</button></div>`; }
  if (p.mi && !p.mi.l) return `<div class="mih"><span class="eti">Malzeme ihalesi açık</span><p class="mut">Tedarikçiler teklif hazırlıyor. ${D(() => Math.max(0, Math.ceil(p.mi && p.mi.g - S.gun || 0)) + ' gün içinde gelir.')}</p></div>`;
  if (p.mi) return `<div class="mih"><span class="eti">Malzeme ihalesi: ${p.mi.l.length} teklif</span><div class="lis">${p.mi.l.map((x, j) => { const t = K.TED[x.f]; return `<div class="mrk">${firmaLogo(t.k, 48)}<div><h3>${t.ad}</h3><small>%${Math.round(x.ind * 100)} indirim · teslim güveni ${Math.round(x.g * 100)} · kalite ${Math.round(x.kq * 100)}</small></div><button class="ana" data-a="mihsec" data-v="${j}">Seç</button></div>`; }).join('')}</div><p class="mut">Ucuz teklif teslimi geciktirebilir, kalitesiz malzeme binada kusur bırakır.</p></div>`;
  return `<div class="mih"><div class="mrk">${ikon('d_ihale', 48)}<div><h3>Malzeme ihalesi</h3><small>Büyük projede çimento, demir, tuğla ve ince işleri tedarikçilere ihale et. Malzeme indirimli ve depona uğramadan şantiyeye gelir.</small></div></div><button class="mavi tam" data-a="mihac">İhale aç, 5 günde teklif al</button></div>`; };

// ——— şantiye ve plan ekranlarına AVM eklentileri
{ const eskiS = EKRAN.santiye; EKRAN.santiye = i => { const p = S.proje[i]; if (p && p.dk && O.asama(p) === 'bitti' && !tut.konut) { tut.avm = i; return EKRAN.avm(i); } const r = eskiS(i); if (p && p.dk && O.asama(p) === 'bitti') r.h = `<button data-a="avmdon">‹ AVM krokisine dön</button>` + r.h; return r; }; }
{ const eskiP = EKRAN.plan; EKRAN.plan = i => { const r = eskiP(i), T = K.TIP[plan.tip]; if (T && T.avm && !O.avmIzin) r.h = `<div class="avp">${ikon('m_avm', 72)}<div><h3>AVM Paketi gerekir</h3><small>${K.URUN.avmP.n}.</small></div></div>${urunKart('avmP', 'buy')}` + r.h; return r; }; }
const avmPaketKart = () => `<h3 class="bsl">AVM</h3><p class="mut">Mahalle AVM’sinden cam kubbeli dev AVM’ye, rezidanslısı dahil. Kroki üstünde 40 markaya kirala ya da dükkân sat.</p>${urunKart('avmP', 'buy')}`;
{ const eskiM = EKRAN.magaza; EKRAN.magaza = () => { const r = eskiM(); r.h = r.h.replace('<h3 class="bsl">Hız</h3>', avmPaketKart() + '<h3 class="bsl">Hız</h3>'); return r; }; }

Object.assign(IS, {
  avk: e => { tut.avk = +e.v; tut.dk = null; yenile(); },
  dukkan: e => { tut.dk = +e.v; tut.avm ??= ekran.i; tut.sa = tut.th = 0; ac('dukkan', +e.v, 0); },
  avmdon: () => { const i = tut.avm ?? ekran.i, k = tut.avk; tut = { avm: i, avk: k }; ac('santiye', i, 0); },
  avmguv: () => { const i = tut.avm; tut = { avm: i, avk: tut.avk }; ac('guvenlik', i, 0); },
  avmkonut: () => { tut.konut = 1; ac('santiye', tut.avm, 0); },
  avmdoldur: () => { const n = O.avmDoldur(tut.avm); bildir(n ? `${n} dükkân kiralandı` : 'Uygun teklif yok', n ? 'iyi' : 'bilgi'); if (n) ses(2); dene(); },
  kirala: e => { if (dene(O.dukkanKirala(tut.avm, ekran.i, e.v))) { ses(2); bildir(`${K.MK[e.v].ad} dükkâna yerleşiyor`, 'iyi'); IS.avmdon(); } },
  dsat: () => { if (!tut.sa) { tut.sa = 1; return yenile(); } tut.sa = 0; if (dene(O.dukkanSat(tut.avm, ekran.i))) { ses(2); bildir('Dükkân satıldı', 'iyi'); } },
  tahliye: () => { if (!tut.th) { tut.th = 1; return yenile(); } tut.th = 0; dene(O.tahliye(tut.avm, ekran.i)); },
  guv: e => dene(O.guvAnlas(tut.avm, +e.v < 0 ? null : +e.v)),
  mihac: () => dene(O.mihaleAc(ekran.i)), mihsec: e => dene(O.mihaleSec(ekran.i, +e.v)), mihiptal: () => dene(O.mihaleIptal(ekran.i))
});
