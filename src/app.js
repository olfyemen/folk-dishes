'use strict';
const $ = s => document.querySelector(s), main = $('#main'), { D, MORE, AREA } = DATA, W = WORLD;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const norm = s => String(s).toLowerCase().replace(/[\u064b-\u0652ـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/\s+/g, ' ').trim();
const store = { get: k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* التخزين ممنوع */ } } };
const cn = c => W[c]?.[0] || c, enc = encodeURIComponent;
const T = { 'أ': 'أرز وحبوب', 'ل': 'لحوم ودواجن', 'س': 'أسماك وبحريات', 'ش': 'شوربات ويخنات', 'خ': 'خبز وفطائر', 'ن': 'معكرونة وزلابية', 'ب': 'خضار وبقول', 'ف': 'فطور ومقبلات', 'ح': 'حلويات' };
const LV = ['', 'سهلة', 'متوسطة', 'تحتاج خبرة'];
// رسم بسيط داخل الصحن للأطباق التي لا صورة حرة لها
const bowl = (c, t) => `<path d="M18 50h64a32 32 0 0 1-64 0z" fill="#1f3f93"/><ellipse cx="50" cy="50" rx="32" ry="9" fill="${c}"/>${t}`;
const ART = {
  'أ': bowl('#fff6d8', '<path d="M24 49q26-36 52 0z" fill="#fbe6ac"/><path d="M40 40l5 2M52 34l4 3M58 43l5-1M33 45l4 1M47 45l5 1" stroke="#b8281c" stroke-width="2.5" stroke-linecap="round"/>'),
  'ل': '<path d="M62 24c16 4 20 24 8 36S38 70 34 58s12-38 28-34z" fill="#b8652c"/><path d="M36 60L22 74" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M60 34c7 2 9 9 6 15" stroke="#f3bd48" stroke-width="3" fill="none" stroke-linecap="round"/>',
  'س': '<path d="M16 50q28-28 54 0-26 28-54 0zM66 50l18-14v28z" fill="#1f3f93"/><circle cx="30" cy="47" r="3" fill="#fff"/><path d="M42 40q8 10 0 20" stroke="#c9d9f0" stroke-width="3" fill="none"/>',
  'ش': bowl('#e27a2c', '<path d="M40 34q-6-6 0-12M52 34q-6-6 0-12M64 34q-6-6 0-12" stroke="#1f3f93" stroke-width="3" fill="none" stroke-linecap="round"/>'),
  'خ': '<ellipse cx="50" cy="52" rx="32" ry="24" fill="#e2a24a"/><path d="M34 42l8 18M47 38l8 24M61 40l6 18" stroke="#fbe6ac" stroke-width="4" stroke-linecap="round"/>',
  'ن': bowl('#f3bd48', '<path d="M28 48q6-14 12 0t12 0 12 0 9-2" stroke="#fff6d8" stroke-width="4" fill="none"/><path d="M58 46L78 16M65 47L86 22" stroke="#b8281c" stroke-width="3" stroke-linecap="round"/>'),
  'ب': '<path d="M50 80C22 66 26 34 50 20c24 14 28 46 0 60z" fill="#4c8a3f"/><path d="M50 30v46M50 48l-11-8M50 48l11-8M50 62l-11-8M50 62l11-8" stroke="#dff0cf" stroke-width="3" stroke-linecap="round"/>',
  'ف': '<path d="M22 52c-4-22 20-32 34-24s28 14 22 32-54 20-56-8z" fill="#fff"/><circle cx="50" cy="50" r="13" fill="#f2b632"/>',
  'ح': '<path d="M50 20l30 30-30 30-30-30z" fill="#e2a24a"/><path d="M50 34l16 16-16 16-16-16z" fill="#fbe6ac"/><circle cx="50" cy="50" r="5" fill="#4c8a3f"/>',
};
const art = t => `<svg viewBox="0 0 100 100" aria-hidden="true">${ART[t]}</svg>`;
const mins = m => m < 60 ? `${m} دقيقة` : `${Math.floor(m / 60) == 1 ? 'ساعة' : Math.floor(m / 60) == 2 ? 'ساعتان' : Math.floor(m / 60) + ' ساعات'}${m % 60 ? ` و${m % 60} دقيقة` : ''}`;
const count = n => n == 1 ? 'وصفة واحدة' : n == 2 ? 'وصفتان' : n < 11 ? `${n} وصفات` : `${n} وصفة`;
const people = n => n == 1 ? 'شخص' : n == 2 ? 'شخصان' : n < 11 ? `${n} أشخاص` : `${n} شخصًا`;
D.forEach(d => { d.key = norm([d.name, d.area, d.cc.map(cn).join(' '), T[d.type], d.wiki, d.lat].join(' ')); d.ingKey = norm(d.ing.join(' ')); });
const byC = {}; D.forEach(d => d.cc.forEach(c => (byC[c] ||= []).push(d)));
const plate = (d, big) => `<span class="plate">${d.img ? `<img src="${esc(big ? d.img[0] : d.img[0].replace('/500px-', '/330px-'))}" alt="" data-t="${d.type}"${big ? '' : ' loading="lazy"'} referrerpolicy="no-referrer">` : art(d.type)}</span>`;
const card = d => `<li><a class="dish" href="#/d/${d.id}">${plate(d)}<b>${esc(d.name)}</b><small>${esc(cn(d.cc[0]))}، ${esc(d.area)}</small><small>${mins(d.prep + d.cook)}، ${LV[d.level]}</small></a></li>`;
const grid = l => `<ul class="grid">${l.map(card).join('')}</ul>`;
// دون اتصال بالإنترنت يحل الرسم محل الصورة
document.addEventListener('error', e => { const t = e.target; if (t.dataset?.t) t.outerHTML = art(t.dataset.t); }, true);

