/* Data menu Cak Mul. Dipakai halaman pembeli (index.html), kasir, dan pemilik.
   Ubah harga, nama, atau menu di sini saja. */
/* ====== UBAH DI SINI ====== */
const WARUNG = {
  nama: "Cak Mul",
  logo: "",                     // nanti diisi file logo, mis. "logo cak mul.png" (kosong = pakai tulisan)
  wa: "6289503664949",          // nomor WA admin, pakai 62 di depan (0895-0366-4949)
  alamat: "Dekat Klinik Bahar Medika, Jl. Pitara Depan Perumahan Graha Citra Pitara, Rangkapan Jaya, Kec. Pancoran Mas, Kota Depok, Jawa Barat 16436",
  telp: "0895-0366-4949",       // nomor WA warung (dicetak di struk)
  peta: "https://maps.google.com/?cid=13165807393206079148",   // Nasi Bebek Madura Mul Pitara di Google Maps
  alamatStruk: "Jl. Pitara, depan Perum Graha Citra Pitara, Depok",   // alamat pendek untuk struk kertas
  buka: 11, tutup: 23,          // jam buka dan tutup
  // Isi kode QRIS dari stand (dibaca dari fotonya). Web menambahkan nominal total otomatis.
  // Kosongkan ("") kalau belum mau terima QRIS.
  qris: "00020101021126670016COM.NOBUBANK.WWW01189360050322500000970214260331000001910303UMI51440014ID.CO.QRIS.WWW0215ID10264997617690303UMI5204581253033605802ID5915NASI  BEBEK MUL6005DEPOK61051640062070703A016304D93F",
  namaQris: "NASI BEBEK MUL",             // nama yang muncul di aplikasi pembeli saat scan
  // Antar gratis: jarak maksimal (km, garis lurus dari warung) dan minimal belanja.
  // lat/lng = titik warung di Google Maps (tekan lama di peta → angka seperti -6.40, 106.81). null = jarak dicek kasir.
  antar: {aktif: true, maksKm: 1, minimal: 50000, estimasi: "30 menit – 1 jam", lat: -6.4103861, lng: 106.8004141},  // estimasi sampai, dihitung dari pembayaran
  // Info pesanan jumlah banyak (acara, kantor, hajatan): lewat WA, paling lambat H-berapa.
  pesananBanyak: {aktif: true, hMin: 3}
};
// Kategori: urutan tombol di samping/atas (paling atas selalu "Semua Menu"). warna = warna kotak pengganti foto.
const KATEGORI = [
  {kode:"P", nama:"Paket",   sub:"Dengan nasi",                ikon:"mangkok", warna:["#D42518","#F86015"]},
  {kode:"S", nama:"Satuan",  sub:"Tanpa nasi & lauk tambahan", ikon:"ayam",    warna:["#19532B","#9ABC04"]},
  {kode:"M", nama:"Minum",   sub:"Dingin & hangat",            ikon:"gelas",   warna:["#F86015","#FFCA26"]},
  {kode:"K", nama:"Kemasan", sub:"Pre-order, kirim se-Indonesia", ikon:"botol",   warna:["#D42518","#FFCA26"]}
];
// Sesuai menu asli Cak Mul (desain/menu asli Cak Mul.jpg).
// ket = keterangan singkat di bawah nama (SEMENTARA, dibuat dari nama menu; ganti sesuai Cak Mul).
// laris:true = diberi tanda jempol "Paling laris".
// foto: nanti diisi nama file foto, mis. foto:"foto/P1.jpg" (kosong = gambar siluet)
const MENU = [
  {no:"P1",  nama:"Nasi Bebek Bumbu Hitam Sedang", harga:23000, ket:"Nasi putih + bebek bumbu hitam + sambel merah, porsi sedang", foto:"foto/P1.jpg"},
  {no:"P2",  nama:"Nasi Bebek Bumbu Hitam Besar",  harga:38000, ket:"Nasi putih + bebek bumbu hitam + sambel merah, porsi besar", laris:true, foto:"foto/P2.jpg"},
  {no:"P13", nama:"Nasi Bebek Bumbu Hitam Super Jumbo", harga:40000, ket:"Nasi putih + bebek bumbu hitam + sambel merah, porsi super jumbo", foto:"foto/P2.jpg"},   // foto sementara: pakai foto ukuran Besar
  {no:"P3",  nama:"Nasi Ayam Bakar",               harga:22000, ket:"Nasi putih + ayam bakar + sambel merah", foto:"foto/P3.jpg"},
  {no:"P4",  nama:"Nasi Ayam Kremes",              harga:22000, ket:"Nasi putih + ayam kremes + sambel merah", foto:"foto/P4.jpg"},
  {no:"P5",  nama:"Nasi Ayam Bumbu Hitam",         harga:22000, ket:"Nasi putih + ayam bumbu hitam + sambel merah", foto:"foto/P5.jpg"},
  {no:"P6",  nama:"Nasi Ayam Penyet Cabe Ijo",     harga:22000, ket:"Nasi putih + ayam penyet cabe ijo + sambel merah", foto:"foto/P6.jpg"},
  {no:"P7",  nama:"Nasi Bebek Bakar Sedang",       harga:23000, ket:"Nasi putih + bebek bakar + sambel merah, porsi sedang", foto:"foto/P7.jpg"},
  {no:"P8",  nama:"Nasi Bebek Bakar Besar",        harga:38000, ket:"Nasi putih + bebek bakar + sambel merah, porsi besar", foto:"foto/P8.jpg"},
  {no:"P14", nama:"Nasi Bebek Bakar Super Jumbo", harga:40000, ket:"Nasi putih + bebek bakar + sambel merah, porsi super jumbo", foto:"foto/P8.jpg"},   // foto sementara: pakai foto ukuran Besar
  {no:"P9",  nama:"Nasi Bebek Kremes Sedang",      harga:23000, ket:"Nasi putih + bebek kremes + sambel merah, porsi sedang", foto:"foto/P9.jpg"},
  {no:"P10", nama:"Nasi Bebek Kremes Besar",       harga:38000, ket:"Nasi putih + bebek kremes + sambel merah, porsi besar", laris:true, foto:"foto/P10.jpg"},
  {no:"P15", nama:"Nasi Bebek Kremes Super Jumbo", harga:40000, ket:"Nasi putih + bebek kremes + sambel merah, porsi super jumbo", foto:"foto/P10.jpg"},   // foto sementara: pakai foto ukuran Besar
  {no:"P11", nama:"Nasi Ayam Ketumbar",            harga:15000, ket:"Nasi putih + ayam ketumbar + sambel merah", foto:"foto/P11.jpg"},
  {no:"P12", nama:"Nasi Ayam Kresjo",              harga:22000, ket:"Nasi putih + ayam kresjo (kremes ijo) + sambel merah", foto:"foto/P12.jpg"},

  {no:"S1",  nama:"Bebek Bumbu Hitam Sedang",      harga:18000, ket:"Bebek bumbu hitam + sambel merah, tanpa nasi, porsi sedang", foto:"foto/S1.jpg"},
  {no:"S2",  nama:"Bebek Bumbu Hitam Besar",       harga:33000, ket:"Bebek bumbu hitam + sambel merah, tanpa nasi, porsi besar", foto:"foto/S2.jpg"},
  {no:"S19", nama:"Bebek Bumbu Hitam Super Jumbo", harga:36000, ket:"Bebek bumbu hitam + sambel merah, tanpa nasi, porsi super jumbo", foto:"foto/S2.jpg"},   // foto sementara: pakai foto ukuran Besar
  {no:"S3",  nama:"Ayam Bakar",                    harga:17000, ket:"Ayam bakar + sambel merah, tanpa nasi", foto:"foto/S3.jpg"},
  {no:"S4",  nama:"Ayam Kremes",                   harga:17000, ket:"Ayam kremes + sambel merah, tanpa nasi", foto:"foto/S4.jpg"},
  {no:"S5",  nama:"Ayam Bumbu Hitam",              harga:17000, ket:"Ayam bumbu hitam + sambel merah, tanpa nasi", foto:"foto/S5.jpg"},
  {no:"S6",  nama:"Ayam Penyet Cabe Ijo",          harga:17000, ket:"Ayam penyet cabe ijo + sambel merah, tanpa nasi", foto:"foto/S6.jpg"},
  {no:"S7",  nama:"Bebek Bakar Sedang",            harga:18000, ket:"Bebek bakar + sambel merah, tanpa nasi, porsi sedang", foto:"foto/S7.jpg"},
  {no:"S8",  nama:"Bebek Bakar Besar",             harga:33000, ket:"Bebek bakar + sambel merah, tanpa nasi, porsi besar", foto:"foto/S8.jpg"},
  {no:"S20", nama:"Bebek Bakar Super Jumbo", harga:36000, ket:"Bebek bakar + sambel merah, tanpa nasi, porsi super jumbo", foto:"foto/S8.jpg"},   // foto sementara: pakai foto ukuran Besar
  {no:"S9",  nama:"Bebek Kremes Sedang",           harga:18000, ket:"Bebek kremes + sambel merah, tanpa nasi, porsi sedang", foto:"foto/S9.jpg"},
  {no:"S10", nama:"Bebek Kremes Besar",            harga:33000, ket:"Bebek kremes + sambel merah, tanpa nasi, porsi besar", foto:"foto/S10.jpg"},
  {no:"S21", nama:"Bebek Kremes Super Jumbo", harga:36000, ket:"Bebek kremes + sambel merah, tanpa nasi, porsi super jumbo", foto:"foto/S10.jpg"},   // foto sementara: pakai foto ukuran Besar
  {no:"S11", nama:"Ayam Kresjo",                   harga:17000, ket:"Ayam kresjo (kremes ijo) + sambel merah, tanpa nasi", foto:"foto/S11.jpg"},
  {no:"S12", nama:"Tempe",                         harga:2000, ket:"Lauk tambahan", foto:"foto/S12.jpg"},
  {no:"S15", nama:"Tahu",                          harga:2000, ket:"Lauk tambahan", foto:"foto/S15.jpg"},
  {no:"S16", nama:"Nasi Putih",                    harga:6000, ket:"Satu porsi nasi putih", foto:"foto/S16.jpg"},
  {no:"S13", nama:"Ati Ampela Bebek",              harga:10000, ket:"Lauk tambahan", foto:"foto/S13.jpg"},
  {no:"S14", nama:"Kepala Bebek Bumbu Hitam",      harga:10000, ket:"Lauk tambahan, pakai bumbu hitam", foto:"foto/S14.jpg"},
  {no:"S17", nama:"Kepala Bebek Biasa",            harga:7000, ket:"Lauk tambahan, tanpa bumbu hitam", foto:"foto/S17.jpg"},
  {no:"S18", nama:"Ayam Mentah",                   harga:15000, ket:"Per potong, belum dimasak", foto:"foto/S18.jpg", hanyaKasir:true},   // langganan kafe; pembeli online tidak melihat & tidak bisa pesan

  {no:"M1",  nama:"Es Teh Manis",                  harga:5000, ket:"Teh manis dingin", foto:"foto/M1.jpg"},
  {no:"M2",  nama:"Teh Manis Hangat",              harga:4000, ket:"Teh manis hangat", foto:"foto/M2.jpg"},
  {no:"M3",  nama:"Es Teh Tawar / Hangat",         harga:2000, ket:"Teh tawar, dingin atau hangat", foto:"foto/M3.jpg"},
  {no:"M4",  nama:"Es Jeruk",                      harga:7000, ket:"Jeruk dingin", foto:"foto/M4.jpg"},
  {no:"M5",  nama:"Le Mineral",                    harga:5000, ket:"Air mineral botol", foto:"foto/M5.jpg"},
  {no:"M6",  nama:"Teh Pucuk",                     harga:5000, ket:"Teh botol", foto:"foto/M6.jpg"},

  // Produk kemasan (Dapur Azka): pre-order lewat WA, tidak masuk keranjang dan tidak tampil di kasir & pemilik. Harga diubah di sini saja.
  // pilih = pembeli wajib pilih satu (level, rasa, isi). Harga: Shopee dibulatkan ke atas (Topan, 28 Des 2026).
  {no:"K1",  nama:"Sambal Hitam Sachet 30 gr",      harga:5000, ket:"Sambal hitam khas Madura, sekali pakai", foto:"foto/K1.jpg"},
  {no:"K2",  nama:"Sambal Hitam Toples 130 gr",     harga:25000, ket:"Sambal hitam khas Madura, cocok buat dibawa pergi", foto:"foto/K2.jpg"},
  {no:"K3",  nama:"Bumbu Hitam Botol 200 gr",       harga:34000, ket:"Bumbu hitam khas Madura, bisa pilih level pedas", foto:"foto/K3.jpg", pilih:{apa:"level", isi:["Tidak pedas", "Sedang", "Pedas"]}},
  {no:"K4",  nama:"Bumbu Hitam Jeriken",     harga:60000, ket:"Bumbu hitam khas Madura, ada 500 gr dan 1 kg", foto:"foto/K4.jpg", ukuran:{isi:["500 gr", "1 kg"], harga:{"500 gr":60000, "1 kg":110000}}, pilih:{apa:"level", isi:["Tidak pedas", "Sedang", "Pedas"]}},
  {no:"K5",  nama:"Kremesan Bu Siti 200 gr",        harga:31000, ket:"Kremesan renyah dalam toples", foto:"foto/K5.jpg", pilih:{apa:"rasa", isi:["Original", "Pedas Original", "Daun Jeruk", "Pedas Daun Jeruk"]}},
  {no:"K6",  nama:"Sambal Dapoer Azka 200 gr",      harga:34000, ket:"Sambal botol, tinggal pilih isinya", foto:"foto/K6.jpg", pilih:{apa:"rasa", isi:["Cumi", "Teri", "Cakalang Asap", "Ayam Suwir", "Rebon"]}},
  {no:"K7",  nama:"Ungkep Ayam / Bebek 1 Ekor",      harga:60000, ket:"Dipotong 4, tinggal digoreng, sudah dengan bumbu hitam", foto:"foto/K7.jpg", instan:true, pilih:{apa:"isi", isi:["Ayam", "Bebek"], harga:{"Ayam":60000, "Bebek":105000}}},
  {no:"K8",  nama:"Kerintang Kering Kentang 250 gr", harga:55000, ket:"Kentang kering renyah dan gurih dalam toples", foto:"foto/K8.jpg", pilih:{apa:"rasa", isi:["Original", "Pedas", "Pedas Daun Jeruk"]}},
];
// Pilihan di dalam menu (muncul saat tekan + di menu makanan)
const OPSI = {
  bagian: ["Paha", "Dada", "Sayap"],         // menu ayam & bebek: pembeli wajib pilih bagian
  pisahBumbu: true,                 // menu "Bumbu Hitam": bumbu hitam dipisah atau tidak
  extra: [
    {nama:"Extra Bumbu Hitam", harga:5000, hanyaBumbuHitam:true},  // cuma muncul di menu "Bumbu Hitam"
    {nama:"Extra Sambel",      harga:5000},
    {nama:"Extra Nasi",        harga:6000}
  ],
  tanpaPilihan: ["S12","S13","S14","S15","S16","S17","S18"]  // langsung masuk tanpa pilihan (semua minuman juga)
};
/* ========================= */
/* Produk kemasan (kode K) cuma ada di halaman pembeli */
if (/(kasir|pemilik)(\.html)?$/.test(location.pathname) || new URLSearchParams(location.search).get("mode") === "kasir"){
  KATEGORI.splice(KATEGORI.findIndex(k => k.kode === "K"), 1);
  for (let i = MENU.length - 1; i >= 0; i--) if (MENU[i].no[0] === "K") MENU.splice(i, 1);
}
/* Menu bertanda hanyaKasir dibuang dari halaman pembeli; kasir & pemilik tetap melihatnya */
if (!/(kasir|pemilik)(\.html)?$/.test(location.pathname) && new URLSearchParams(location.search).get("mode") !== "kasir")
  for (let i = MENU.length - 1; i >= 0; i--) if (MENU[i].hanyaKasir) MENU.splice(i, 1);

