/* Tampilan pembeli ala aplikasi pesan makan (beranda, menu, pesanan, warung). Dimuat sesudah skrip index.html.
   Pilihan menu, hitungan, syarat kirim, QRIS, dan kirim ke kasir tetap fungsi asli index.html.
   Mode kasir (?mode=kasir) tidak memakai berkas ini maupun aplikasi.css. */
(() => {
if (MODE_KASIR) return;
const LOGO_SRC = "logo.svg", BEBEK_SRC = "foto/bebek.webp";
const FOTO_CSS = no => { const m = menuDari(no); return m && m.foto ? `url("${m.foto.replace(/\.jpg$/, ".webp")}")` : "none"; };
const garis = d => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const G = {
  rumah: garis('<path d="M4 11l8-7 8 7v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>'),
  menu: garis('<path d="M7 3v7a2.5 2.5 0 0 1-2.5 2.5V21M4.5 3v5M2 3v7a2.5 2.5 0 0 0 2.5 2.5M18 21v-7h-3V8c0-3 1.5-5 3-5z" transform="translate(1.5 0)"/>'),
  struk: garis('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>'),
  toko: garis('<path d="M4 10l1.5-6h13L20 10M4 10h16M5 10v10h14V10M10 20v-5h4v5"/>'),
  motor: garis('<circle cx="6" cy="17" r="2.8"/><circle cx="18" cy="17" r="2.8"/><path d="M8.8 17h6.4l2-6-1.7-5H13M3.5 12.5H10l2 4.5M4 9h5"/>'),
  tambah: garis('<path d="M12 5v14M5 12h14"/>'), kurang: garis('<path d="M5 12h14"/>'),
  sampah: garis('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13M10.5 11v5M13.5 11v5"/>'),
  kembali: garis('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  bawah: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  lokasi: garis('<path d="M12 21s7-6.1 7-11.5a7 7 0 0 0-14 0C5 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  jam: garis('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  chat: garis('<path d="M20.5 11.8a8.4 8.4 0 0 1-12.4 7.4L3.5 20.5l1.3-4.4a8.4 8.4 0 1 1 15.7-4.3z"/>')
};
const makanan = m => /^[PS]/.test(m.no);
const minuman = m => m.no.startsWith("M");
const lauk = m => /^S1[2-7]$/.test(m.no);
const KAT = [
  {k:"bebek",  n:"Bebek",       f:"S2",  s:m => makanan(m) && /Bebek/.test(m.nama) && !lauk(m)},
  {k:"ayam",   n:"Ayam",        f:"S3",  s:m => makanan(m) && /Ayam/.test(m.nama)},
  {k:"hitam",  n:"Bumbu hitam", f:"P1",  s:m => makanan(m) && /Bumbu Hitam/.test(m.nama)},
  {k:"bakar",  n:"Bakar",       f:"S7",  s:m => /Bakar/.test(m.nama)},
  {k:"kremes", n:"Kremes",      f:"S4",  s:m => makanan(m) && /Kremes|Kresjo/.test(m.nama)},
  {k:"lauk",   n:"Lauk",        f:"S12", s:lauk},
  {k:"minum",  n:"Minum",       f:"M1",  s:minuman},
  {k:"kemasan", n:"Kemasan",    f:"K3",  s:kemasan},
  {k:"semua",  n:"Semua",       f:"P10", s:() => true}
];
const SARING = [
  {n:"Pakai nasi",       s:m => m.no[0] === "P"},
  {n:"Tanpa nasi",       s:m => m.no[0] === "S" && !lauk(m)},
  {n:"Di bawah Rp20 ribu", s:m => makanan(m) && !lauk(m) && m.harga < 20000},
  {n:"Lauk tambahan",    s:lauk}
];
let layar = "beranda", kat = "semua", saring = 0;
const simpan = { baca(){ try { return JSON.parse(localStorage.getItem("cakmul_riwayat")) || []; } catch(e){ return simpan.isi || []; } },
                 tulis(d){ simpan.isi = d; try { localStorage.setItem("cakmul_riwayat", JSON.stringify(d)); } catch(e){} } };
const foto = (no, kelas = "") => `<span class="foto ${kelas}" style='background-image:${FOTO_CSS(no)}'></span>`;

/* ---- Rangka ---- */
document.body.insertAdjacentHTML("beforeend", `<div id="app">
  <div class="atas"><div class="atas-baris">${MEJA ? `<div class="cara" id="cara"></div>` : `<button class="cara" id="cara" aria-haspopup="dialog"></button>`}
    <div class="lencana"><span class="buka-tutup" id="buka-tutup"></span><span class="logo-kecil"><img src="${LOGO_SRC}" alt="Cak Mul"></span></div></div></div>
  <main id="layar" class="layar"></main>
  <div class="bawah-app"><button class="pil hilang" id="pil"></button><nav class="nav" id="nav" aria-label="Menu utama"></nav></div></div>`);
document.querySelector("#app .atas").append(document.querySelector(".cari"));
$("cari").placeholder = "Mau makan apa?";

const teksCara = () => pembeli.ambil === "antar" ? "Diantar ke rumah" : pembeli.ambil === "toko" ? (pembeli.makan === "sini" ? "Makan di warung" : "Dibungkus di warung") : "Ambil di warung";
function gambarKepala(){
  $("cara").innerHTML = MEJA ? `<small>Makan di sini</small><b>Meja ${MEJA}</b>` : `<small>Pesan untuk</small><b>${teksCara()} ${G.bawah}</b>`;
  const tutupNih = tokoTutup() || !lagiBuka, s = $("buka-tutup");
  s.classList.toggle("tutup", tutupNih); s.innerHTML = `<i></i>${tutupNih ? "Tutup" : "Buka"}`;
  $("nav").innerHTML = [["beranda","Beranda",G.rumah],["menu","Menu",G.menu],["pesanan","Pesanan",G.struk],["warung","Warung",G.toko]]
    .map(([k,n,i]) => `<button data-ke="${k}" class="${k===layar?"on":""}" ${k===layar?'aria-current="page"':""}>${i}<span>${n}</span></button>`).join("");
}
/* ---- Potongan ---- */
function isiAksi(m){
  const n = jumlahMenu(m.no);
  return n ? `<button data-kurang="${m.no}" aria-label="Kurangi ${m.nama}">${G.kurang}</button><span>${n}</span><button data-tambah="${m.no}" aria-label="Tambah ${m.nama}">${G.tambah}</button>`
           : `<button data-tambah="${m.no}" aria-label="Pesan ${m.nama}">${G.tambah}</button>`;
}
function petak(m){
  const habis = menuHabis(m.no);
  return `<div class="petak ${habis?"habis":""}"><button class="buka-menu" data-buka="${m.no}">${foto(m.no)}<span class="nm">${m.nama}</span><span class="hg">${teksHarga(m)}</span></button>
    ${habis ? `<span class="cap-m abu">Habis</span>` : `${kemasan(m) ? `<span class="cap-m po">${m.instan ? "Kurir instan" : "Pre-order"}</span>` : ""}${m.laris ? `<span class="cap-m">Paling laris</span>` : ""}<div class="aksi ${jumlahMenu(m.no)?"ada":""}" data-no="${m.no}" data-n="${jumlahMenu(m.no)}">${isiAksi(m)}</div>`}</div>`;
}
const urut = d => d.slice().sort((a,b) => (menuHabis(a.no) - menuHabis(b.no)) || (!!b.laris - !!a.laris));
const TAHAP = {baru:0, proses:1, siap:2, selesai:3};
function tahap(t){
  const i = TAHAP[t.status] ?? 0, akhir = t.antar ? "Diantar" : /makan di sini/i.test(t.toko || "") ? "Ke meja" : "Siap diambil";
  return `<div class="tahap">${["Diterima","Dimasak",akhir].map((x,k) => `<span class="${k<=i?"on":""}">${x}</span>`).join("")}</div>`;
}
const jalan = () => terakhir && !["selesai","batal"].includes(terakhir.status);
const kartuLacak = () => jalan() ? `<button class="lacak" data-lacak><span class="l-atas"><span>Pesanan #${terakhir.nomor}</span><span>${rp(terakhir.total)}</span></span><b>${teksStatus(terakhir)}</b>${tahap(terakhir)}</button>` : "";
const kartuLagi = r => `<div class="lagi">${foto(r.isi[0].no)}<div><b>${r.isi.map(x => (x.n > 1 ? x.n + "× " : "") + x.nama).join(", ")}</b><small>${rp(r.total)} · ${r.hari}</small></div><button data-lagi="${r.id}">Pesan lagi</button></div>`;

/* Warung tutup: dikasih tahu di beranda dan menu. Menu tetap bisa dilihat. */
const pitaTutup = () => tokoTutup() ? `<p class="pita-t"><b>${esc(teksTutup())}</b>Menu masih bisa dilihat, tapi pesanan belum bisa dikirim.</p>`
  : !lagiBuka ? `<p class="pita-t"><b>Warung lagi tutup</b>Buka setiap hari jam ${WARUNG.buka}.00–${WARUNG.tutup}.00.</p>` : "";

/* ---- Layar ---- */
function beranda(){
  const pr = promoAktif(), riwayat = simpan.baca(), pilih = urut(MENU.filter(m => !m.laris && SARING[saring].s(m)));
  return `${pitaTutup()}${kartuLacak()}
  <div class="bulat">${KAT.map(k => `<button data-kat="${k.k}">${foto(k.f)}${k.n}</button>`).join("")}</div>
  <div><div class="spanduk" id="spanduk">
    ${pr ? `<div class="slide kuning"><div class="isi-s"><b>${esc(teksPromo(pr))}</b><button data-kat="semua">Pilih menu</button></div></div>` : ""}
    ${MEJA || !ANTAR.aktif || !antarBuka ? "" : `<div class="slide"><div class="isi-s"><b>Diantar gratis sampai ${ANTAR.maksKm} km</b><p>Belanja minimal ${rp(ANTAR.minimal)}</p><button data-antar>Pilih antar</button></div><img class="bebek" src="${BEBEK_SRC}" alt=""></div>`}
    <div class="slide gelap"><div class="isi-s"><b>Bebek bumbu hitam khas Madura</b><p>Mulai ${rp(menuDari("S1").harga)}</p><button data-kat="hitam">Lihat menunya</button></div>${foto("P2","piring")}</div>
    ${MEJA || !WARUNG.pesananBanyak?.aktif ? "" : `<div class="slide kuning"><div class="isi-s"><b>Ada acara? Pesan banyak sekalian</b><p>Paling lambat H-${WARUNG.pesananBanyak.hMin}</p><a href="${$("info-banyak").href}" target="_blank" rel="noopener">Chat WA</a></div>${foto("P10","piring")}</div>`}
  </div><div class="titik-s" id="titik-s" aria-hidden="true"></div></div>
  <section class="pita-laris"><div class="kepala-b"><h2>Paling laris</h2></div><div class="dua">${MENU.filter(m => m.laris).map(petak).join("")}</div></section>
  ${riwayat.length ? `<section class="bagian"><div class="kepala-b"><h2>Pesan lagi</h2></div><div class="geser">${riwayat.slice(0,5).map(kartuLagi).join("")}</div></section>` : ""}
  <section class="bagian"><div class="kepala-b"><h2>Lagi pengen apa?</h2></div>
    <div class="saring">${SARING.map((s,i) => `<button data-saring="${i}" class="${i===saring?"on":""}" aria-pressed="${i===saring}">${s.n}</button>`).join("")}</div>
    <div class="dua">${pilih.slice(0,6).map(petak).join("")}</div>
    <div class="lihat-semua"><button data-kat="semua">Lihat semua menu</button></div></section>
  <section class="bagian"><div class="kepala-b"><h2>Minumnya sekalian</h2><button data-kat="minum">Semua</button></div><div class="geser">${MENU.filter(minuman).map(petak).join("")}</div></section>
  <section class="bagian"><div class="kepala-b"><h2>Kirim ke seluruh Indonesia</h2><button data-kat="kemasan">Semua</button></div><p class="ket-po">Sambal, bumbu, kremesan, dan kentang kemasan. Pre-order lewat WA.</p><div class="geser">${MENU.filter(kemasan).map(petak).join("")}</div></section>`;
}
function layarMenu(){
  const k = KAT.find(x => x.k === kat), chip = [KAT.at(-1), ...KAT.slice(0,-1)];
  const kelompok = kat === "semua" ? [["Pakai nasi",SARING[0].s],["Tanpa nasi",SARING[1].s],["Lauk tambahan",lauk],["Minum",minuman],["Kemasan, kirim ke seluruh Indonesia",kemasan]] : [["",k.s]];
  return `${pitaTutup()}<div class="saring" id="chip">${chip.map(x => `<button data-kat="${x.k}" class="${x.k===kat?"on":""}" aria-pressed="${x.k===kat}">${x.n}</button>`).join("")}</div>
  ${kat === "kemasan" ? `<p class="info-po"><b>Pre-order, bisa dikirim ke seluruh Indonesia</b>Masukkan ke keranjang, lalu kirim lewat WA. Stok ada: langsung dikirim setelah lunas. Stok kosong: 3 hari. Khusus ungkep cuma bisa pakai kurir instan dari Depok.</p>` : ""}${kelompok.map(([n,s],i) => `<section ${i ? 'class="bagian"' : ""}>${n ? `<div class="kepala-b"><h2>${n}</h2></div>` : ""}<div class="dua">${urut(MENU.filter(s)).map(petak).join("")}</div></section>`).join("")}`;
}
function layarPesanan(){
  const r = simpan.baca();
  return `<div class="judul-layar"><h1>Pesananmu</h1><p>Tersimpan di HP ini, tidak perlu daftar.</p></div>${kartuLacak()}
  ${r.length ? `<section class="bagian"><div class="kepala-b"><h2>Pernah dipesan</h2></div><div class="tumpuk">${r.map(kartuLagi).join("")}</div></section>`
    : `<div class="kosong"><img src="${BEBEK_SRC}" alt=""><b>Belum ada pesanan</b>Pesanan yang sudah dikirim muncul di sini.<br><button class="tombol-h" data-kat="semua">Pilih menu</button></div>`}`;
}
function layarWarung(){
  return `<div class="judul-layar"><h1>Warung Cak Mul</h1><p>Nasi bebek Madura, Pitara Depok</p></div>
  <div class="kartu-w"><div>${G.lokasi}<span><b>Alamat</b>${WARUNG.alamat}</span></div><div>${G.jam}<span><b>Jam buka</b>Setiap hari, ${WARUNG.buka}.00–${WARUNG.tutup}.00</span></div>
  <div>${G.motor}<span><b>Antar gratis</b>Sampai ${ANTAR.maksKm} km, belanja minimal ${rp(ANTAR.minimal)}</span></div><div>${G.chat}<span><b>WhatsApp</b>${waStrip(WARUNG.wa)}</span></div></div>
  <div class="dua-tombol"><a href="${WARUNG.peta}" target="_blank" rel="noopener">Buka peta</a><a href="https://wa.me/${WARUNG.wa}" target="_blank" rel="noopener">Chat WA</a></div>
  <p class="hak-c">Copyright © ${new Date().getFullYear()} Cak Mul<br>Hak cipta dilindungi.</p>`;
}
function layarCari(){
  const kata = rapiCari(kataCari).split(" "), d = MENU.filter(m => { const t = rapiCari(m.nama + " " + (m.ket || "")); return kata.every(k => t.includes(k)); });
  return d.length ? `<div class="kepala-b"><h2>${d.length} menu cocok</h2></div><div class="dua">${urut(d).map(petak).join("")}</div>`
    : `<div class="kosong"><img src="${BEBEK_SRC}" alt=""><b>"${esc(rapiCari(kataCari))}" tidak ada</b>Coba kata lain, misalnya bebek atau es teh.</div>`;
}
function ukur(){ document.querySelectorAll("#layar .petak .foto").forEach(f => f.closest(".petak").style.setProperty("--sisi", f.offsetWidth + "px")); }
function gambarLayar(gerak = true){
  const l = $("layar"), lagiCari = !!rapiCari(kataCari);
  document.querySelector("#app .cari").hidden = layar === "pesanan" || layar === "warung";
  document.querySelector("#app .cari").style.display = layar === "pesanan" || layar === "warung" ? "none" : "";
  l.innerHTML = lagiCari ? layarCari() : layar === "menu" ? layarMenu() : layar === "pesanan" ? layarPesanan() : layar === "warung" ? layarWarung() : beranda();
  l.classList.remove("masuk"); if (gerak){ void l.offsetWidth; l.classList.add("masuk"); }
  gambarKepala(); ukur();
  const sp = $("spanduk");
  if (sp){ const t = $("titik-s"), n = sp.children.length, aktif = () => { const i = Math.round(sp.scrollLeft / (sp.scrollWidth / n)); t.innerHTML = Array.from({length:n}, (_,k) => `<i class="${k===i?"on":""}"></i>`).join(""); }; aktif(); sp.addEventListener("scroll", aktif, {passive:true}); }
  const c = l.querySelector("#chip .on"); if (c) c.parentElement.scrollLeft = c.offsetLeft - 60;
}
function pindah(ke, k){ layar = ke; if (k) kat = k; kataCari = ""; $("cari").value = ""; $("cari-hapus").hidden = true; gambarLayar(); scrollTo(0, 0); }

/* ---- Sambungan ke fungsi asli ---- */
const sidikSetelan = () => JSON.stringify([setelanWarung.habis, setelanWarung.promo, setelanWarung.tutup, setelanWarung.tutup_ket, antarBuka, MENU.map(m => m.harga)]);
let habisLama = "", cariLama = "";
gambarMenu = () => {   // dipanggil tiap keranjang / setelan / kata cari berubah: tombol saja yang diganti, geseran tidak lompat
  const habis = sidikSetelan(), cari = rapiCari(kataCari);
  if (habis !== habisLama || cari !== cariLama){ habisLama = habis; cariLama = cari; if (cari) scrollTo(0,0); return gambarLayar(false); }
  document.querySelectorAll("#layar .aksi").forEach(a => { const n = jumlahMenu(a.dataset.no); if (+a.dataset.n === n) return;
    a.dataset.n = n; a.className = "aksi baru" + (n ? " ada" : ""); a.innerHTML = isiAksi(menuDari(a.dataset.no)); });
};
const hitungAsli = hitung;
const jumlahPO = () => po.reduce((a,p) => a + p.n, 0), totalPO = () => po.reduce((a,p) => a + p.n * hargaK(menuDari(p.no), p.bagian), 0);
hitung = () => { const h = hitungAsli(), p = $("pil"), q = jumlahPO(); p.classList.toggle("hilang", !h.jml && !q);
  if (h.jml || q) p.innerHTML = `${foto((q && !h.jml ? po : pesanan).at(-1).no)}<span>Lihat keranjang<small>${[h.jml ? `${h.jml} item` : "", q ? `${q} pre-order` : ""].filter(Boolean).join(", ")}</small></span><strong>${rp(h.total + totalPO())}</strong>`;
  return h; };
gambarAntre = () => { if (layar === "beranda" || layar === "pesanan") { const y = scrollY; gambarLayar(false); scrollTo(0, y); } };
gambarStatus = (asli => () => { asli(); gambarKepala(); })(gambarStatus);

const kelas = k => { $("lembar").className = "lembar " + k; };
gambarPilihan = (asli => () => { asli(); kelas("l-rincian"); const m = menuDari(opsiNo);
  if (!adaPilihan(m)) [...$("lembar").querySelectorAll(".opsi-grup")].pop()?.remove(); })(gambarPilihan);
areaLanjut = h => { const a = cekData(h); return `<div class="kaki-k">${a ? `<p class="alasan-kirim">${a}</p>` : ""}<button class="tombol-besar" data-aksi="lanjut"><span>Lanjut bayar</span><span>${rp(h.total)}</span></button></div>`; };
gambarCek = h => { kelas("l-penuh");
  $("lembar").innerHTML = `<div class="k-kepala"><button data-aksi="tutup" aria-label="Kembali">${G.kembali}</button><div><h2>Keranjang</h2><p>${h.jml} item dari Cak Mul</p></div><button class="teks-m" data-kosongkan>Kosongkan</button></div>${tabKeranjang("makan")}
    ${pemberitahuan ? `<p class="pemberitahuan">${esc(pemberitahuan)}</p>` : ""}${tokoTutup() ? `<p class="pemberitahuan">${esc(teksTutup())}. Pesanan belum bisa dikirim.</p>` : ""}
    <div class="kotak">${pesanan.map(p => { const m = menuDari(p.no), ket = keteranganPilihan(p); return `<div class="baris"><div class="mini foto" style='background-image:${FOTO_CSS(p.no)}'></div><div class="nm">${m.nama}${ket ? `<em>${ket}</em>` : ""}<small>${rp(hargaSatu(p)*p.n)}</small></div>
      <div class="kecil"><button data-k-kurang="${p.kunci}" aria-label="${p.n === 1 ? "Hapus" : "Kurangi"} ${m.nama}">${p.n === 1 ? G.sampah : G.kurang}</button><span>${p.n}</span><button class="tambah" data-k-tambah="${p.kunci}" aria-label="Tambah ${m.nama}">${G.tambah}</button></div></div>`; }).join("")}
      <button class="baris-tambah" data-aksi="tutup">${G.tambah} Tambah menu lain</button></div>
    ${kotakAntar(h.subtotal)}${kotakJam()}
    <div class="opsi-grup"><h4>${MEJA ? "Atas nama siapa?" : "Nama & nomor WA"}</h4><label class="label" for="isi-nama">Nama kamu</label><input class="isian" id="isi-nama" value="${esc(pembeli.nama)}" placeholder="mis. Bu Sri" maxlength="40" autocomplete="name">
      ${MEJA ? "" : `<label class="label" for="isi-wa">Nomor WA ${pembeli.ambil === "toko" ? "<small>(boleh kosong)</small>" : "<small>(untuk kabar pesanan)</small>"}</label><input class="isian" id="isi-wa" value="${esc(pembeli.wa)}" placeholder="mis. 0812-3456-7890" maxlength="20" inputmode="tel" autocomplete="tel">`}</div>
    <div id="area-jumlah">${isiJumlah(h)}</div>${tombolBantuan()}<div id="area-lanjut" style="display:contents">${areaLanjut(h)}</div>`;
  gambarKepala(); };
gambarBayar = (asli => h => { asli(h); kelas("l-penuh"); const l = $("lembar"); l.querySelector(".tutup-x").remove(); l.querySelector("h2").remove();
  l.insertAdjacentHTML("afterbegin", `<div class="k-kepala"><button data-aksi="kembali" aria-label="Kembali">${G.kembali}</button><div><h2>Bayar</h2><p>Periksa lagi sebelum dikirim</p></div></div>`); })(gambarBayar);
gambarTerkirim = (asli => () => { const t = terakhir, d = simpan.baca();
  if (!d.some(x => x.id === t.id)){ d.unshift({id:t.id, total:t.total, hari:new Date().toLocaleDateString("id-ID",{day:"numeric",month:"short"}), isi:t.isi}); simpan.tulis(d.slice(0,10)); }
  asli(); kelas("l-penuh"); $("lembar").querySelector(".terkirim").insertAdjacentHTML("beforeend", `<div class="lacak-l">${tahap(t)}</div>`); })(gambarTerkirim);

/* Keranjang pre-order kemasan: dikumpulkan dulu, lalu jadi satu pesan WA */
const tabKeranjang = kini => !pesanan.length || !po.length ? "" : `<div class="tab-k">${[["makan","Dari warung",pesanan.reduce((a,p) => a + p.n, 0)],["po","Pre-order",jumlahPO()]]
  .map(([k,n,j]) => `<button data-tab-k="${k}" class="${k===kini?"on":""}" aria-pressed="${k===kini}">${n} (${j})</button>`).join("")}</div>`;
const penerima = {nama:"", kota:""};
const teksPO = () => `Halo ${WARUNG.nama}, saya mau pre-order:\n${po.map(p => { const m = menuDari(p.no); return `- ${m.nama}${p.bagian ? ` (${p.bagian})` : ""}${m.instan ? ", kurir instan" : ""}, ${p.n} pcs, ${rp(hargaK(m,p.bagian)*p.n)}`; }).join("\n")}\nTotal ${rp(totalPO())}, belum ongkir\n\nNama: ${penerima.nama || pembeli.nama || ""}\nDikirim ke: ${penerima.kota}\nMohon info stok, ongkir, dan QRIS-nya.`;
function gambarPO(){
  lembarJenis = "po"; kelas("l-penuh");
  $("lembar").innerHTML = `<div class="k-kepala"><button data-aksi="tutup" aria-label="Kembali">${G.kembali}</button><div><h2>Keranjang</h2><p>${jumlahPO()} kemasan pre-order</p></div><button class="teks-m" data-kosong-po>Kosongkan</button></div>${tabKeranjang("po")}
    <div class="kotak">${po.map((p,i) => { const m = menuDari(p.no); return `<div class="baris"><div class="mini foto" style='background-image:${FOTO_CSS(p.no)}'></div><div class="nm">${m.nama}${p.bagian ? `<em>${p.bagian}</em>` : ""}<small>${rp(hargaK(m,p.bagian)*p.n)}</small></div>
      <div class="kecil"><button data-po-kurang="${i}" aria-label="${p.n === 1 ? "Hapus" : "Kurangi"} ${m.nama}">${p.n === 1 ? G.sampah : G.kurang}</button><span>${p.n}</span><button class="tambah" data-po-tambah="${i}" aria-label="Tambah ${m.nama}">${G.tambah}</button></div></div>`; }).join("")}
      <button class="baris-tambah" data-po-lain>${G.tambah} Tambah kemasan lain</button></div>
    <div class="opsi-grup"><h4>Dikirim ke mana?</h4><label class="label" for="po-nama">Nama kamu</label><input class="isian" id="po-nama" value="${esc(penerima.nama || pembeli.nama || "")}" placeholder="mis. Bu Sri" maxlength="40" autocomplete="name">
      <label class="label" for="po-kota">Kota dan kecamatan</label><input class="isian" id="po-kota" value="${esc(penerima.kota)}" placeholder="mis. Coblong, Bandung" maxlength="60"></div>
    ${po.some(p => menuDari(p.no).instan) ? `<p class="info-po"><b>Ungkep khusus kurir instan</b>Cuma untuk daerah yang terjangkau kurir instan dari Depok.${po.some(p => !menuDari(p.no).instan) ? " Produk lain tetap bisa dikirim ke seluruh Indonesia." : ""}</p>` : ""}
    ${po.every(p => menuDari(p.no).instan) ? `<p class="info-po">Stok ada: langsung dikirim setelah lunas. Stok kosong: 3 hari. Bayar pakai QRIS. Harga belum termasuk ongkir. Stok dan ongkir dikabari lewat WA.</p>` : `<p class="info-po"><b>Pre-order, bisa dikirim ke seluruh Indonesia</b>Stok ada: langsung dikirim setelah lunas. Stok kosong: 3 hari. Dikirim dari Depok, bayar pakai QRIS. Harga belum termasuk ongkir. Stok dan ongkir dikabari lewat WA.</p>`}
    <div class="kaki-k"><a class="tombol-besar" id="kirim-po" href="${linkWA(teksPO())}" target="_blank" rel="noopener"><span>Pesan lewat WA</span><span>${rp(totalPO())}</span></a></div>`;
}
function bukaPO(){ gambarPO(); buka(); }
$("lembar").addEventListener("input", e => { const k = {"po-nama":"nama","po-kota":"kota"}[e.target.id]; if (!k) return; penerima[k] = e.target.value.trim(); $("kirim-po").href = linkWA(teksPO()); });

function bukaCara(){
  lembarJenis = "cara"; kelas("l-cara"); const lewat = ambilLewat();
  const b = (k, i, j, s, mati) => `<button class="p-cara" data-cara="${k}" ${mati ? "disabled" : ""} aria-pressed="${pembeli.ambil===k}">${i}<span><b>${j}</b><small>${s}</small></span><i class="cara-titik ${pembeli.ambil===k?"on":""}"></i></button>`;
  $("lembar").innerHTML = `<button class="tutup-x" data-aksi="tutup" aria-label="Tutup">${ikonSiluet("silang",.62)}</button><h2>Pesan untuk apa?</h2>
    ${b("ambil",G.toko,"Ambil di warung","Pilih jam, lalu ambil",lewat)}${!ANTAR.aktif ? "" : b("antar",G.motor,"Diantar ke rumah",antarBuka ? `Gratis sampai ${ANTAR.maksKm} km, minimal ${rp(ANTAR.minimal)}` : "Sedang tutup karena ramai",!antarBuka)}${b("toko",G.menu,"Sudah di warung","Makan di sini atau dibungkus")}`;
  buka();
}
const kurangPO = i => { if (--po[i].n < 1) po.splice(i, 1); };
function terbang(no, dari){   // foto kecil meluncur ke keranjang
  if (matchMedia("(prefers-reduced-motion:reduce)").matches || !dari) return;
  const a = dari.getBoundingClientRect(), b = $("pil").getBoundingClientRect(), e = document.createElement("div");
  e.className = "terbang"; e.style.backgroundImage = FOTO_CSS(no); e.style.left = a.left + a.width/2 - 32 + "px"; e.style.top = a.top + a.height/2 - 32 + "px"; document.body.append(e);
  const x = b.left + 30 - (a.left + a.width/2), y = innerHeight - 110 - (a.top + a.height/2);
  e.animate([{transform:"none",opacity:1},{transform:`translate(${x*.45}px,${y*.35-40}px) scale(.9)`,opacity:1,offset:.45},{transform:`translate(${x}px,${y}px) scale(.5)`,opacity:.3}], {duration:520,easing:"cubic-bezier(.4,0,.3,1)"}).onfinish = () => e.remove();
}
$("app").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (b.id === "cara") return bukaCara();
  if (b.id === "pil") return pesanan.length ? bukaKeranjang() : bukaPO();
  if (d.ke) return pindah(d.ke, d.ke === "menu" ? "semua" : null);
  if (d.kat) return pindah("menu", d.kat);
  if (d.saring){ saring = +d.saring; const y = scrollY, g = b.parentElement.scrollLeft; gambarLayar(false); scrollTo(0, y); document.querySelector("#layar .saring").scrollLeft = g; return; }
  if ("antar" in d){ pembeli.ambil = "antar"; pindah("menu","semua"); return kabar("Diantar. Alamat diisi di keranjang.", 1800); }
  if ("lacak" in d){ gambarTerkirim(); return buka(); }
  if (d.lagi){ const r = simpan.baca().find(x => String(x.id) === d.lagi); let n = 0;
    r.isi.forEach(x => { const m = menuDari(x.no); if (m && !menuHabis(x.no) && !(pilihBagian(m) && !x.bagian)){ tambahKePesanan(x.no, x.bagian || "", /Bumbu dipisah/.test(x.ket || ""), x.extra || [], x.n); n++; } });
    segarkan(); return n ? bukaKeranjang() : kabar("Maaf, menunya sedang habis."); }
  const no = d.tambah || d.buka;
  if (no){ if (menuHabis(no)) return kabar("Maaf, menu ini sedang habis.");
    if (d.buka || adaPilihan(menuDari(no))) return bukaPilihan(no);
    tambahKePesanan(no, "", false, [], 1); terbang(no, b.closest(".petak").querySelector(".foto")); return segarkan(); }
  if (d.kurang){ if (kemasan(menuDari(d.kurang))) kurangPO(po.findLastIndex(p => p.no === d.kurang)); else kurangiMenu(d.kurang); segarkan(); }
});
$("tirai").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset, i = +(d.poTambah ?? d.poKurang);
  if (d.tabK){ e.stopPropagation(); return d.tabK === "po" ? bukaPO() : bukaKeranjang(); }
  if (d.poTambah || d.poKurang){ e.stopPropagation(); if (d.poTambah) po[i].n++; else kurangPO(i); segarkan(); return po.length ? gambarPO() : tutup(); }
  if ("poLain" in d){ e.stopPropagation(); tutup(); return pindah("menu","kemasan"); }
  if ("kosongPo" in d){ e.stopPropagation(); po.length = 0; segarkan(); return tutup(); }
  if (d.aksi === "simpan" && kemasan(menuDari(opsiNo)) && (opsiBagian || !menuDari(opsiNo).pilih)){ e.stopPropagation();
    const ada = po.find(p => p.no === opsiNo && p.bagian === opsiBagian); if (ada) ada.n += opsiN; else po.push({no:opsiNo, bagian:opsiBagian, n:opsiN});
    terbang(opsiNo, $("lembar").querySelector(".gbr")); segarkan(); return tutup(); }
  if (b.dataset.aksi === "simpan"){ if (!(pilihBagian(menuDari(opsiNo)) && !opsiBagian)) terbang(opsiNo, $("lembar").querySelector(".gbr")); return; }
  if (b.dataset.cara){ pembeli.ambil = b.dataset.cara; gambarKepala(); return tutup(); }
  if ("kosongkan" in b.dataset){ pesanan.length = 0; segarkan(); return tutup(); }
}, true);
addEventListener("resize", ukur);

habisLama = sidikSetelan();
gambarLayar(false); hitung();
})();