/* الخريطة */
// أجزاء حدود الدولة (صندوق لكل جزء، والأكبر أولا)
const partsC = {}, parts = c => partsC[c] ||= (() => { const S = [];
  for (const m of (W[c][4] || '').matchAll(/M(-?[\d.]+) (-?[\d.]+)([^M]*)/g)) { let x = +m[1], y = +m[2], b = [x, y, x, y]; for (const l of m[3].matchAll(/l(-?[\d.]+)[ ]?(-?[\d.]+)/g)) { x += +l[1]; y += +l[2]; b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; } S.push(b); }
  return S.sort((a, b) => (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1])); })();
const side = c => { const b = parts(c)[0]; return b ? Math.max(b[2] - b[0], b[3] - b[1]) : 0; };
// يقسم الاسم الطويل سطرين متقاربين
const two = t => { if (t.length < 15 || !t.includes(' ')) return [t]; let best; for (let i = t.indexOf(' '); i > 0; i = t.indexOf(' ', i + 1)) { const m = Math.max(i, t.length - i - 1); if (!best || m < best[0]) best = [m, i]; } return [t.slice(0, best[1]), t.slice(best[1] + 1)]; };
const cross = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
// صورة طبق صغيرة واسمه تحتها، بقياس البكسل حول نقطة الصفر
function pic(d, r, ar) {
  const L = [...(ar ? two(d.name.replace(/\(.*?\)/g, '').trim()).map(t => [t, 13, 'ar']) : []), ...two(d.lat).map(t => [t, 11.5, 'en'])]; let y = r + 4;
  const tx = L.map(([t, f, k]) => { y += f + 1.5; return `<text class="${k}" y="${y - 2}" font-size="${f}">${esc(t)}</text>`; }).join(''), w = Math.max(r + 3, ...L.map(([t, f]) => t.length * f * .275));
  return { box: [-w, -r - 3, w, y + 2], html: `<title>${esc(d.name)}، ${esc(cn(d.cc[0]))}</title><circle r="${r + 2.5}"/>${art(d.type).replace('<svg ', `<svg x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" `)}${d.img ? `<image href="${esc(d.img[0].replace('/500px-', '/120px-'))}" x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" preserveAspectRatio="xMidYMid slice" onerror="this.remove()"/>` : ''}${tx}` };
}
const SVGNS = 'http://www.w3.org/2000/svg';
const ALL = [0, 24, 2000, 900], ZONES = { 'العالم كله': ALL, 'العالم العربي': [870, 300, 480, 280], 'أفريقيا': [840, 330, 560, 470], 'أوروبا': [890, 90, 480, 270], 'آسيا': [1170, 130, 760, 470], 'أمريكا الشمالية': [120, 50, 800, 480], 'الكاريبي': [540, 410, 180, 110], 'أمريكا الجنوبية': [440, 440, 520, 480], 'أوقيانوسيا': [1560, 420, 440, 420] };
const level = n => !n ? 0 : n > 5 ? 4 : n > 2 ? 3 : n > 1 ? 2 : 1;
let box = [...ALL], cq = '', repaint = () => {};
function home() {
  const groups = {}; Object.keys(W).forEach(c => (groups[AREA[c]] ||= []).push(c));
  const extra = Object.values(MORE).reduce((a, l) => a + l.length, 0);
  main.innerHTML = `<h1>ماذا يأكل العالم؟</h1><p class="lead">${D.length} وصفة شعبية بمقاديرها وخطواتها وأسرارها، من كل دولة وجزيرة على الخريطة، ومعها أسماء ${extra} ${extra % 100 > 10 ? 'طبقًا' : 'طبق'} آخر للاستكشاف.</p>
  <div class="tools"><input id="cq" type="search" placeholder="اكتب اسم الدولة" aria-label="ابحث عن دولة" value="${esc(cq)}" autocomplete="off"><button id="any">وصفة عشوائية</button></div>
  <div class="chips" id="zones" role="group" aria-label="انتقل إلى منطقة في الخريطة">${Object.keys(ZONES).map(a => `<button data-a="${a}">${a}</button>`).join('')}</div>
  <div class="map" id="map"></div>
  <div class="key"><span id="who" role="status">اضغط على صورة لتفتح وصفتها أو على دولة لتفتح مطبخها. كبّر لترى أطباقًا أكثر</span><span>عدد الوصفات <i class="l1"></i> 1 <i class="l2"></i> 2 <i class="l3"></i> 3 إلى 5 <i class="l4"></i> 6 فأكثر</span></div>
  <p id="none" class="mut" hidden>لا توجد دولة بهذا الاسم. جرّب جزءًا من الاسم.</p>
  ${Object.entries(groups).map(([g, l]) => `<section data-g><h2>${g}</h2><ul class="index">${l.sort((a, b) => cn(a).localeCompare(cn(b), 'ar')).map(c => `<li data-c="${c}"><a href="#/c/${c}">${esc(cn(c))}</a> <span>${byC[c]?.length || 0}</span></li>`).join('')}</ul></section>`).join('')}
  <p class="mut">الحدود مبسطة من بيانات Natural Earth المفتوحة ولا تعبّر عن موقف سياسي.</p>`;
  const find = () => { const w = norm(cq), hit = c => !w || norm(cn(c)).includes(w); let k = 0;
    main.querySelectorAll('[data-c]').forEach(li => { k += !(li.hidden = !hit(li.dataset.c)); }); main.querySelectorAll('[data-g]').forEach(x => x.hidden = !x.querySelector('li:not([hidden])'));
    main.querySelectorAll('.map [data-m]').forEach(x => x.classList.toggle('off', !hit(x.dataset.m))); $('#none').hidden = k > 0; repaint(); };
  $('#any').onclick = () => { location.hash = '#/d/' + D[Math.floor(Math.random() * D.length)].id; };
  $('#cq').oninput = e => { cq = e.target.value; find(); };
  $('#cq').onkeydown = e => { const a = e.key == 'Enter' && cq.trim() && main.querySelector('[data-c]:not([hidden]) a'); if (a) { cq = ''; location.hash = a.getAttribute('href'); } };
  drawMap(); find(); return 'أكلات العالم الشعبية';
}
function drawMap() {
  const el = $('#map'), all = Object.entries(W), n = c => byC[c]?.length || 0;
  el.innerHTML = `<svg role="img" aria-label="خريطة العالم، وقائمة الدول نفسها تحتها">${all.map(([c, w]) => w[4] ? `<path class="l${level(n(c))}" data-m="${c}" d="${w[4]}"/>` : '').join('')}${all.filter(([, w]) => w[3]).map(([c, w]) => `<circle class="isle l${level(n(c))}" data-m="${c}" cx="${w[1]}" cy="${w[2]}"/>`).join('')}<g class="pics" aria-hidden="true"></g><g class="names" aria-hidden="true"></g></svg><div class="zoom"><button data-z=".6" aria-label="تقريب">+</button><button data-z="1.67" aria-label="إبعاد">−</button></div>`;
  const svg = el.querySelector('svg'), names = el.querySelector('.names'), dots = el.querySelectorAll('.isle'), layer = el.querySelector('.pics');
  // ترتيب الظهور: طبق لكل دولة من الأوسع إلى الأصغر، ثم الطبق الثاني، وهكذا
  const rank = {}, num = d => +d.id.split('-')[1] + (d.img ? 0 : 50), shape = {}; el.querySelectorAll('path[data-m]').forEach(x => { shape[x.dataset.m] = x; });
  const inside = (c, x, y) => !!shape[c]?.isPointInFill(new DOMPoint(x, y)), spots = {};
  // نقاط داخل حدود الدولة، تُستعمل حين لا يتسع المكان عند موقع الطبق نفسه
  const spot = c => spots[c] ||= (() => { const [a, b, e, f] = parts(c)[0], l = []; for (let i = 1; i < 12; i++) for (let j = 1; j < 9; j++) { const x = a + (e - a) * i / 12, y = b + (f - b) * j / 9; if (inside(c, x, y)) l.push([x, y]); } return l; })();
  for (const c in byC) rank[c] = byC[c].filter(d => d.cc[0] == c).sort((a, b) => num(a) - num(b));
  const first = 'SA EG YE IQ MA DZ SD SY JO OM AE TN LY'.split(' ');   // الأطلس عربي، فتتقدم الدول العربية عند ضيق المكان
  const order = D.map(d => { const c = d.cc[0], k = rank[c].indexOf(d), s = side(c), [x, y] = byC[c].length == 1 && W[c][3] ? [W[c][1], W[c][2]] : d.xy; return { d, c, k, s, x, y, v: s * (first.includes(c) ? 2.5 : 1) }; }).sort((a, b) => a.k - b.k || b.v - a.v);
  let picks = [], pickKey = ''; const nodes = new Map();
  const choose = u => {
    const far = box[2] > 1500, r = (el.clientWidth < 600 ? 15 : 19) + (box[2] > 900 ? 0 : 4), gap = far ? 6 : 5, w = norm(cq), key = [u.toFixed(4), w, r].join('|'); if (key == pickKey) return; pickKey = key;
    picks = []; layer.textContent = ''; nodes.clear();
    for (const o of order) {
      const px = o.s / u; if (w ? !norm(cn(o.c)).includes(w) : box[2] > 900 && px < 26) continue;
      if (box[2] > 200 && o.k >= Math.min(far ? 3 : 99, 1 + Math.floor(px / 110))) continue;
      const p = pic(o.d, r), hw = (p.box[2] + 3) * u, near = px > 40 ? [...spot(o.c)].sort((a, b) => Math.hypot(a[0] - o.x, a[1] - o.y) - Math.hypot(b[0] - o.x, b[1] - o.y)) : [];
      for (const [x0, y] of [[o.x, o.y], ...near]) {
        const x = Math.min(2000 - hw, Math.max(hw, x0)), b = [x + (p.box[0] - gap) * u, y + (p.box[1] - gap) * u, x + (p.box[2] + gap) * u, y + (p.box[3] + gap) * u];
        if (!picks.some(q => cross(b, q.b))) { picks.push({ d: o.d, x, y, b, html: p.html }); break; }
      }
    }
  };
  // لا تُحمّل إلا صور الجزء الظاهر من الخريطة
  const showPics = u => { choose(u); for (const p of picks) { if (nodes.has(p.d.id) || p.b[2] < box[0] || p.b[0] > box[0] + box[2] || p.b[3] < box[1] || p.b[1] > box[1] + box[3]) continue;
    const g = document.createElementNS(SVGNS, 'g'); g.setAttribute('class', 'pic'); g.dataset.d = p.d.id; g.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${u})`); g.innerHTML = p.html; layer.append(g); nodes.set(p.d.id, g); } };
  const paint = () => {
    const r = el.clientHeight / el.clientWidth || .47; box[2] = Math.min(2000, Math.max(50, box[2])); box[3] = box[2] * r;
    box[0] = Math.min(2000 - box[2], Math.max(0, box[0])); box[1] = box[3] >= 900 ? 474 - box[3] / 2 : Math.min(924 - box[3], Math.max(24, box[1]));
    svg.setAttribute('viewBox', box.map(x => x.toFixed(1)).join(' ')); const u = box[2] / el.clientWidth;
    dots.forEach(d => d.setAttribute('r', u * (box[2] > 900 ? 3.2 : 5.5))); el.style.touchAction = box[2] < 1990 ? 'none' : 'pan-y';
    showPics(u); const used = picks.map(p => p.b), fs = 13 * u;
    names.innerHTML = box[2] > 900 ? '' : all.filter(([, w]) => w[1] > box[0] && w[1] < box[0] + box[2] && w[2] > box[1] && w[2] < box[1] + box[3]).sort((a, b) => a[1][3] - b[1][3] || b[1][4].length - a[1][4].length).map(([c, w]) => {
      const h = w[0].length * fs * .27, big = side(c) / u > 90;
      for (const dy of big ? [4, -34, 58, -62, 86] : [w[3] ? 17 : 4]) { const y = w[2] + dy * u, b = [w[1] - h, y - fs, w[1] + h, y + fs * .3]; if (used.some(o => cross(b, o)) || dy != 4 && big && !inside(c, w[1], y - fs * .3)) continue; used.push(b);
        return `<text x="${w[1]}" y="${y}" font-size="${fs}" stroke-width="${3 * u}">${esc(w[0])}</text>`; } return ''; }).join('');
  };
  const zoom = (k, fx = .5, fy = .5) => { const w = Math.min(2000, Math.max(50, box[2] * k)), h = box[3] * w / box[2]; box = [box[0] + (box[2] - w) * fx, box[1] + (box[3] - h) * fy, w, h]; paint(); };
  $('#zones').onclick = e => { const a = ZONES[e.target.dataset.a]; if (!a) return; const r = el.clientHeight / el.clientWidth, w = Math.min(2000, Math.max(a[2], a[3] / r)); box = [a[0] + a[2] / 2 - w / 2, a[1] + a[3] / 2 - w * r / 2, w, w * r]; paint(); };
  el.querySelector('.zoom').onclick = e => { if (e.target.dataset.z) zoom(+e.target.dataset.z); };
  svg.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); const r = svg.getBoundingClientRect(); zoom(Math.exp(e.deltaY / 200), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); }, { passive: false });
  const P = new Map(); let moved = 0;
  svg.onpointerdown = e => { P.set(e.pointerId, [e.clientX, e.clientY]); if (P.size == 1) moved = 0; };
  svg.onpointermove = e => {
    const c = e.target.dataset?.m, f = e.target.closest('.pic'); if (e.pointerType == 'mouse' && (c || f)) $('#who').textContent = f ? f.querySelector('title').textContent : `${cn(c)}: ${count(n(c))}`;
    const p = P.get(e.pointerId); if (!p) return; const u = box[2] / el.clientWidth, q = [e.clientX, e.clientY]; moved += Math.abs(q[0] - p[0]) + Math.abs(q[1] - p[1]);
    if (moved > 6 && !svg.hasPointerCapture(e.pointerId)) svg.setPointerCapture(e.pointerId);
    if (P.size == 2) { const o = [...P].find(([k]) => k != e.pointerId)[1], d = a => Math.hypot(a[0] - o[0], a[1] - o[1]), r = svg.getBoundingClientRect(); zoom(d(p) / (d(q) || 1), ((q[0] + o[0]) / 2 - r.left) / r.width, ((q[1] + o[1]) / 2 - r.top) / r.height); }
    else if (moved > 6) { box[0] -= (q[0] - p[0]) * u; box[1] -= (q[1] - p[1]) * u; paint(); }
    P.set(e.pointerId, q);
  };
  svg.onpointerup = svg.onpointercancel = e => P.delete(e.pointerId);
  svg.onpointerleave = e => { if (e.pointerType == 'mouse' && !svg.hasPointerCapture(e.pointerId)) P.delete(e.pointerId); };
  svg.onclick = e => { const c = e.target.dataset?.m, f = e.target.closest('.pic'); if ((c || f) && moved < 7) location.hash = f ? '#/d/' + f.dataset.d : '#/c/' + c; };
  repaint = () => el.isConnected && paint(); paint(); new ResizeObserver((_, o) => el.isConnected ? paint() : o.disconnect()).observe(el);
}
// خريطة الدولة: تترك الجزر البعيدة جدا إلا إن كان منها طبق
function countryMap(c, list) {
  const el = $('#cmap'); if (!el) return; const w = W[c], S = parts(c), B = S[0] ? [...S[0]] : [w[1], w[2], w[1], w[2]], add = b => { B[0] = Math.min(B[0], b[0]); B[1] = Math.min(B[1], b[1]); B[2] = Math.max(B[2], b[2]); B[3] = Math.max(B[3], b[3]); };
  const g = Math.max(B[2] - B[0], B[3] - B[1], 6) * .6; S.slice(1).forEach(b => { if (b[0] < B[2] + g && b[2] > B[0] - g && b[1] < B[3] + g && b[3] > B[1] - g) add(b); });
  const pts = list.map(d => list.length == 1 && w[3] ? [w[1], w[2], d] : [...d.xy, d]); pts.forEach(p => add([p[0], p[1], p[0], p[1]]));
  el.innerHTML = '<svg role="img" aria-label="مواقع الأطباق على خريطة الدولة"></svg>'; const svg = el.firstChild;
  if (list.length > 4) el.classList.add('tall');
  const paint = () => {
    const small = el.clientWidth < 600, r = el.clientHeight / el.clientWidth || .4, vw = Math.max((B[2] - B[0]) * 1.25, (B[3] - B[1]) * 1.4 / r, 26), u = vw / el.clientWidth, x0 = (B[0] + B[2] - vw) / 2, y0 = (B[1] + B[3] - vw * r) / 2;
    // كل الحساب التالي بالبكسل. الصورة فوق موقعها، وإن ازدحم المكان أُزيحت ووُصلت به بخط
    const P = pts.map(([x, y, d]) => ({ d, x: (x - x0) / u, y: (y - y0) / u })), H = el.clientHeight, V = el.clientWidth, mx = P.reduce((a, p) => a + p.x, 0) / P.length, my = P.reduce((a, p) => a + p.y, 0) / P.length; let used, segs;
    const hits = ([x1, y1, x2, y2], b) => { for (let i = 0; i <= 24; i++) { const x = x1 + (x2 - x1) * i / 24, y = y1 + (y2 - y1) * i / 24; if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) return true; } return false; };
    const turn = (a, b, c, d, e, f) => Math.sign((c - a) * (f - b) - (d - b) * (e - a)), meet = (s, t) => turn(...s, t[0], t[1]) != turn(...s, t[2], t[3]) && turn(...t, s[0], s[1]) != turn(...t, s[2], s[3]);
    let lines, pics;
    P.sort((a, b) => Math.hypot(b.x - mx, b.y - my) - Math.hypot(a.x - mx, a.y - my));   // الأطراف أولا فتخرج صورها إلى الخارج
    // تصغر الصور قليلا إن لم تتسع الخريطة لها كلها
    let best = [-1], seed = 7; const mix = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    search: for (const r0 of small ? [19, 16, 14] : [25, 21]) for (let n = 0; n < 40; n++) { used = []; segs = []; lines = pics = '';
    const seq = n ? P.map(p => [mix(), p]).sort((a, b) => a[0] - b[0]).map(x => x[1]) : P;
    for (const p of seq) {
      const q = pic(p.d, r0, !small), out = Math.atan2(p.y - my, p.x - mx), at = [[0, 0]];
      for (const k of small ? [44, 54, 64, 76, 88, 100, 115, 130, 150, 175] : [60, 72, 85, 97, 110, 125, 140, 160, 180, 210, 250]) for (let i = 0; i < 24; i++) { const t = out + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI / 12; at.push([Math.cos(t) * k * (small ? 1 : 1.3), Math.sin(t) * k]); }
      for (const [dx, dy] of at) {
        const x = p.x + dx, y = p.y + dy, b = [x + q.box[0] - 4, y + q.box[1] - 4, x + q.box[2] + 4, y + q.box[3] + 4];
        if (b[0] < 0 || b[1] < 0 || b[2] > V || b[3] > H || used.some(o => cross(b, o)) || P.some(o => (o != p || dx || dy) && cross(b, [o.x - 6, o.y - 6, o.x + 6, o.y + 6]) && !(o.x == p.x && o.y == p.y && !dx && !dy))) continue;
        const g = [p.x, p.y, x, y]; if (segs.some(t => hits(t, b) || (dx || dy) && meet(g, t)) || (dx || dy) && used.some(o => hits(g, o))) continue;
        used.push(b); if (dx || dy) segs.push(g); if (dx || dy) lines += `<path class="lead" d="M${p.x} ${p.y}L${x} ${y}"/>`; pics += `<g class="pic" data-d="${p.d.id}" transform="translate(${x} ${y})">${q.html}</g>`; break;
      }
    }
      if (used.length > best[0]) best = [used.length, lines, pics];
      if (best[0] == P.length) break search;
    }
    [, lines, pics] = best;
    svg.setAttribute('viewBox', `${x0} ${y0} ${vw} ${vw * r}`);
    svg.innerHTML = Object.entries(W).map(([k, v]) => v[4] ? `<path${k == c ? ' class="here"' : ''} d="${v[4]}"/>` : '').join('') + `<g transform="translate(${x0} ${y0}) scale(${u})">${lines}${P.map(p => `<circle class="pin" data-d="${p.d.id}" cx="${p.x}" cy="${p.y}" r="6"><title>${esc(p.d.name)}، ${esc(p.d.area)}</title></circle>`).join('')}${pics}</g>`;
  };
  svg.onclick = e => { const g = e.target.closest('[data-d]'); if (g) location.hash = '#/d/' + g.dataset.d; };
  paint(); new ResizeObserver((_, o) => el.isConnected ? paint() : o.disconnect()).observe(el);
}
const ytq = q => 'https://www.youtube.com/results?search_query=' + enc(q), goo = q => 'https://www.google.com/search?q=' + enc(q);
const ext = (h, t, l) => `<a href="${esc(h)}" target="_blank" rel="noopener"${l ? ` aria-label="${esc(l)}"` : ''}>${t}</a>`;
const others = l => `<ul class="index others">${l.map(([t, c]) => { const q = t.replace(/\(تقليدي\)/, '').replace(/[()]/g, ' ').replace(/\s+/g, ' ').trim(), n = q.includes(cn(c)) ? q : `${q} ${cn(c)}`; return `<li><b>${esc(t)}</b><span>${ext(ytq('طريقة عمل ' + n), 'يوتيوب', 'يوتيوب: ' + t)} ${ext(goo('وصفة ' + n), 'وصفات', 'وصفات: ' + t)}</span></li>`; }).join('')}</ul>`;
function country(c) {
  if (!W[c]) return lost(); const l = byC[c] || [], m = MORE[c] || [];
  main.innerHTML = `<p class="back"><a href="#/">الخريطة</a></p><h1>مطبخ ${esc(cn(c))}</h1><p class="lead">${count(l.length)} كاملة${m.length ? `، و${m.length} ${m.length < 11 ? 'أطباق أخرى' : 'طبقًا آخر'} بالاسم` : ''}.</p>
  <div class="map cmap" id="cmap"></div><h2>الوصفات</h2>${grid(l)}
  ${m.length ? `<h2>أطباق أخرى تستحق البحث</h2><p class="mut">أسماء جُمعت للاستكشاف ولم تُكتب وصفاتها هنا، والروابط تفتح نتائج بحث.</p>${others(m.map(x => [x, c]))}` : ''}`;
  countryMap(c, l); return 'مطبخ ' + cn(c);
}
/* كل الوصفات */
let F = { q: '', type: '', time: '', zone: '', easy: false, n: 24 };
function recipes(_, keep) {
  main.innerHTML = `<h1>كل الوصفات</h1><p class="lead">ابحث باسم الطبق أو البلد، أو اكتب ما عندك في المطبخ مثل: دجاج، أرز.</p>
  <div class="tools"><input id="q" type="search" placeholder="كبسة، المكسيك، عدس..." aria-label="ابحث في الوصفات" value="${esc(F.q)}" autocomplete="off">
  <select id="zone" aria-label="القارة"><option value="">كل القارات</option>${[...new Set(Object.values(AREA))].map(a => `<option${a == F.zone ? ' selected' : ''}>${a}</option>`).join('')}</select>
  <select id="time" aria-label="الوقت"><option value="">أي وقت</option>${[[30, '30 دقيقة أو أقل'], [60, 'ساعة أو أقل'], [120, 'ساعتان أو أقل']].map(([v, t]) => `<option value="${v}"${v == F.time ? ' selected' : ''}>${t}</option>`).join('')}</select>
  <button id="easy" aria-pressed="${F.easy}">السهلة فقط</button></div>
  <div class="chips" id="types" role="group" aria-label="نوع الطبق">${[['', 'الكل'], ...Object.entries(T)].map(([k, t]) => `<button data-k="${k}" aria-pressed="${k == F.type}">${t}</button>`).join('')}</div><p class="mut" id="cnt" role="status"></p><div id="out"></div>`;
  const run = () => {
    const w = norm(F.q).split(/[\s،,]+/).filter(Boolean), hit = D.filter(d => (!F.type || d.type == F.type) && (!F.zone || d.cc.some(c => AREA[c] == F.zone)) && (!F.time || d.prep + d.cook <= F.time) && (!F.easy || d.level == 1) && w.every(x => d.key.includes(x) || d.ingKey.includes(x)));
    if (w.length) hit.sort((a, b) => w.every(x => b.key.includes(x)) - w.every(x => a.key.includes(x)));
    const plain = !F.type && !F.time && !F.easy, ex = w.length && plain ? Object.entries(MORE).filter(([c]) => !F.zone || AREA[c] == F.zone).flatMap(([c, l]) => l.filter(t => { const k = norm(t); return w.every(x => k.includes(x)); }).map(t => [t, c])).slice(0, 30) : [];
    $('#cnt').textContent = hit.length ? count(hit.length) : 'لا وصفة كاملة تطابق بحثك. خفف شروط التصفية أو جرّب كلمة أقصر.';
    $('#out').innerHTML = grid(hit.slice(0, F.n)) + (hit.length > F.n ? '<button class="more" id="more">اعرض المزيد</button>' : '') + (ex.length ? `<h2>أسماء أطباق مطابقة</h2>${others(ex)}` : '');
    if ($('#more')) $('#more').onclick = () => { F.n += 24; run(); };
  };
  const set = (k, v) => { F[k] = v; F.n = 24; run(); };
  $('#q').oninput = e => set('q', e.target.value); $('#zone').onchange = e => set('zone', e.target.value); $('#time').onchange = e => set('time', e.target.value);
  $('#easy').onclick = e => { set('easy', !F.easy); e.target.setAttribute('aria-pressed', F.easy); };
  $('#types').onclick = e => { if (e.target.dataset.k == null) return; set('type', e.target.dataset.k); $('#types').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k == F.type)); };
  run(); return 'كل الوصفات';
}
/* المقادير حسب عدد الأشخاص */
const PL = { 'كوب': 'أكواب', 'فص': 'فصوص', 'بيضة': 'بيضات', 'بصلة': 'بصلات', 'حبة': 'حبات', 'ملعقة': 'ملاعق', 'ورقة': 'أوراق', 'عود': 'أعواد', 'شريحة': 'شرائح', 'رغيف': 'أرغفة', 'بطة': 'بطات', 'دجاجة': 'دجاجات', 'سمكة': 'سمكات', 'حزمة': 'حزم', 'قطعة': 'قطع', 'باقة': 'باقات', 'علبة': 'علب' }, SG = Object.fromEntries(Object.entries(PL).map(([a, b]) => [b, a])); SG['بيضات'] = 'بيضة';
const frac = v => { if (v >= 20) return String(Math.round(v / 5) * 5); const i = Math.floor(v + .06), f = v - i, near = [[0, ''], [.25, '¼'], [.33, '⅓'], [.5, '½'], [.67, '⅔'], [.75, '¾'], [1, '']].reduce((a, b) => Math.abs(b[0] - f) < Math.abs(a[0] - f) ? b : a); if (near[0] == 1) return String(i + 1); return i || near[1] ? (i || '') + near[1] : '¼'; };
const amount = (s, k) => { const m = s.match(/^([\d.]+) (\S+)(.*)$/); if (!m) return esc(s); const v = m[1] * k; let u = m[2]; const one = SG[u] || u; if (PL[one]) u = v >= 2.9 && v < 10.5 ? PL[one] : one; return `<b dir="ltr">${frac(v)}</b> ${esc(u + m[3])}`; };
const favs = () => store.get('favs') || [];
function dish(id) {
  const d = D.find(x => x.id == id); if (!d) return lost(); let n = d.serves; const c = d.cc[0], fav = () => favs().includes(id), nm = d.name.replace(/\(.*?\)/g, '').trim();
  const again = D.filter(x => x != d && (x.type == d.type || x.cc.some(k => d.cc.includes(k)))).map(x => [x, (x.cc.some(k => d.cc.includes(k)) ? 400 : 0) - Math.hypot(x.xy[0] - d.xy[0], x.xy[1] - d.xy[1])]).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0]);
  main.innerHTML = `<p class="back">${d.cc.map(k => `<a href="#/c/${k}">مطبخ ${esc(cn(k))}</a>`).join('، ')}</p>
  <article><div class="top"><div>${plate(d, 1)}${d.img ? `<p class="credit">الصورة: <bdi>${esc(d.img[1] || 'غير معروف')}</bdi>، ${ext('https://commons.wikimedia.org/wiki/File:' + enc(d.img[3]), esc(d.img[2] || 'الرخصة'))}</p>` : ''}</div>
  <div><h1>${esc(d.name)}</h1><p class="lat" lang="en" dir="ltr">${esc(d.lat)}</p><p class="lead">${esc(d.desc)}</p><dl class="facts">${[['المنطقة', d.area], ['النوع', T[d.type]], ['التحضير', mins(d.prep)], ['الطبخ', d.cook ? mins(d.cook) : 'دون طبخ'], ['الصعوبة', LV[d.level]]].map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
  <div class="acts"><button id="fav" aria-pressed="${fav()}">${fav() ? 'محفوظة' : 'احفظ الوصفة'}</button><button id="share">انسخ الوصفة</button><button id="print">اطبع</button></div></div></div>
  <div class="cook"><section class="ing"><h2>المقادير</h2><div class="serv"><button data-s="-1" aria-label="أنقص شخصًا">−</button><output id="n"></output><button data-s="1" aria-label="زد شخصًا">+</button></div><ul id="ing"></ul></section>
  <section class="how"><h2>الطريقة</h2><ol>${d.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol><div class="tipz"><div><b>سر الطبخة</b><p>${esc(d.secret)}</p></div><div><b>نصيحة</b><p>${esc(d.tip)}</p></div></div></section></div>
  <h2 class="w">شاهد واقرأ أكثر</h2>${d.yt.length ? `<ul class="vids">${d.yt.map(v => `<li><a href="https://www.youtube.com/watch?v=${esc(v[0])}" target="_blank" rel="noopener"><img src="https://i.ytimg.com/vi/${esc(v[0])}/mqdefault.jpg" alt="" loading="lazy" onerror="this.remove()"><span><b dir="auto">${esc(v[1])}</b><small><bdi>${esc(v[2])}</bdi> ${esc(v[3])}</small></span></a></li>`).join('')}</ul>` : ''}
  <div class="links">${ext(ytq('طريقة عمل ' + nm + ' ' + cn(c)), 'المزيد على يوتيوب')}${ext('https://cookpad.com/sa/search/' + enc(nm), 'وصفات كوكباد')}${ext(goo('وصفة ' + nm + ' ' + cn(c)), 'مواقع وصفات أخرى')}${d.ar ? ext('https://ar.wikipedia.org/wiki/' + enc(d.ar.replace(/ /g, '_')), 'ويكيبيديا العربية') : ''}${d.en ? ext('https://en.wikipedia.org/wiki/' + enc(d.en.replace(/ /g, '_')), 'ويكيبيديا الإنجليزية') : ''}</div></article>
  <section class="again"><h2>أطباق قريبة منه</h2>${grid(again)}</section>`;
  const paint = () => { $('#n').textContent = 'تكفي ' + people(n); const on = [...main.querySelectorAll('#ing input')].map(x => x.checked); $('#ing').innerHTML = d.ing.map((s, i) => `<li><label><input type="checkbox"${on[i] ? ' checked' : ''}><span>${amount(s, n / d.serves)}</span></label></li>`).join(''); };
  paint(); main.querySelector('.serv').onclick = e => { const s = +e.target.dataset.s; if (s) { n = Math.min(60, Math.max(1, n + s)); paint(); } };
  $('#print').onclick = () => print();
  $('#fav').onclick = e => { const l = favs(); store.set('favs', l.includes(id) ? l.filter(x => x != id) : [...l, id]); e.target.setAttribute('aria-pressed', fav()); e.target.textContent = fav() ? 'محفوظة' : 'احفظ الوصفة'; };
  $('#share').onclick = async e => { const t = `${d.name} (${cn(c)})\nتكفي ${people(n)}\n\nالمقادير:\n${[...main.querySelectorAll('#ing span')].map(x => '- ' + x.textContent).join('\n')}\n\nالطريقة:\n${d.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\nسر الطبخة: ${d.secret}\nنصيحة: ${d.tip}`; try { await navigator.clipboard.writeText(t); e.target.textContent = 'نُسخت الوصفة'; } catch { e.target.textContent = 'تعذر النسخ'; } };
  return d.name;
}
function saved() { const l = favs().map(i => D.find(d => d.id == i)).filter(Boolean); main.innerHTML = `<h1>وصفاتي المحفوظة</h1><p class="lead">${l.length ? 'محفوظة على هذا الجهاز فقط.' : 'لم تحفظ شيئًا بعد. افتح أي وصفة واضغط «احفظ الوصفة».'}</p>${grid(l)}`; return 'المحفوظة'; }
function about() {
  main.innerHTML = `<div class="about"><h1>عن الأطلس</h1><p class="lead">أطلس عربي للأكلات الشعبية في دول العالم وجزره وأقاليمه.</p>
  <h2>من أين جاءت الوصفات؟</h2><p>كُتبت بمساعدة الذكاء الاصطناعي بصياغة مختصرة، ولم تُجرّب في مطبخ ولم يراجعها طهاة. لكل بيت طريقته، فقارن بالمقاطع والمواقع المرفقة قبل العزائم الكبيرة. موقع الطبق على خريطة الدولة هو أقرب مدينة أو منطقة اشتهر بها، لا أصل مؤكد له.</p>
  <h2>اللحوم والمشروبات</h2><p>المقادير خالية من لحم الخنزير والخمر. حين يكون الأصل بهما كُتب بديل وذُكر ذلك في وصف الطبق. أما «الأطباق الأخرى» والروابط الخارجية فلم تُراجع من هذه الناحية.</p>
  <h2>السلامة</h2><p>اطبخ الدجاج حتى 74 درجة في أسمك جزء. اغلِ الفاصوليا الحمراء المنقوعة 10 دقائق بقوة. اطبخ الكسافا والقلقاس طبخًا كاملًا. والسمك النيء لا يصلح إلا من نوع مخصص لذلك، ولا يناسب الحوامل والصغار.</p>
  <h2>المكاييل</h2><p>الكوب 240 مل، والملعقة الكبيرة 15 مل، والصغيرة 5 مل. زر الأشخاص يغيّر المقادير فقط، أما وقت الطبخ فراقبه بنفسك.</p>
  <h2>المصادر</h2><p>الصور من ويكيميديا كومنز ورخصة كل صورة تحتها. الخريطة من Natural Earth (ملكية عامة). المقاطع اختيرت آليًا من نتائج يوتيوب حسب تطابق الاسم.</p></div>`; return 'عن الأطلس';
}
function lost() { main.innerHTML = '<h1>الصفحة غير موجودة</h1><p><a href="#/">العودة إلى الخريطة</a></p>'; return 'غير موجودة'; }
let first = true;
function route() {
  const [p, a] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent), t = ({ '': home, c: country, d: dish, r: recipes, fav: saved, about }[p] || lost)(a);
  document.title = t + ' | أكلات العالم الشعبية'; document.querySelectorAll('nav a').forEach(x => x.getAttribute('href') == '#/' + (p == 'c' ? '' : p == 'd' ? 'r' : p) ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
  if (!first) { scrollTo(0, 0); main.focus({ preventScroll: true }); } first = false;
}
addEventListener('hashchange', route); route();
