/* ===== QRIS nominal otomatis =====
   Kode QRIS statis dari stand diubah jadi QRIS dengan nominal = total belanja.
   Uang tetap masuk ke akun QRIS warung (BukuPay). */
function crc16(str){
  let crc = 0xFFFF;
  for (let i = 0; i < str.length; i++){
    crc ^= str.charCodeAt(i) << 8;
    for (let k = 0; k < 8; k++) crc = (crc & 0x8000) ? ((crc << 1) ^ 0x1021) & 0xFFFF : (crc << 1) & 0xFFFF;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}
function qrisNominal(statis, nominal){
  const s = statis.trim(), t = [];
  for (let i = 0; i < s.length; ){ const id = s.substr(i,2), n = parseInt(s.substr(i+2,2),10); t.push([id, s.substr(i+4,n)]); i += 4+n; }
  const tag = t.filter(([id]) => id !== "63" && id !== "54");
  const jenis = tag.find(([id]) => id === "01"); if (jenis) jenis[1] = "12";       // 11 = statis, 12 = sekali bayar
  const di = tag.findIndex(([id]) => id > "54");
  tag.splice(di < 0 ? tag.length : di, 0, ["54", String(Math.round(nominal))]);
  const isi = tag.map(([id,v]) => id + String(v.length).padStart(2,"0") + v).join("") + "6304";
  return isi + crc16(isi);
}

/* Pembuat gambar QR (tanpa internet). Tingkat koreksi M, versi 1–20. */
const buatQR = (() => {
  const EXP = new Array(512), LOG = new Array(256);
  for (let i = 0, x = 1; i < 255; i++){ EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i-255];
  const kali = (a,b) => (a && b) ? EXP[LOG[a] + LOG[b]] : 0;
  function sisaRS(data, n){
    let g = [1];
    for (let i = 0; i < n; i++){ const b = new Array(g.length+1).fill(0); for (let j = 0; j < g.length; j++){ b[j] ^= g[j]; b[j+1] ^= kali(g[j], EXP[i]); } g = b; }
    const r = new Array(n).fill(0);
    for (const d of data){ const f = d ^ r.shift(); r.push(0); for (let i = 0; i < n; i++) r[i] ^= kali(g[i+1], f); }
    return r;
  }
  // [jumlah blok, total codeword per blok, data per blok, (grup 2)...]
  const BLOK = [null,[1,26,16],[1,44,28],[1,70,44],[2,50,32],[2,67,43],[4,43,27],[4,49,31],[2,60,38,2,61,39],[3,58,36,2,59,37],
    [4,69,43,1,70,44],[1,80,50,4,81,51],[6,58,36,2,59,37],[8,59,37,1,60,38],[4,64,40,5,65,41],[5,65,41,5,66,42],
    [7,73,45,3,74,46],[10,74,46,1,75,47],[9,69,43,4,70,44],[3,70,44,11,71,45],[3,67,41,13,68,42]];
  const ALIGN = [null,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],
    [6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90]];
  const blokDari = v => { const t = BLOK[v], b = []; for (let i = 0; i < t.length; i += 3) for (let k = 0; k < t[i]; k++) b.push([t[i+1], t[i+2]]); return b; };
  const digit = d => { let n = 0; while (d){ n++; d >>>= 1; } return n; };
  const bch = (data, g, geser) => { let d = data << geser; while (digit(d) - digit(g) >= 0) d ^= g << (digit(d) - digit(g)); return (data << geser) | d; };
  const MASK = [(i,j)=>(i+j)%2===0,(i)=>i%2===0,(i,j)=>j%3===0,(i,j)=>(i+j)%3===0,(i,j)=>(Math.floor(i/2)+Math.floor(j/3))%2===0,
    (i,j)=>(i*j)%2+(i*j)%3===0,(i,j)=>((i*j)%2+(i*j)%3)%2===0,(i,j)=>((i*j)%3+(i+j)%2)%2===0];

  function susun(v, kode, mask){
    const n = v*4 + 17, m = Array.from({length:n}, () => new Array(n).fill(null));
    const finder = (r,c) => { for (let i = -1; i <= 7; i++) for (let j = -1; j <= 7; j++){ if (r+i < 0 || r+i >= n || c+j < 0 || c+j >= n) continue;
      m[r+i][c+j] = (i>=0 && i<=6 && (j===0 || j===6)) || (j>=0 && j<=6 && (i===0 || i===6)) || (i>=2 && i<=4 && j>=2 && j<=4); } };
    finder(0,0); finder(n-7,0); finder(0,n-7);
    const pos = ALIGN[v];
    for (const r of pos) for (const c of pos){ if (m[r][c] !== null) continue;
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) m[r+i][c+j] = i===-2 || i===2 || j===-2 || j===2 || (i===0 && j===0); }
    for (let i = 8; i < n-8; i++){ if (m[i][6] === null) m[i][6] = i%2===0; if (m[6][i] === null) m[6][i] = i%2===0; }
    const fmt = bch((0 << 3) | mask, 0x537, 10) ^ 0x5412;   // 00 = koreksi M
    for (let i = 0; i < 15; i++){ const b = ((fmt >> i) & 1) === 1;
      if (i < 6) m[i][8] = b; else if (i < 8) m[i+1][8] = b; else m[n-15+i][8] = b;
      if (i < 8) m[8][n-i-1] = b; else if (i < 9) m[8][15-i] = b; else m[8][14-i] = b; }
    m[n-8][8] = true;
    if (v >= 7){ const ver = bch(v, 0x1f25, 12);
      for (let i = 0; i < 18; i++){ const b = ((ver >> i) & 1) === 1; m[Math.floor(i/3)][i%3+n-11] = b; m[i%3+n-11][Math.floor(i/3)] = b; } }
    let arah = -1, r = n-1, bit = 7, idx = 0; const f = MASK[mask];
    for (let c = n-1; c > 0; c -= 2){ if (c === 6) c--;
      for (;;){ for (let k = 0; k < 2; k++) if (m[r][c-k] === null){
          let gelap = idx < kode.length && ((kode[idx] >>> bit) & 1) === 1;
          if (f(r, c-k)) gelap = !gelap; m[r][c-k] = gelap; if (--bit < 0){ idx++; bit = 7; } }
        r += arah; if (r < 0 || r >= n){ r -= arah; arah = -arah; break; } } }
    return m;
  }
  function nilaiBuruk(m){
    const n = m.length; let s = 0, gelap = 0;
    for (let i = 0; i < n; i++) for (const baris of [m[i], m.map(x => x[i])]){
      let run = 1; for (let j = 1; j <= n; j++){ if (j < n && baris[j] === baris[j-1]) run++; else { if (run >= 5) s += run - 2; run = 1; } }
      const t = baris.map(x => x ? 1 : 0).join(""); s += 40 * ((t.match(/(?=10111010000|00001011101)/g) || []).length); }
    for (let i = 0; i < n-1; i++) for (let j = 0; j < n-1; j++){ const a = m[i][j]; if (a === m[i+1][j] && a === m[i][j+1] && a === m[i+1][j+1]) s += 3; }
    for (const b of m) for (const x of b) if (x) gelap++;
    return s + Math.floor(Math.abs(gelap * 100 / (n*n) - 50) / 5) * 10;
  }
  return teks => {
    const byte = Array.from(new TextEncoder().encode(teks));
    let v = 1; for (; v <= 20; v++){ const isi = blokDari(v).reduce((a,b) => a + b[1], 0) * 8; if (4 + (v < 10 ? 8 : 16) + byte.length*8 <= isi) break; }
    if (v > 20) throw new Error("Kode terlalu panjang");
    const blok = blokDari(v), muat = blok.reduce((a,b) => a + b[1], 0);
    const bits = []; const tulis = (x, len) => { for (let i = len-1; i >= 0; i--) bits.push((x >>> i) & 1); };
    tulis(4, 4); tulis(byte.length, v < 10 ? 8 : 16); byte.forEach(b => tulis(b, 8));
    for (let i = 0; i < 4 && bits.length < muat*8; i++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i+8).join(""), 2));
    for (let p = 0; data.length < muat; p++) data.push(p % 2 ? 0x11 : 0xEC);
    const dBlok = [], eBlok = []; let o = 0;
    for (const [total, d] of blok){ const bd = data.slice(o, o+d); o += d; dBlok.push(bd); eBlok.push(sisaRS(bd, total - d)); }
    const kode = [];
    for (let i = 0; i < Math.max(...dBlok.map(b => b.length)); i++) dBlok.forEach(b => { if (i < b.length) kode.push(b[i]); });
    for (let i = 0; i < eBlok[0].length; i++) eBlok.forEach(b => kode.push(b[i]));
    let terbaik = null, skor = Infinity;
    for (let k = 0; k < 8; k++){ const m = susun(v, kode, k), sk = nilaiBuruk(m); if (sk < skor){ skor = sk; terbaik = m; } }
    return terbaik;
  };
})();
function qrSVG(m){
  const n = m.length, t = n + 8; let p = "";
  m.forEach((b,i) => b.forEach((x,j) => { if (x) p += `M${j+4} ${i+4}h1v1h-1z`; }));
  return `<svg class="qr-gbr" viewBox="0 0 ${t} ${t}" shape-rendering="crispEdges" role="img" aria-label="Kode QRIS"><rect width="${t}" height="${t}" fill="#fff"/><path d="${p}" fill="#000"/></svg>`;
}
function qrPNG(m, skala = 10){
  const n = m.length, t = (n + 8) * skala, c = document.createElement("canvas"); c.width = c.height = t;
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0,0,t,t); g.fillStyle = "#000";
  m.forEach((b,i) => b.forEach((x,j) => { if (x) g.fillRect((j+4)*skala, (i+4)*skala, skala, skala); }));
  return c.toDataURL("image/png");
}