/* Stok daging dihitung per POTONG (kasir), belanjanya tetap per EKOR (pemilik, untuk modal).
   Kalau bahan potongan sudah ada, baris ekor tidak ditampilkan di daftar stok. Lihat supabase/stok potong.sql. */
const STOK_POTONG = ["Ayam Potong", "Ayam Ketumbar", "Bebek Super Jumbo", "Bebek Jumbo", "Bebek Sedang", "Tempe Potong", "Tahu Potong", "Ati Ampela", "Kepala Bebek"], STOK_EKOR = ["Bebek", "Ayam", "Tempe", "Tahu"];
const adaNama = (daftar, b) => daftar.some(n => n.toLowerCase() === String(b.nama).trim().toLowerCase());
const stokPotong = b => adaNama(STOK_POTONG, b);
const stokTampil = daftar => daftar.some(stokPotong) ? daftar.filter(b => !adaNama(STOK_EKOR, b)) : daftar;
const namaStok = nama => stokPotong({nama}) ? String(nama).replace(/ potong$/i, "") : nama;   // "Ayam Potong" tampil "Ayam"
/* Kasir: cuma stok ini, urutannya dari Topan. Beras dan bahan lain dilihat di halaman pemilik. */
const urutStok = b => STOK_POTONG.findIndex(n => n.toLowerCase() === b.nama.trim().toLowerCase());
const stokKasir = daftar => daftar.some(stokPotong) ? daftar.filter(stokPotong).sort((a, b) => urutStok(a) - urutStok(b)).map(b => ({...b, nama: namaStok(b.nama)})) : daftar;

