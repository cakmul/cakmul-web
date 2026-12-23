/* Struk pesanan Cak Mul: teks untuk WhatsApp + tampilan cetak kertas kasir.
   Dipakai halaman pembeli, kasir, dan pemilik. Butuh menu.js (WARUNG). */

const _rp = n => "Rp" + Math.round(n).toLocaleString("id-ID");
const _esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const _tglPesanan = t => t.waktu ? new Date(t.waktu.replace(" ", "T")) : new Date();

/* Nomor struk: tanggal bulan tahun - nomor urut hari itu. Contoh 23122026-007 */
function noStruk(t){
  if (!t || !t.nomor) return "";
  let d, m, y;
  if (t.tanggal){ [y, m, d] = t.tanggal.split("-"); }
  else { const w = _tglPesanan(t); d = String(w.getDate()).padStart(2,"0"); m = String(w.getMonth()+1).padStart(2,"0"); y = w.getFullYear(); }
  return `${d}${m}${y}-${String(t.nomor).padStart(3,"0")}`;
}

/* Nomor WA untuk ditampilkan: 0 di depan, pakai strip. Contoh 0895-0366-4949 */
function waStrip(n){ const d = "0" + String(n ?? "").replace(/\D/g, "").replace(/^(62|0)/, ""); return d.length < 6 ? d : [d.slice(0,4), d.slice(4,8), d.slice(8)].filter(Boolean).join("-"); }

/* Ikon siluet buatan sendiri, satu gaya untuk semua halaman (pengganti emoji di tampilan).
   Pakai: ikonSiluet("toko") → teks <svg> yang ukuran dan warnanya ikut tulisan di sekitarnya.
   Bagian "lubang" (detail di dalam siluet) memakai warna --lubang-ikon (bawaan putih); atur di CSS kalau latarnya gelap.
   Emoji tetap dipakai HANYA di teks polos (pesan WhatsApp), karena di sana gambar tidak bisa tampil. */