/* Gambar QRIS siap kirim lewat WA: nominal sudah terisi. Dipakai tombol "Kirim QRIS" di kasir. */
function gambarQrisKirim(barang, ongkir){
  const total = barang + ongkir, m = buatQR(qrisNominal(WARUNG.qris, total)), n = m.length + 8, skala = Math.floor(720 / n), sisi = n * skala;
  const c = document.createElement("canvas"), g = c.getContext("2d"), L = 900, huruf = (t, ukuran, tebal = 700, warna = "#19532B") => { g.font = `${tebal} ${ukuran}px system-ui, -apple-system, Roboto, sans-serif`; g.fillStyle = warna; g.fillText(t, L/2, y); };
  let y = 0; c.width = L; c.height = 400 + sisi + 170; g.fillStyle = "#fff"; g.fillRect(0, 0, L, c.height); g.fillStyle = "#19532B"; g.fillRect(0, 0, L, 116); g.textAlign = "center";
  const rpG = x => "Rp" + x.toLocaleString("id-ID");
  y = 76; huruf("QRIS Cak Mul", 50, 800, "#fff");
  y = 182; huruf("Total bayar", 34, 600);
  y = 270; huruf(rpG(total), 88, 800);
  y = 326; huruf(ongkir ? `Barang ${rpG(barang)} + ongkir ${rpG(ongkir)}` : "Tanpa ongkir", 32, 500);
  const x0 = Math.floor((L - sisi) / 2), y0 = 340; g.fillStyle = "#000";
  m.forEach((b, r) => b.forEach((x, k) => { if (x) g.fillRect(x0 + (k+4)*skala, y0 + (r+4)*skala, skala, skala); }));
  y = y0 + sisi + 46; huruf(`Atas nama ${WARUNG.namaQris}`, 36, 800);
  y += 56; huruf("Scan atau ambil dari galeri, lalu kirim bukti bayar", 30, 500);
  return c;
}
