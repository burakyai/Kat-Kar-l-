// Şantiye iş kalemleri: bekleyen kararın kartı ve binanın bütün kararları. santiye.js motorunun ekranı.
const isEtki = (p, x, j) => { const o = x.s[j], b = O.isBedel(p, x, j), l = [];
  l.push(b > 0 ? `<b>${tl(b)}</b>` : b < 0 ? `<b class="iy">${tl(-b)} tasarruf</b>` : '<b>Ek masraf yok</b>');
  if (o.f) l.push(`<span class="${o.f > 0 ? 'iy' : 'kt'}">Daire fiyatı ${o.f > 0 ? '+' : '−'}%${Math.round(Math.abs(o.f) * 100)}</span>`);
  if (o.i) l.push('<span class="iy">Alıcı ilgisi artar</span>');
  if (o.d) l.push(`<span class="${o.d > 0 ? 'iy' : 'kt'}">Deprem dayanımı ${o.d > 0 ? 'artar' : 'düşer'}</span>`);
  if (o.g) l.push(`<span class="${o.g > 0 ? 'kt' : 'iy'}">${o.g > 0 ? '+' + o.g + ' gün' : Math.abs(o.g) + ' gün kazandırır'}</span>`);
  if (o.r) l.push(`<span class="kt">%${Math.round(o.r * 100)} risk</span>`);
  if (o.kd) l.push('<span class="iy">Kusur kalmaz</span>');
  if (o.f) { const net = O.isKazanc(p, o.f) - b; l.push(`<span class="${net >= 0 ? 'iy' : 'kt'}">Tahmini net ${net >= 0 ? '+' : '−'}${tl(Math.abs(net))}</span>`); }
  return l.join(' · '); };
function isKutu(p) { if (!p.kar && !O.isBekleyen(p)) return ''; const x = O.isBekleyen(p), l = O.isler(p), k = p.kar || {}, oz_ = O.isOzet(p);
  const kim = S.kadro && S.kadro.proje ? 'Proje müdürün' : 'Nuri Usta', kalan = x && p.kb != null ? Math.max(0, Math.ceil(O.isVekilGun() - (S.gun - p.kb))) : null;
  const kart = x ? `<div class="isk"><span class="eti">Karar bekliyor · ${K.ASAMA[x.a].ad}</span><h3>${x.ad}</h3><p class="mut">${x.n}</p>${x.s.map((o, j) => `<button class="iss" data-a="issec" data-k="${x.k}" data-v="${j}"><b>${o.ad}</b><small>${o.n}</small><span class="ise">${isEtki(p, x, j)}</span></button>`).join('')}<p class="mut">Sen seçene kadar bu şantiye durur.${kalan != null ? ` ${kalan} gün içinde seçmezsen ${kim} “${x.s[x.d].ad}” der.` : ''}</p></div>` : '';
  const liste = `<details class="isl"${x ? '' : ' open'}><summary>Şantiye kararları · ${oz_.verilen}/${oz_.toplam}${oz_.fiyat ? ` · daire fiyatına ${oz_.fiyat > 0 ? '+' : '−'}%${Math.abs(Math.round(oz_.fiyat * 100))}` : ''}</summary>${l.map(y => `<div class="isr ${k[y.k] != null ? 'ok' : x && x.k === y.k ? 'su' : ''}"><span>${K.ASAMA[y.a].ad}</span><b>${y.ad}</b><span>${k[y.k] != null ? y.s[k[y.k]].ad : x && x.k === y.k ? 'Seçim bekliyor' : 'Sırada'}</span></div>`).join('')}</details>`;
  return kart + liste; }
Object.assign(IS, { issec: e => { if (dene(O.isSec(ekran.i, e.k, +e.v))) ses(1); } });