const _g = (d, w = 2.6) => `<path d="${d}" fill="none" stroke-width="${w}"/>`;                                   // garis tebal
const _l = (d, w = 1.7) => `<path d="${d}" fill="none" stroke="var(--lubang-ikon,#fff)" stroke-width="${w}"/>`;   // garis lubang
const _lb = isi => isi.replace(/\/>$/, ' fill="var(--lubang-ikon,#fff)" stroke="none"/>');                        // bentuk lubang
const IKON_SILUET = {
  centang: _g("M5 12.5l4.5 4.5L19 7.5", 3.2),
  "centang-bulat": '<circle cx="12" cy="12" r="9"/>' + _l("M7.8 12.3l2.9 2.9 5.5-5.7", 2.2),
  silang: _g("M6 6l12 12M18 6L6 18", 3.2),
  tambah: _g("M12 5v14M5 12h14", 3.2),
  balik: _g("M8 5L3 10l5 5M3 10h10a5.5 5.5 0 0 1 0 11h-3"),
  uang: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/>' + _lb('<circle cx="12" cy="12" r="2.8"/>') + _l("M6.3 12h.01M17.7 12h.01", 2),
  qris: '<rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="14.5" y="14.5" width="5" height="5" rx="1"/>',
  larang: '<circle cx="12" cy="12" r="8.5" fill="none" stroke-width="2.8"/>' + _g("M6.2 6.2l11.6 11.6", 2.8),
  toko: '<path d="M2.5 10.5l2-6.5h15l2 6.5v1.5h-19z"/><path d="M4.5 12h15v9h-15z"/>' + _lb('<rect x="9.8" y="14.5" width="4.4" height="6.5" rx=".6"/>'),
  kotak: '<path d="M3 7.8l9-4.3 9 4.3v8.6l-9 4.3-9-4.3z"/>' + _l("M3.6 8.2L12 12.2l8.4-4M12 12.2v8"),
  lonceng: '<path d="M5.5 17v-6a6.5 6.5 0 0 1 13 0v6l1.7 2.3H3.8z"/>' + _g("M10 22h4", 2.4),
  "lonceng-mati": '<path d="M5.5 17v-6a6.5 6.5 0 0 1 13 0v6l1.7 2.3H3.8z" opacity=".45"/>' + _g("M4 3.5l16 17", 2.8),
  makan: _g("M6.5 3v6.5a2.5 2.5 0 0 0 5 0V3M9 3v18", 2.2) + '<path d="M17.5 2.5c-2.7 2-3.3 5.3-3.3 9h3.3z"/>' + _g("M17.3 11v10", 2.4),
  bungkus: '<path d="M5.3 8h13.4l1.1 13.5H4.2z"/>' + _g("M8.8 8V6.2a3.2 3.2 0 0 1 6.4 0V8", 2.2),
  motor: '<circle cx="5.8" cy="17" r="3"/><circle cx="18.2" cy="17" r="3"/><path d="M8 17.2l1.4-5.4h5l1.3 5.4z"/>' + _g("M13 7h3.2l2 9M3 11.6h6", 2.3),
  cetak: '<path d="M7 2.8h10v5H7z"/><rect x="3" y="8" width="18" height="9.5" rx="2.2"/><path d="M7 13.5h10v8H7z"/>' + _l("M7 13.5h10v8H7zM9.5 17h5", 1.5),
  struk: '<path d="M5.5 2.5h13v19l-3.25-2-3.25 2-3.25-2-3.25 2z"/>' + _l("M8.8 8h6.4M8.8 12h6.4"),
  orang: '<circle cx="12" cy="7.5" r="4"/><path d="M4 21.5c0-4.4 3.4-7.5 8-7.5s8 3.1 8 7.5z"/>',
  catatan: '<path d="M4.5 3h15v18h-15z"/>' + _l("M8 8.5h8M8 12.5h8M8 16.5h4.5"),
  pensil: '<path d="M3.5 20.5l1.2-4.7L16 4.5l3.5 3.5L8.2 19.3z"/>',
  lokasi: '<path d="M12 22s-7-6.4-7-12a7 7 0 0 1 14 0c0 5.6-7 12-7 12z"/>' + _lb('<circle cx="12" cy="10" r="2.6"/>'),
  hp: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/>' + _l("M10.5 18h3", 1.8),
  gembok: '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.3"/>' + _g("M8 10.5V8a4 4 0 0 1 8 0v2.5", 2.3) + _lb('<circle cx="12" cy="15.7" r="1.6"/>'),
  "gembok-buka": '<rect x="4.5" y="10.5" width="15" height="10.5" rx="2.3"/>' + _g("M8 10.5V8a4 4 0 0 1 7.7-1.6", 2.3) + _lb('<circle cx="12" cy="15.7" r="1.6"/>'),
  kunci: '<circle cx="7.5" cy="15.5" r="4.7"/>' + _lb('<circle cx="6.6" cy="16.4" r="1.4"/>') + _g("M11 12l9-9M16.2 6.8l3 3", 2.4),
  label: '<path d="M2.8 12V3.5h8.5L21.5 13.7l-8.5 8.5z"/>' + _lb('<circle cx="7.3" cy="8" r="1.5"/>'),
  simpan: '<path d="M4.5 3h11.5l3.5 3.5V21h-15z"/>' + _lb('<rect x="8" y="3.2" width="7" height="4.6"/>') + _lb('<rect x="8" y="13.5" width="8" height="7.3"/>'),
  peringatan: '<path d="M12 3l10 17.5H2z"/>' + _l("M12 9.8v4.7M12 17.4h.01", 2.2),
  tanya: '<circle cx="12" cy="12" r="9"/>' + _l("M9.5 9.6a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.1 1-1.1 1.8M12 17.2h.01", 2.1),
  masak: '<path d="M2.5 10.5h15v1.5a6.5 6.5 0 0 1-6.5 6.5H9A6.5 6.5 0 0 1 2.5 12z"/>' + _g("M17 12.5l4.5-2.2", 2.6),
  bintang: '<path d="M12 2.8l2.8 5.8 6.4.9-4.6 4.4 1.1 6.3L12 17.2l-5.7 3 1.1-6.3-4.6-4.4 6.4-.9z"/>',
  chat: '<path d="M3.5 20.5l1.5-4.6A8.5 8.5 0 1 1 8 19z"/>',
  dunia: '<circle cx="12" cy="12" r="9"/>' + _l("M3.5 12h17M12 3.5c3.2 3 3.2 14 0 17M12 3.5c-3.2 3-3.2 14 0 17", 1.5),
  jam: '<circle cx="12" cy="12" r="9"/>' + _l("M12 7v5.2l3.4 2", 2.1),
  jempol: '<path d="M2.5 10.5h4V21h-4z"/><path d="M8 10.5l3.2-7.3c1.6 0 2.6 1.1 2.6 2.6V9h5a2.2 2.2 0 0 1 2.2 2.6l-1.2 7.4a2.4 2.4 0 0 1-2.4 2H8z"/>',
  unduh: '<path d="M12 3.5v10.5M7 9.5l5 5 5-5" fill="none" stroke-width="2.8"/><rect x="3.5" y="17.8" width="17" height="3.4" rx="1.4"/>',
  api: '<path d="M12.5 2.5c.8 3.5 4.5 5 4.5 10a5 5 0 0 1-10 0c0-2.2 1-3.4 1.8-5 .9 1.200 2.200 1.300 2.5 0 .4-1.600.700-3.300 1.200-5z"/>'
};
function ikonSiluet(nama, skala = 1.15){
  const isi = IKON_SILUET[nama]; if (!isi) return "";
  return `<svg viewBox="0 0 24 24" width="${skala}em" height="${skala}em" fill="currentColor" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-.2em;flex:none">${isi}</svg>`;
}

