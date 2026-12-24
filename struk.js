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
  if (t.bayar === "utang") return "Utang · BELUM BAYAR";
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
  ${baris("Bayar", ojolStruk(t) ? "Lewat aplikasi" : t.bayar === "utang" ? "Utang" : t.bayar === "qris" ? "QRIS" : "Tunai")}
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

/* Tombol "Cetak struk": lewat printer bluetooth (RawBT) kalau perangkat ini memakainya, selain itu jendela cetak browser. */
function cetakStruk(t){
  if (caraCetak() === "rawbt") return kirimRawBT(strukEscPos(t) + (aturCetak("dapur") ? tiketDapurEscPos(t) : ""));
  return cetakBiasa(t);
}

function cetakBiasa(t){
  if (!document.getElementById("css-struk-cetak")){
    const st = document.createElement("style"); st.id = "css-struk-cetak"; st.textContent = CSS_STRUK_CETAK; document.head.appendChild(st);
  }
  let el = document.getElementById("cetak-struk");
  if (!el){ el = document.createElement("div"); el.id = "cetak-struk"; document.body.appendChild(el); }
  el.innerHTML = htmlStrukCetak(t);
  setTimeout(() => window.print(), 50);
}

/* ===== Printer bluetooth 58 mm (perintah ESC/POS, 32 huruf per baris) lewat aplikasi RawBT di Android =====
   Halaman web tidak bisa bicara langsung ke printer bluetooth biasa, jadi isi struk dititipkan ke RawBT.
   Pengaturan disimpan per perangkat (localStorage), diubah dari papan kasir: ? > Printer struk. */
