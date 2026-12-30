(() => {
const C = window.SITUS, $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const web = u => /^https?:\/\//i.test((u || '').trim()) ? u.trim() : '';
const ik = n => `<svg class="ik" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const drive = u => { const m = (u || '').match(/(?:file\/d\/|[?&]id=)([\w-]+)/); return m && /google/.test(u) ? m[1] : ''; };
// Hanya tautan Drive atau berkas gambar yang bisa menjadi sampul. Tautan Canva bukan gambar.
const gambar = (u, w) => { const d = drive(u); return d ? `https://lh3.googleusercontent.com/d/${d}=w${w}` : /\.(jpe?g|png|webp|gif)(\?|$)/i.test(u || '') ? web(u) : ''; };
// Tautan edit Canva dibuka dalam mode lihat.
const buka = u => web(u).replace(/(canva\.com\/design\/[^/]+\/[^/]+)\/edit.*/, '$1/view');
const fmt = k => { k = (k || '').toLowerCase(); return ['poster','leaflet','booklet','video','artikel','banner'].find(x => k.includes(x)) || 'artikel'; };
const unitDari = m => (m.instalasi || '').split(',').map(x => x.trim()).filter(Boolean);
const BLN = ['januari','februari','maret','april','mei','juni','juli','agustus','september','oktober','november','desember'];
const tgl = t => { const m = (t || '').toLowerCase().match(/(\d{1,2})\s+([a-z]+)\s+(\d{4})/); if (m) return +m[3] * 1e4 + (BLN.indexOf(m[2]) + 1) * 100 + +m[1]; const i = (t || '').match(/(\d{4})-(\d\d)-(\d\d)/); return i ? +(i[1] + i[2] + i[3]) : 0; };
const rapiTgl = t => { const n = tgl(t), b = BLN[(n / 100 | 0) % 100 - 1]; return b ? `${n % 100} ${b[0].toUpperCase() + b.slice(1)} ${n / 1e4 | 0}` : (t || '').trim(); };
let materi = [], berita = [], F = {q:'', f:'', u:'', s:'populer', n:12}, jenis = '', semuaB = false;

/* ---------- data ---------- */
function csv(t) { const R = []; let r = [], c = '', q = false; for (let i = 0; i < t.length; i++) { const x = t[i]; if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; } else if (x === '"') q = true; else if (x === ',') { r.push(c); c = ''; } else if (x === '\n') { r.push(c); R.push(r); r = []; c = ''; } else if (x !== '\r') c += x; }
  if (c || r.length) { r.push(c); R.push(r); } const h = R.shift() || []; return R.map(v => Object.fromEntries(h.map((k, i) => [k, v[i] || '']).filter(p => p[0]))); }
async function ambil(tab) {
  if (C.SHEET_ID) { const r = await fetch(`https://docs.google.com/spreadsheets/d/${C.SHEET_ID}/gviz/tq?tqx=out:csv&headers=1&sheet=${tab}`); if (!r.ok) throw r.status; return csv(await r.text()); }
  const r = await fetch(C.SHEETDB + '?sheet=' + tab); if (!r.ok) throw r.status; return r.json(); }
const pasang = (m, b) => { if (Array.isArray(m) && m[0]?.judul_media !== undefined) materi = m.filter(x => (x.judul_media || '').trim()); if (Array.isArray(b) && b[0]?.judul !== undefined) berita = b.filter(x => (x.judul || '').trim()).sort((x, y) => tgl(y.tanggal) - tgl(x.tanggal)); };
const KUNCI = 'sehatin-data', UMUR = 10 * 60 * 1000;
async function segarkan() {
  try { const s = JSON.parse(sessionStorage.getItem(KUNCI) || 'null'); if (s && Date.now() - s.t < UMUR) { pasang(s.m, s.b); return gambarSemua(); } } catch (e) {}
  const [m, b] = await Promise.allSettled([ambil('Sheet1'), ambil('WoroWoro')]); pasang(m.value, b.value); gambarSemua();
  if (m.value && b.value) try { sessionStorage.setItem(KUNCI, JSON.stringify({t: Date.now(), m: materi, b: berita})); } catch (e) {} }

/* ---------- pustaka ---------- */
function hitung(arr) { const m = {}; arr.forEach(x => m[x] = (m[x] || 0) + 1); return Object.entries(m).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); }
const namaF = m => (m.kategori_media || 'Lainnya').trim();
function cocok(m, abaikan) { const t = [m.judul_media, m.deskripsi_singkat, m.instalasi, m.kategori_media].join(' ').toLowerCase();
  return (abaikan === 'f' || !F.f || namaF(m) === F.f) && (!F.u || unitDari(m).includes(F.u)) && F.q.toLowerCase().split(/\s+/).filter(Boolean).every(w => t.includes(w)); }
