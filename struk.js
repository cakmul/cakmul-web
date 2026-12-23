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

/* Pesanan ojol (dicatat kasir): nama aplikasinya. Kosong kalau bukan ojol. */
const OJOL_STRUK = {gofood: "GoFood", grabfood: "GrabFood", shopeefood: "ShopeeFood"};
function ojolStruk(t){ return (t && OJOL_STRUK[t.sumber]) || ""; }

/* Jenis pesanan: GoFood / GrabFood / ShopeeFood / Dine in / Take away / Diantar */
function jenisPesanan(t){
  if (ojolStruk(t)) return {jenis: ojolStruk(t), ikon: "🛵", ket: ""};
  if (t.antar) return {jenis: "Diantar", ikon: "🛵", ket: t.alamat || ""};
  if (t.toko && /dine/i.test(t.toko)) return {jenis: "Dine in", ikon: "🍽️", ket: (t.toko.split("·")[1] || "").trim()};
  if (t.toko) return {jenis: "Take away", ikon: "🥡", ket: ""};
  if (t.jam_ambil) return {jenis: "Take away", ikon: "🥡", ket: `Ambil jam ${t.jam_ambil}`};
  return {jenis: "", ikon: "", ket: ""};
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
    : `🥡 *Take away* · ambil di warung${t.jam_ambil ? ` jam *${t.jam_ambil}*` : ""}`;
  const no = noStruk(t);
  return [`🧾 *STRUK PESANAN ${WARUNG.nama.toUpperCase()}*`,
    no ? `No. struk: *${no}*` : "Pesanan baru",
    _waktuTampil(t),
    t.nama ? `Nama: *${t.nama}*` : "",
    t.wa ? `WA: ${String(t.wa).replace(/^62/, "0")}` : "",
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
    ${WARUNG.alamat ? `<div class="s-kecil">${_esc(WARUNG.alamat)}</div>` : ""}
    ${WARUNG.telp ? `<div>Telp ${_esc(WARUNG.telp)}</div>` : ""}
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