/* Pesanan ojol (dicatat kasir): nama aplikasinya. Kosong kalau bukan ojol. */
const OJOL_STRUK = {gofood: "GoFood", grabfood: "GrabFood", shopeefood: "ShopeeFood"};
function ojolStruk(t){ return (t && OJOL_STRUK[t.sumber]) || ""; }

/* Jenis pesanan: GoFood / GrabFood / ShopeeFood / Makan di sini / Dibungkus / Diantar.
   Kolom "toko" di data lama berisi "Dine in ..." / "Take away"; yang baru "Makan di sini ..." / "Dibungkus". */
function jenisPesanan(t){
  if (ojolStruk(t)) return {jenis: ojolStruk(t), ikon: "🛵", siluet: "motor", ket: ""};
  if (t.antar) return {jenis: "Diantar", ikon: "🛵", siluet: "motor", ket: t.alamat || ""};
  if (t.toko && /dine|makan di sini/i.test(t.toko)) return {jenis: "Makan di sini", ikon: "🍽️", siluet: "makan", ket: (t.toko.split("·")[1] || "").trim()};
  if (t.toko) return {jenis: "Dibungkus", ikon: "🥡", siluet: "bungkus", ket: ""};
  if (t.jam_ambil) return {jenis: "Dibungkus", ikon: "🥡", siluet: "bungkus", ket: `Ambil jam ${t.jam_ambil}`};
  return {jenis: "", ikon: "", siluet: "", ket: ""};
}

function _waktuTampil(t){
  const w = _tglPesanan(t);
  const bln = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"][w.getMonth()];
  return `${w.getDate()} ${bln} ${w.getFullYear()} · ${String(w.getHours()).padStart(2,"0")}.${String(w.getMinutes()).padStart(2,"0")}`;
}

function _teksBayar(t){
  if (ojolStruk(t) || t.bayar === "ojol") return "Lewat aplikasi" + (ojolStruk(t) ? ` (${ojolStruk(t)})` : "") + " · LUNAS";
  if (t.bayar === "qris") return t.lunas ? "QRIS · LUNAS" : "QRIS (bukti transfer saya lampirkan)";
  if (t.lunas) return "Tunai · LUNAS";
  return t.antar ? "Tunai ke kurir" : "Tunai di kasir";
}

/* Struk pesanan untuk WA (format tebal *...* dibaca WhatsApp) */
function teksStruk(t){
  const kmTampil = k => k.toLocaleString("id-ID", {maximumFractionDigits:1});
  const linkPeta = (lat, lng) => `https://maps.google.com/?q=${lat},${lng}`;
  const garis = "------------------------------";
  const baris = t.isi.map(x => `${x.n}x ${x.nama}${x.ket ? `\n    _${x.ket}_` : ""}\n    ${_rp(x.n * x.harga)}`).join("\n");
  const j = jenisPesanan(t);
  const kirim = t.antar
    ? `🛵 *Diantar ke:* ${t.alamat || "-"}\n⏱️ Estimasi sampai ${WARUNG.antar?.estimasi || "30 menit – 1 jam"} setelah pembayaran${t.lat != null ? `\n📍 Lokasi: ${linkPeta(t.lat, t.lng)}${t.jarak != null ? ` (± ${kmTampil(t.jarak)} km)` : ""}` : ""}`
    : ojolStruk(t) ? `🛵 *${ojolStruk(t)}*`
    : t.toko ? `${j.ikon} *${j.jenis}*${j.ket ? ` · ${j.ket}` : ""} (di warung)`
    : `🥡 *Dibungkus* · ambil di warung${t.jam_ambil ? ` jam *${t.jam_ambil}*` : ""}`;
  const no = noStruk(t);
  return [`🧾 *STRUK PESANAN ${WARUNG.nama.toUpperCase()}*`,
    no ? `No. struk: *${no}*` : "Pesanan baru",
    _waktuTampil(t),
    t.nama ? `Nama: *${t.nama}*` : "",
    t.wa ? `WA: ${waStrip(t.wa)}` : "",
    kirim,
    garis, baris, garis,
    t.diskon ? `Subtotal: ${_rp(t.total + t.diskon)}\n${t.promo || "Diskon"}: -${_rp(t.diskon)}` : "",
    `*TOTAL: ${_rp(t.total)}*`,
    `Bayar: ${_teksBayar(t)}`,
    t.uang ? `Uang: ${_rp(t.uang)}\nKembali: ${_rp(Math.max(0, t.uang - t.total))}` : "",
    t.catatan ? `📝 Catatan: ${t.catatan}` : "",
    garis, "Pesanan yang sudah dikirim tidak dapat dibatalkan.", `Terima kasih sudah pesan di ${WARUNG.nama} 🙏`].filter(Boolean).join("\n");
}