const sampul = (src, f, lebar) => src ? `<div class="sampul w-${f}"><img src="${esc(src)}" alt="" loading="lazy" data-f="${f}">${lebar || ''}</div>` : `<div class="sampul kosong w-${f}">${ik(f)}${lebar || ''}</div>`;
function pustaka() {
  const ad = hitung(materi.filter(m => cocok(m, 'f')).map(namaF)), semua = hitung(materi.map(namaF));
  $('format').innerHTML = semua.map(([k]) => `<button class="w-${fmt(k)}" aria-pressed="${F.f === k}" data-f="${esc(k)}"><span class="bulat">${ik(fmt(k))}</span><b>${esc(k)}</b><small>${(ad.find(x => x[0] === k) || [0, 0])[1]} materi</small></button>`).join('');
  $('unit').innerHTML = '<option value="">Semua unit</option>' + [...new Set(materi.flatMap(unitDari))].sort().map(u => `<option ${u === F.u ? 'selected' : ''}>${esc(u)}</option>`).join('');
  const v = m => +String(m.tayangan || 0).replace(/\D/g, '') || 0;
  const l = materi.filter(m => cocok(m)).sort((a, b) => F.s === 'abjad' ? a.judul_media.localeCompare(b.judul_media) : F.s === 'baru' ? +b.id - +a.id : v(b) - v(a));
  $('hasil').textContent = l.length ? `Menampilkan ${l.length} materi${F.f ? ' format ' + F.f : ''}` : ''; $('hapus').hidden = !(F.q || F.f || F.u);
  $('kisi').innerHTML = l.slice(0, F.n).map(m => { const f = fmt(m.kategori_media), u = buka(m.link_materi);
    return `<article class="kartu">${sampul(gambar(m.thumbnail, 480), f, `<span class="lencana">${esc(namaF(m))}</span>`)}<div class="kartu-isi"><p class="unit-t">${esc(unitDari(m).join(', ') || 'Umum')}</p><h3>${u ? `<a data-id="${esc(m.id)}" href="${esc(u)}" target="_blank" rel="noopener">${esc(m.judul_media)}<span class="sr"> (membuka tab baru)</span></a>` : esc(m.judul_media)}</h3>${m.deskripsi_singkat && m.deskripsi_singkat.trim() !== m.judul_media.trim() ? `<p class="desk">${esc(m.deskripsi_singkat)}</p>` : ''}<p class="bawah"><span class="lihat">${v(m) ? `${ik('mata')}<span class="sr">Dilihat </span>${v(m).toLocaleString('id-ID')}` : ''}</span>${u ? `<b>Lihat ${ik('lanjut')}</b>` : ''}</p></div></article>`; }).join('')
    || `<div class="nihil"><p>Tidak ada materi yang cocok${F.q ? ` dengan “${esc(F.q)}”` : ''}. Coba kata yang lebih umum atau hapus filter.</p></div>`;
  $('lagi').hidden = l.length <= F.n; $('lagi').textContent = `Tampilkan lagi (${l.length - F.n} tersisa)`; }
const saring = o => { Object.assign(F, {n: 12}, o); $('q2').value = F.q; $('q1').value = F.q; pustaka(); };