/* Uang masuk per kasir (kasir & pemilik): pesanan lunas menurut nama pencatatnya + uang bayar utang menurut penerimanya.
   Jumlah semua baris = angka "Uang masuk". nama = akun kasir yang tetap ditampilkan walau belum ada uangnya. */
const TANPA_KASIR = "Tanpa nama kasir";
function uangPerKasir(lunas, bayarUtang, nama = []){
  const m = new Map(nama.map(n => [n, {nama: n, n: 0, uang: 0, tunai: 0, qris: 0, ojol: 0, utang: 0}]));
  const baris = n => { n = String(n || "").trim() || TANPA_KASIR; if (!m.has(n)) m.set(n, {nama: n, n: 0, uang: 0, tunai: 0, qris: 0, ojol: 0, utang: 0}); return m.get(n); };
  for (const p of lunas){ const b = baris(p.kasir); b.n++; b.uang += p.total; b[["gofood", "grabfood", "shopeefood"].includes(p.sumber) || p.bayar === "ojol" ? "ojol" : p.bayar === "qris" ? "qris" : "tunai"] += p.total; }
  for (const r of bayarUtang || []){ const b = baris(r.oleh); b.uang += r.uang; b.utang += r.uang; b[r.cara === "qris" ? "qris" : "tunai"] += r.uang; }
  return [...m.values()].sort((a, b) => b.uang - a.uang);
}
const rinciKasir = (b, rp) => [["Tunai", b.tunai], ["QRIS", b.qris], ["Ojol", b.ojol]].filter(x => x[1]).map(([t, u]) => `<span>${t} <b>${rp(u)}</b></span>`).join("");