const LEBAR_STRUK = 32;
const LOGO_STRUK = {lebar: 240, tinggi: 179, data: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB/4P/4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///P8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAeADwB+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4ADAAfAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABwAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAA8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEAAAAAABwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAHAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAADgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAIAAAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAMAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOAAEAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAMAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHYAeAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADMA+AAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABnD/AAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABn///hwAAMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////gAADAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf//wfgAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYAHgPgAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYA/AHwAAAwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf4P+AD8AAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAd4/cAB+AAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwf4YAB/wAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwPAYAA/+AAYAAAAAAAAAAAAAAAAAAAAAAAAAAAABgOAwAAmcAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAHgEAg/AjPAA4AAAAAAAAAAAAAAAAAAAAAAAAAAAD/gAABhgBj4BwAAAAAAAAAAAAAAAAAAAAAAAAAAA//gAADAgA5+DwAAAAAAAAAAAAAAAAAAAAAAAAAAD/5gAAGDwAc8HgAAAAAAAAAAAAAAAAAAAAAAAAAAf8BhAAEHwAcM/AAAAAAAAAAAAAAAAAAAAAAAAAAB/gBnwAAHwAOP8AAAAAAAAAAAAAAAAAAAAAAAAAAH+ABk4AAHwAHPAAAAAAAAAAAAAAAAAAAAAAAAAAAfwABI4AAHwADcAAAAAAAAAAAAAAAAAAAAAAAAAAB/AADB4AAP4AB4AAAAAAAAAAAAAAAAAAAAAAAAAAH8AADD4AAf4ABwAAAAAAAAAAAAAAAAAAAAAAAAAAPwAADB4AAfwAAwAAAAAAAAAAAAAAAAAAAAAAAAAA/gAADDwAB4AAA4AAAAAAAAAAAAAAAAAAAAAAAAAB+AAAGDwAHvwAA8AAAAAAAAAAAAAAAAAAAAAAAAAH4AAAGHwAD4AAB+AAAAAAAAAAAAAAAAAAAAAAAAAPwAAAGPwAHgAAB/AAAAAAAAAAAAAAAAAAAAAAAAAfAAAAGHwAOAAAB/wAAAAAAAAAAAAAAAAAAAAAAAA+AAAAFnAAAAAABz4AAAAAAAAAAAAAAAAAAAAAAAB8AAAAEsAAAAAAA58AAAAAAAAAAAAAAAAAAAAAAAD4AAAAHwAAAAAAA4+AAAAAAAAAAAAAAAAAAAAAAAHwAAAAHgAAADwAAcfAAAAAAAAAAAAAAAAAAAAAAAPAAAAAHAAAAH4AAcPgAAAAAAAAAAAAAAAAAAAAAAeAAAcAGAAAAHAAAOHwAAAAAAAAAAAAAAAAAAAAAA8AAD/gMABwAHAAAPD4AAAAAAAAAAAAAAAAAAAAAB4AAGA8YABwADAAAHB8AAAAAAAAAAAAAAAAAAAAADwAAGAHwABwABgAAHg+AAAAAAAAAAAAAAAAAAAAAHwAAGABwAAAAAwAADgfAAAAAAAAAAAAAAAAAAAAAPgAAHEAgAAAAAwAABwPAAAAAAAAAAAAAAAAAAAAAPAAAHPwAAAAABwAABwHgAAAAAAAAAAAAAAAAAAAAeAAAD/+AAAAADgAAA4DwAAAAAAAAAAAAAAAAAAAA8AAAB//gAAAAPAAAA4B4AAAAAAAAAAAAAAAAAAAB8AAAB//wAAAAeAAAA8B4AAAAAAAAAAAAAAAAAAAB4AAAA//8AAAA8AAAAcA8AAAAAAAAADwAAOAAQAcDwAAAAf/+AAAD8AAAAeAeAAAAAAAAB/+AB/gD+D/DgAAAAP//gAAP8AAAAeAeAAAAAAAAH//gD/wP/v/hgAAAAD//4AA/8AAAAfGPAAAAAAAAP//wH/8f///xAAAAAA//+AD/8AAAH//HAAAAAAAAf4f8Pz//P/nwAAAAAAB//gf/8AAAO//ngAAAAAAA/AD//A/+D+D4AAAAAAAB////8AAAIOfzgAAAAAAB+AA//Af8D8B4AAAAAAAAP///8AAAYMPzwAAAAAAB8AAf+Af8D4D4AAAAAAAAH///8gAAYMP5wAAAAAAD4AAP+AP8DwD4AAAAAAAADv//8gAAYYP54AAAAAADwAAH8AP8DwHwAAAAAAAAB///8gAAY4P84AAAAAAHwHwH8AH8DgHwAAAAAAAAA3//5gAAAwP88AAAAAAHgP4H4AH8DAfgAAAAAAAAA///5AAABwP+cAAAAAAHgf8H4AH8AA/AAAAAAAAAAf//zAAABgP+eAAAAAAHgf8P4AD8AB+AAAAAAAAAAP//jAAADgP+OAAAAAAHAf//wMD8AB+AAAAAAAAAAP//CAAAHAP/OAAAAAAHAf//wMB8AA+AAAAAAAAAAG/+GAAAGAP/PAAAAAAHAf//gOB8AA/AAAAAAAAAAGf8MAAAOAP/HAAAAAAHAf+PgMB8AAfAAAAAAAAAAGDgcAAAcAP/nAAAAAAHgf8PgAA8AgPgAAAAAAAAAHAA4AAA4AP/ngAAAAAHgf4HAAA8BwHwAAAAAAAAADgDwAABwAP/jgAAAAAHgP4HAAA8BwDwAAAAAAAAAB+fAAADgAP/zgAAAAADgPwHAAAcD4D4AAAAAAAAAAf8AAAHAAf/zgAAAAADwBAOA/AcD8B4AAAAAAAAAAB4AAAOAA//zwAAAAADwAAOB/gMD8B4AAAAAAAAAABwAAA8AB//xwAAAAAD4AAeB/wMD+A8AAAAAAAAAADgAAzwAH//5wAAAAAD8AA+D/wMD+A8AAAAAAAAAAHwAD/gAP//5wAAB/4H/AB+D/4eD/B8AAAAAAAAAAO+AH/AAf3/5wAAH////wP/H/4/H/j8B/gAAAAAAAcP//DAB/n/54AAf//////////////+P/4AAAAAAB4D/+BgH+H/54AB//////////////////8AAAAAAD4AAMAgP8D/44AD///////////////////AAAAAAP4AAMAh/wD/84AH/////9/////////////gAAAAAf4AAMAn/gD/84AP/gH//AH////////////gAAAAB/8AAMB+HgD/84Af8AB/4AB///B//wf//A/wAAAAH/8AAcDgAwD/84A/4AAfgAAf/8Af/AH/8AfwAAAAf//gA4AAAYB/84A/gAAAAAAP/4AP+AD/4AP4AAAB////lwAAAID/84B/AAAAAAAP/wAP8AB/4AH4AAAH/////wAAAIH/84B/AAAAAAAH/wAH8AB/wAH4AAAf/////gAAAoP/84D+AAAAAAAD/wAH4AB/wAD4AAB//////gAAAwf/84D8AAAAAAAD/gAH4AA/wAD8AAH//////wAAAx//84D8AAAAAAAD/gAD4AA/gAD8AAf//////wAAAz//84D8AAAAAAAB/gAD4AA/gAD8AD//+AP//wAAB/8/84H8AAAAAAAB/gAD4AA/gAD8AP/gAAAD/wAAA/4f84H4AAAAAAAB/gAD4AA/gAD8AeAAAAAAAAAAAfgf84H4AAAAAAAB/gAD4AA/gAD8A4AAAAAAAAAAAfAf84H4AAAAAAAB/gAD4AA/gAD8AwAAAAAAAAAAA+AP84H4AA4AA4AB/gAD4AA/gAD8AwAAAAAAAAAAA4AP44H4AA4AA4AB/gAD4AA/gAD8AwAAAAAAAAAAA4AP54H4AB4AB4AB/gAD4AA/gAD8AwAAAAAAAAAAAwAH54H4AB4AB4AB/gAD4AA/gAD8AwAAAAAAAAAAAwAH5wH4AB4AB4AB/gAD4AA/gAD8A4AAAAAAAAAAAwAH5wH4AB4AB4AB/gAD4AA/gAD4AYAAAAAAAAAABwAf5wH4AB4AB4AB/gAD4AA/gAD4AcAAAAAAAAAAHgA/zwH4AB4AB4AB/gAD4AA/gAD4APAAAAAAAAAAPAB/zwH4AB4AB4AB/gAD4AA/gAD4AHgAAAAAAAAA8AD/zgH4AB4AB4AB/gAD4AA/gAD4ABgAAAAAAADD4AH8zgH4AB4AB4AB/gAD4AA/gAD4ABgAAAAAAAH/AAfwngH4AB4AB4AB/gAD4AA/gAD4AAgAAAAAAHOAAA/gHgH4AB4AB4AB/gAH4AA/gAD4AAgAAAAAAP8AAB/AHAH4AA4AB4AB/gAH4AA/gAD8AAwAAAAAM/wAAH+AHAH4AA4AB4AB/gAH4AA/gAD8AAwAAAAAf4AAAf4APAH4AA4AB4AB/gAH4AA/gAD8AAYAAAAA/gAAB/wAOAH4AA4AB4AB/gAH4AA/gAD+AAcAAAADwAAAH/AAeAH4AA4AB4AB/gAH4AA/gAD/AAPAAAYPwAAAf+AAeAH4AA4AB4AB/gAD4AA/wAB/gAD4AAw/wAAD/4AAcAH4AA4AB4AB/gAD4AB/wAA/wAADADz/4AAf/gAA8AH4AA4AB4AB/gADwAB/wAAfwAAB8f//4Af/+AAA4AH4AA4AB4AB/gAAAAB/wAAP4AAA////////wAAB4AH4AA4AB4AB/wAAAAB/wAAP4AAAP///////AAARwAH4AA4AB4AB/wAAAAB/4AAH4AAAAP/////wAAAjwAH4AA4AB4AB/wAAAAD/4AAH4AAAAH////4AAADjgAH4AA4AB4AB/wAAAAD/4AAD8AAAAH///gAAAAPHgAH4AB4AB4AB/4AAAAH/8AAD8AAAAD///gAAAA/HAAH4AB4AB4AB/4AAAAH/8AAD8AAAAD///wAAAD+PAAH4AB4AB4AB/8AAAAP/+AAD4AAAAB///wAAAf+eAAD8AB4AB4AB/8AAAAf//AAH4AAAAA///4AAD/8eAAD8AB8AD8AD/+AAAA///gAH4AAAAA///8AA//w8AAD+AD+AD8AD//AAAB/x/wAP4AAAAAf///////B4AAD/AH+AH+AH//gAAD/g/4AfwAAAAAf//////4B4AAB/gf/gf/gf//4AAP/Af+A/wAAAAAP//////ADwAAB/////////4f+AA/+AP///gAAAAAH/////wAHgAAA/////////wP/4P/8AH///gAAAAAD///4AAAPAAAAf////////gH////4AB///AAAAAAD///wAAAfAAAAP/////v//AD////wAA//8AAAAAAB///4AAA+AAAAD/8D/8D/8AA////AAAP/4AAAAAAA///4AAB8AAAAAfwA/wA/wAAP//8AAAB/AAAAAAAA///8AAB4AAAAAAAAAAAAAAAB//gAAAAAAAAAAAAAf//+AADwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///AAPgAAAAAAAAAAAAAAAAAAAAAAEAAAAAAAAAH///gAfAAAAAAAAAAAAAAAAAAAAAAADwAAAAAAAAD///wA+AAAAAAAAAAAAAAAAAAAAAAAB4AAAAAAAAD///4B8AAAAAAAAAAAAAAAAAAAAAAAA+AAAAAAAAB///4D4AAAAAAAAAAAAAAAAAAAAAAAAfAAAAAAAAA///8HwAAAAAAAAAAAAAAAAAAAAAAAAPgAAAAAAAAf//4fgAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAP//w/AAAAAAAAAAAAAAAAAAAAAAAAAB8AAAAAAAAH//D8AAAAAAAAAAAAAAAAAAAAAAAAAA/AAAAAAAAD/+H4AAAAAAAAAAAAAAAAAAAAAAAAAAfwAAAAAAAB/wfgAAAAAAAAAAAAAAAAAAAAAAAAAAH4AAAAAAAAfB/AAAAAAAAAAAAAAAAAAAAAAAAAAAB/AAAAAAAAIH8AAAAAAAAAAAAAAAAAAAAAAAAAAAA/wAAAAAAAAfwAAAAAAAAAAAAAAAAAAAAAAAAAAAAP8AAAAAAAD/gAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/gAAAAAAf+AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf8AAAAAD/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH/wAAAA//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//4AA//4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH//////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA///4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA"};   // logo hitam putih, 1 titik = 1 bit
const _adaSimpanan = k => { try { return localStorage.getItem(k); } catch { return null; } };
/* Tablet Android sering menyamar jadi "Linux" (situs desktop), jadi Linux + layar sentuh dianggap Android juga */
const PERANGKAT_ANDROID = /Android/i.test(navigator.userAgent) || (/Linux/i.test(navigator.userAgent) && navigator.maxTouchPoints > 0);
function caraCetak(){ return _adaSimpanan("cakmul_printer") || (PERANGKAT_ANDROID && window.HALAMAN_KASIR ? "rawbt" : "biasa"); }
/* otomatis = cetak sendiri sesudah bayar; dapur = tiket dapur ikut; logo = gambar bebek di atas struk (bawaan nyala) */
function aturCetak(nama){ const v = _adaSimpanan("cakmul_cetak_" + nama); return v === null ? nama === "logo" : v === "1"; }

const _bersih = s => String(s ?? "").replace(/[·•]/g, "-").replace(/×/g, "x").replace(/[–—−]/g, "-").replace(/[‘’]/g, "'").replace(/[“”]/g, '"')
  .normalize("NFKD").replace(/[^\x20-\x7e]/g, "").replace(/ {2,}/g, " ").trim();
function _bungkus(teks, lebar = LEBAR_STRUK, indent = ""){
  const hasil = []; let b = "";
  for (let k of _bersih(teks).split(" ")){
    const muat = lebar - indent.length;
    while (k.length > muat){ if (b){ hasil.push(indent + b); b = ""; } hasil.push(indent + k.slice(0, muat)); k = k.slice(muat); }
    if (b && (b + " " + k).length > muat){ hasil.push(indent + b); b = k; } else b = b ? b + " " + k : k;
  }
  if (b) hasil.push(indent + b);
  return hasil.join("\n") + "\n";
}
function _duaSisi(a, b, lebar = LEBAR_STRUK){
  a = a.replace(/\s+$/, ""); b = _bersih(b);
  if (a.length + b.length + 1 <= lebar) return a + " ".repeat(lebar - a.length - b.length) + b + "\n";
  return _bungkus(a, lebar) + _bungkus(b, lebar).trimEnd().split("\n").map(x => x.padStart(lebar)).join("\n") + "\n";
}
const _E = {
  mulai: "\x1b@", kiri: "\x1ba\x00", tengah: "\x1ba\x01", tebal: "\x1bE\x01", tipis: "\x1bE\x00",
  biasa: "\x1d!\x00", tinggi: "\x1d!\x01", besar: "\x1d!\x11", garis: "-".repeat(LEBAR_STRUK) + "\n", akhir: "\n\n\n\n"   // printer kecil tanpa pisau: beri ruang sobek
};
function _logoEscPos(){
  const {lebar, tinggi, data} = LOGO_STRUK, b = lebar / 8;
  return "\x1dv0\x00" + String.fromCharCode(b & 255, b >> 8, tinggi & 255, tinggi >> 8) + atob(data) + "\n";
}
const _sumberStruk = t => ojolStruk(t) || (t.sumber === "online" ? "Online" : "Warung");

function strukEscPos(t){
  const j = jenisPesanan(t), E = _E;
  let s = E.mulai + E.tengah;
  if (aturCetak("logo")) s += _logoEscPos(); else s += E.tebal + E.besar + _bungkus(WARUNG.nama.toUpperCase(), 16) + E.biasa + E.tipis;
  s += _bungkus(WARUNG.alamatStruk || WARUNG.alamat || "") + (WARUNG.telp ? _bungkus("WA " + WARUNG.telp) : "");
  s += E.garis + (t.nomor ? E.tebal + E.besar + "#" + t.nomor + "\n" + E.biasa + E.tipis : "");
  if (j.jenis) s += E.tebal + _bungkus(j.jenis.toUpperCase() + (j.ket && !t.antar ? " - " + j.ket : "")) + E.tipis;
  s += E.kiri + _duaSisi("No.", noStruk(t)) + _duaSisi("Waktu", _waktuTampil(t)) + _duaSisi("Pesan", _sumberStruk(t));
  if (t.nama) s += _duaSisi("Nama", t.nama);
  if (t.antar && t.alamat) s += _bungkus(t.alamat);
  s += E.garis;
  for (const x of t.isi){
    s += E.tebal + _bungkus(x.nama) + E.tipis + (x.ket ? _bungkus(x.ket, LEBAR_STRUK, "  ") : "");
    s += _duaSisi(`  ${x.n} x ${_rp(x.harga)}`, _rp(x.n * x.harga));
  }
  s += E.garis;
  if (t.diskon) s += _duaSisi("Subtotal", _rp(t.total + t.diskon)) + _duaSisi(_bersih(t.promo || "Diskon"), "-" + _rp(t.diskon));
  s += E.tebal + E.tinggi + _duaSisi("TOTAL", _rp(t.total)) + E.biasa + E.tipis;
  s += _duaSisi("Bayar", ojolStruk(t) ? "Lewat aplikasi" : t.bayar === "utang" ? "Utang" : t.bayar === "qris" ? "QRIS" : "Tunai");
  if (t.uang) s += _duaSisi("Uang", _rp(t.uang)) + E.tebal + _duaSisi("Kembali", _rp(Math.max(0, t.uang - t.total))) + E.tipis;
  s += E.tebal + _duaSisi("Status", t.lunas ? "LUNAS" : "BELUM LUNAS") + E.tipis;
  if (t.catatan) s += _bungkus("Catatan: " + t.catatan);
  if (t.kasir) s += _duaSisi("Kasir", t.kasir);
  return s + E.garis + E.tengah + E.tebal + "Terima kasih\n" + E.tipis + E.kiri + E.akhir;
}

/* Tiket dapur: tanpa harga, huruf tinggi supaya terbaca dari jauh */
function tiketDapurEscPos(t){
  const j = jenisPesanan(t), E = _E;
  let s = E.mulai + E.tengah + E.tebal + "DAPUR\n" + E.besar + (t.nomor ? "#" + t.nomor + "\n" : "") + E.tinggi;
  if (j.jenis) s += _bungkus(j.jenis.toUpperCase() + (j.ket && !t.antar ? " - " + j.ket : ""));
  s += E.biasa + E.tipis + _bungkus(_waktuTampil(t) + (t.nama ? " - " + t.nama : "")) + E.kiri + E.garis;
  for (const x of t.isi) s += E.tebal + E.tinggi + _bungkus(`${x.n}x ${x.nama}`) + E.biasa + E.tipis + (x.ket ? _bungkus("> " + x.ket, LEBAR_STRUK, "   ") : "");
  if (t.catatan) s += E.garis + E.tebal + _bungkus("Catatan: " + t.catatan) + E.tipis;
  return s + E.garis + E.akhir;
}
function tesEscPos(){
  const E = _E;
  return E.mulai + E.tengah + (aturCetak("logo") ? _logoEscPos() : "") + E.tebal + E.tinggi + "TES CETAK\n" + E.biasa + E.tipis
    + "Printer sudah nyambung.\n" + E.kiri + E.garis + _duaSisi("Kiri", "Kanan") + "12345678901234567890123456789012\n" + E.garis + E.akhir;
}

/* Titipkan ke RawBT. Kalau aplikasinya belum ada, Chrome membuka alamat cadangan (halaman ini juga, dengan tanda #printer-belum-ada). */
const alamatRawBT = isi => "intent:base64," + btoa(isi) + "#Intent;scheme=rawbt;package=ru.a402d.rawbtprinter;S.browser_fallback_url="
  + encodeURIComponent(location.href.split("#")[0] + "#printer-belum-ada") + ";end;";
function bukaAlamatCetak(alamat){ location.href = alamat; }
function kirimRawBT(isi){
  let pindah = false; const tandai = () => { pindah = true; };
  addEventListener("blur", tandai, {once: true}); document.addEventListener("visibilitychange", tandai, {once: true});
  bukaAlamatCetak(alamatRawBT(isi));
  setTimeout(() => {
    removeEventListener("blur", tandai); document.removeEventListener("visibilitychange", tandai);
    if (!pindah && !document.hidden && window.cetakMungkinGagal) window.cetakMungkinGagal();
  }, 3000);
}
function _cekPrinterBelumAda(){
  if (location.hash !== "#printer-belum-ada") return;
  history.replaceState(history.state, "", location.href.split("#")[0]);
  if (window.printerBelumAda) window.printerBelumAda();
  else alert("Struk belum bisa dicetak. Aplikasi RawBT belum terpasang di HP/tablet ini.");
}
addEventListener("hashchange", _cekPrinterBelumAda);
addEventListener("load", _cekPrinterBelumAda);