/* ---------- hitung tayangan: satu kali per materi per kunjungan ---------- */
function catat(a) { if (!C.HITUNG_URL) return; const id = a.dataset.id, k = 'sehatin-lihat-' + id;
  try { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1'); } catch (e) {}
  fetch(C.HITUNG_URL, {method: 'POST', mode: 'no-cors', keepalive: true, headers: {'Content-Type': 'text/plain'}, body: id}).catch(() => {});
  const m = materi.find(x => String(x.id) === id); if (!m) return; const n = (+String(m.tayangan || 0).replace(/\D/g, '') || 0) + 1; m.tayangan = String(n);
  const el = a.closest('.kartu').querySelector('.lihat'); if (el) el.innerHTML = `${ik('mata')}<span class="sr">Dilihat </span>${n.toLocaleString('id-ID')}`;
  try { const c = JSON.parse(sessionStorage.getItem(KUNCI)); if (c) { c.m = materi; sessionStorage.setItem(KUNCI, JSON.stringify(c)); } } catch (e) {} }
['click', 'auxclick'].forEach(t => $('kisi').addEventListener(t, e => { const a = e.target.closest('a[data-id]'); if (a && e.button < 2) catat(a); }));

/* ---------- kabar ---------- */
const nara = b => [b.penulis1, b.penulis2].map(x => (x || '').trim()).filter(Boolean).join(' dan ');
function kabar() {
  const j = hitung(berita.map(b => (b.kategori || 'Berita').trim())); if (jenis && !j.some(x => x[0] === jenis)) jenis = '';
  $('jenis').innerHTML = `<button aria-pressed="${!jenis}" data-j="">Semua <small>${berita.length}</small></button>` + j.map(([k, n]) => `<button aria-pressed="${jenis === k}" data-j="${esc(k)}">${esc(k)} <small>${n}</small></button>`).join('');
  const l = berita.filter(b => !jenis || (b.kategori || 'Berita').trim() === jenis);
  $('berita').innerHTML = (semuaB ? l : l.slice(0, 7)).map((b, i) => `<article class="kartu ${i ? '' : 'utama'}">${sampul(gambar(b.cover, i ? 640 : 1000), 'artikel', `<span class="lencana">${esc(b.kategori || 'Berita')}</span>`)}<div class="kartu-isi"><p class="meta">${ik('kal')}${esc(rapiTgl(b.tanggal))}</p><h3><a href="?read=${encodeURIComponent(b.id)}">${esc(b.judul)}</a></h3>${nara(b) ? `<p class="oleh">${esc(nara(b))}</p>` : ''}${b.ringkasan && b.ringkasan.trim() !== b.judul.trim() ? `<p class="desk">${esc(b.ringkasan)}</p>` : ''}<p class="bawah"><span></span><b>Baca liputan ${ik('lanjut')}</b></p></div></article>`).join('') || '<div class="nihil"><p>Belum ada kabar.</p></div>';
  $('lagib').hidden = semuaB || l.length <= 7; }

/* ---------- jumlah ---------- */
function jumlah() { const b = a => { const x = a[0]?.[1] || 1; return a.map(([k, n]) => `<div class="baris"><span>${esc(k)}</span><b>${n}</b><i style="--p:${n / x * 100}%"></i></div>`).join(''); };
  const f1 = hitung(materi.map(namaF)); $('g1').innerHTML = f1.map(([k, n]) => `<div class="w-${fmt(k)}"><b>${n}</b><i style="--p:${n / f1[0][1] * 100}%"></i><span>${esc(k)}</span></div>`).join(''); const u = hitung(materi.flatMap(unitDari)); $('g2').innerHTML = b(u.slice(0, 10));
  $('jml-ket').textContent = `${materi.length} materi dari ${u.length} unit. Satu materi bisa dipakai beberapa unit${u.length > 10 ? '; yang tampil 10 unit terbanyak' : ''}.`; }

/* ---------- baca berita ---------- */
function bersih(html) { const d = new DOMParser().parseFromString(html || '', 'text/html'), ok = new Set(['P','STRONG','B','EM','I','U','UL','OL','LI','BR','H2','H3','H4','A','BLOCKQUOTE','IMG']);
  d.querySelectorAll('script,style,iframe,object,embed,form,svg,math,template').forEach(e => e.remove());
  [...d.body.querySelectorAll('*')].forEach(e => { if (!ok.has(e.tagName)) return e.replaceWith(...e.childNodes); const h = web(e.getAttribute('href')), s = web(e.getAttribute('src')), alt = e.getAttribute('alt') || ''; [...e.attributes].forEach(a => e.removeAttribute(a.name)); if (e.tagName === 'A' && h) { e.href = h; e.target = '_blank'; e.rel = 'noopener'; } if (e.tagName === 'IMG') { if (s) { e.src = gambar(s, 1000) || s; e.alt = alt; } else e.remove(); } });
  return d.body.innerHTML.replace(/`\s*$/, ''); }
const baca = new URLSearchParams(location.search).get('read');
function artikel(akhir) { const b = berita.find(x => String(x.id) === baca), el = $('baca'); $('beranda').hidden = true; el.hidden = false; const kb = `<a class="kembali" href="./#kabar">${ik('kembali')}Semua kabar</a>`;
  if (!b) { el.innerHTML = kb + (akhir ? '<h1>Kabar tidak ditemukan</h1><p>Tautan ini mungkin sudah dihapus atau salah ketik.</p>' : '<p>Memuat…</p>'); return; }
  document.title = b.judul + ' - SEHATin'; const g = gambar(b.cover, 1400), o = (l, n, j) => (n || '').trim() ? `<div>${l}<b>${esc(n.trim())}</b>${esc((j || '').trim())}</div>` : '', u = location.origin + location.pathname + '?read=' + encodeURIComponent(b.id);
  el.innerHTML = `${kb}<p class="meta">${esc(b.kategori || 'Berita')} · ${esc(rapiTgl(b.tanggal))}</p><h1>${esc(b.judul)}</h1>${g ? `<img src="${esc(g)}" alt="">` : ''}<div class="isi-b">${bersih(b.isi)}</div><div class="nara">${o('Narasumber', b.penulis1, b.jabatan1)}${o('Narasumber', b.penulis2, b.jabatan2)}${o('Penyunting', b.penyunting)}</div><div class="bagi"><a class="tb" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(b.judul + '\n' + u)}">Bagikan ke WhatsApp</a><button class="tb garis" data-salin="${esc(u)}">Salin tautan</button></div>`; }

/* ---------- mulai ---------- */
function gambarSemua() { if (baca) return artikel(true); pustaka(); kabar(); jumlah(); }
function pesan(t) { const p = $('pesan'); p.textContent = t; p.classList.add('ada'); clearTimeout(pesan.t); pesan.t = setTimeout(() => p.classList.remove('ada'), 3000); }
async function salin(t, ok) { try { await navigator.clipboard.writeText(t); pesan(ok); } catch (e) { prompt('Salin teks ini:', t); } }
document.querySelectorAll('[data-survei]').forEach(a => { a.href = C.SURVEI_URL; a.textContent = C.SURVEI_NAMA; });
$('wa').href = 'https://wa.me/' + C.WA; $('surel').href = 'mailto:' + C.EMAIL; $('surel').textContent = C.EMAIL; $('tahun').textContent = new Date().getFullYear();
document.addEventListener('error', e => { const i = e.target; if (i.tagName !== 'IMG') return; const s = i.closest('.sampul'); if (s) { s.classList.add('kosong'); i.outerHTML = ik(i.dataset.f || 'artikel'); } else if (i.closest('.baca')) i.remove(); }, true);
document.addEventListener('click', e => { const b = e.target.closest('button,nav a'); if (!b) return; const d = b.dataset;
  if (b.id === 'tmenu' || b.tagName === 'A') { const x = b.id === 'tmenu' && !$('nav').classList.contains('buka'); $('nav').classList.toggle('buka', x); $('tmenu').setAttribute('aria-expanded', x); }
  else if ('f' in d) { saring({f: F.f === d.f ? '' : d.f}); if (F.f) $('pustaka').scrollIntoView(); } else if ('j' in d) { jenis = d.j; semuaB = false; kabar(); } else if (d.cari) { saring({q: d.cari, f: '', u: ''}); $('pustaka').scrollIntoView(); }
  else if (b.id === 'hapus') saring({q: '', f: '', u: ''}); else if (b.id === 'lagi') { F.n += 12; pustaka(); } else if (b.id === 'lagib') { semuaB = true; kabar(); }
  else if (b.id === 'salin') salin(C.EMAIL, 'Alamat email disalin'); else if (d.salin) salin(d.salin, 'Tautan disalin'); });
$('cari-depan').onsubmit = e => { e.preventDefault(); saring({q: $('q1').value.trim(), f: '', u: ''}); $('pustaka').scrollIntoView(); };
$('q2').oninput = e => { F.q = e.target.value; F.n = 12; $('q1').value = F.q; pustaka(); }; $('unit').onchange = e => saring({u: e.target.value}); $('urut').onchange = e => saring({s: e.target.value});
pasang(window.SALINAN?.materi, window.SALINAN?.berita); if (baca) artikel(false); else gambarSemua();
if (!baca && location.hash) document.querySelector(location.hash.replace(/[^#\w-]/g, ''))?.scrollIntoView();
segarkan();
})();
