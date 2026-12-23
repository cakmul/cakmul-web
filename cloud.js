/* Sambungan ke database online (Supabase).
   Halaman tetap memanggil "api/..." seperti di server laptop; file ini mengalihkan panggilan itu
   ke fungsi public.api di Supabase. Aktif di cakmul.com / github.io, atau kalau localStorage cakmul_cloud = "1".
   Di server laptop (port 8780) tidak aktif, jadi versi laptop tetap bisa dipakai. */
(() => {
  const ONLINE = /(^|\.)cakmul\.com$|github\.io$/.test(location.hostname) || localStorage.getItem("cakmul_cloud") === "1";
  if (!ONLINE) return;
  const ALAMAT = "https://qcvjabnaceuxxinhtofc.supabase.co/rest/v1/rpc/api";
  const KUNCI = "sb_publishable_OTPQUKGdYn2hZozqIfcbqA_GQxOpXkK";   // kunci umum (boleh terlihat publik)
  const asli = window.fetch.bind(window);
  const jawab = (isi, status) => new Response(JSON.stringify(isi), {status, headers: {"Content-Type": "application/json"}});

  window.fetch = async (input, init = {}) => {
    const url = typeof input === "string" ? input : input.url;
    const m = url.match(/^(?:\.?\/)?api\/([^?#]*)(?:\?([^#]*))?/);
    if (!m) return asli(input, init);
    const jalur = "/api/" + m[1];
    if (jalur === "/api/versi") {   // dipakai halaman untuk muat ulang sendiri kalau web diperbarui
      try { return jawab(await asli("versi.json?t=" + Date.now(), {cache: "no-store"}).then(r => r.json()), 200); }
      catch (e) { return jawab({versi: 0}, 200); }
    }
    const kepala = new Headers(init.headers || {});
    let isi = null;
    if (init.body) { try { isi = JSON.parse(init.body); } catch (e) { isi = null; } }
    const r = await asli(ALAMAT, {method: "POST", cache: "no-store",
      headers: {"apikey": KUNCI, "Content-Type": "application/json"},
      body: JSON.stringify({p_method: (init.method || "GET").toUpperCase(), p_path: jalur,
        p_query: Object.fromEntries(new URLSearchParams(m[2] || "")), p_body: isi, p_pin: kepala.get("X-PIN") || ""})});
    if (!r.ok) return jawab({error: "Server sedang sibuk, coba lagi sebentar"}, 503);
    const d = await r.json();
    return jawab(d.body, d.status);
  };
})();