/* Struk cetak (kertas kasir 58/80 mm). Kembalikan HTML isi struk. */
function htmlStrukCetak(t){
  const j = jenisPesanan(t);
  const baris = (a, b, kelas = "") => `<div class="s-baris ${kelas}"><span>${a}</span><span>${b}</span></div>`;
  return `
  <div class="s-tengah">
    <div class="s-nama">${_esc(WARUNG.nama.toUpperCase())}</div>
    ${WARUNG.alamatStruk || WARUNG.alamat ? `<div class="s-kecil">${_esc(WARUNG.alamatStruk || WARUNG.alamat)}</div>` : ""}
    ${WARUNG.telp ? `<div>WA ${_esc(WARUNG.telp)}</div>` : ""}
  </div>
  <div class="s-garis"></div>
  ${baris("No.", `<b>${noStruk(t)}</b>`)}
  ${baris("Waktu", _waktuTampil(t))}
  ${t.nama ? baris("Nama", _esc(t.nama)) : ""}
  ${j.jenis ? `<div class="s-jenis">${_esc(j.jenis.toUpperCase())}${j.ket && !t.antar ? ` · ${_esc(j.ket)}` : ""}</div>` : ""}
  ${t.antar ? `<div class="s-kecil">${_esc(t.alamat || "")}</div>` : ""}
  <div class="s-garis"></div>
  ${t.isi.map(x => `<div class="s-item">${x.n}x ${_esc(x.nama)}${x.ket ? `<div class="s-kecil">${_esc(x.ket)}</div>` : ""}</div>
    ${baris(`&nbsp;&nbsp;${x.n} × ${_rp(x.harga)}`, _rp(x.n * x.harga))}`).join("")}
  <div class="s-garis"></div>
  ${t.diskon ? baris("Subtotal", _rp(t.total + t.diskon)) + baris(_esc(t.promo || "Diskon"), "-" + _rp(t.diskon)) : ""}
  ${baris("TOTAL", _rp(t.total), "s-total")}
  ${baris("Bayar", ojolStruk(t) ? "Lewat aplikasi" : t.bayar === "qris" ? "QRIS" : "Tunai")}
  ${t.uang ? baris("Uang", _rp(t.uang)) + baris("Kembali", _rp(Math.max(0, t.uang - t.total)), "s-tebal") : ""}
  ${baris("Status", t.lunas ? "LUNAS" : "BELUM LUNAS", "s-tebal")}
  ${t.catatan ? `<div class="s-kecil">Catatan: ${_esc(t.catatan)}</div>` : ""}
  ${t.kasir ? baris("Kasir", _esc(t.kasir)) : ""}
  <div class="s-garis"></div>
  <div class="s-tengah s-tebal">Terima kasih 🙏</div>`;
}

/* CSS struk cetak: tempel sekali di halaman yang mencetak */
const CSS_STRUK_CETAK = `
#cetak-struk{display:none}
@media print{
  @page{size:58mm auto;margin:2mm}
  body > *:not(#cetak-struk){display:none !important}
  #cetak-struk{display:block !important;width:54mm;font:11px/1.35 "Courier New",monospace;color:#000;background:#fff}
  .s-tengah{text-align:center}
  .s-nama{font-weight:900;font-size:14px}
  .s-garis{border-top:1px dashed #000;margin:5px 0}
  .s-baris{display:flex;justify-content:space-between;gap:6px}
  .s-total{font-weight:900;font-size:13px}
  .s-tebal{font-weight:900}
  .s-jenis{text-align:center;font-weight:900;font-size:13px;border:1px solid #000;margin:5px 0;padding:2px}
  .s-kecil{font-size:10px}
  .s-item{margin-top:3px}
}`;

function cetakStruk(t){
  if (!document.getElementById("css-struk-cetak")){
    const st = document.createElement("style"); st.id = "css-struk-cetak"; st.textContent = CSS_STRUK_CETAK; document.head.appendChild(st);
  }
  let el = document.getElementById("cetak-struk");
  if (!el){ el = document.createElement("div"); el.id = "cetak-struk"; document.body.appendChild(el); }
  el.innerHTML = htmlStrukCetak(t);
  setTimeout(() => window.print(), 50);
}
