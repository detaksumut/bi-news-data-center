/**
 * CLOUDFLARE WORKER SCRIPT
 * -----------------------
 * Gunakan script ini untuk menghubungkan domain Anda (beritaindonesia.news/uji-kebijakan)
 * ke aplikasi ini yang berjalan di platform cloud (AI Studio/Cloud Run).
 * 
 * 1. Login ke Cloudflare Dashboard
 * 2. Masuk ke Workers & Pages -> Create Application -> Create Worker
 * 3. Beri nama (misal: uji-kebijakan-proxy)
 * 4. Klik "Edit Code" dan tempel kode di bawah ini.
 * 5. Klik "Save and Deploy".
 * 6. Di tab "Triggers", tambahkan Custom Domain atau Route:
 *    Route: beritaindonesia.news/uji-kebijakan*
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    
    // URL Backend Anda (Shared App URL)
    const BACKEND_URL = "https://ais-pre-diarjoft7zox3ybemf4z7q-630837243521.asia-southeast1.run.app"; 

    console.log(`Incoming request: ${url.pathname}`);

    // Force trailing slash for the base path if matched exactly
    if (url.pathname === "/uji-kebijakan") {
      return Response.redirect(request.url + "/", 301);
    }

    // Hanya proses path yang diawali dengan /uji-kebijakan
    if (url.pathname.startsWith("/uji-kebijakan")) {
      const targetUrl = new URL(BACKEND_URL);
      targetUrl.pathname = url.pathname;
      targetUrl.search = url.search;

      console.log(`Proxying to: ${targetUrl.toString()}`);

      const modifiedRequest = new Request(targetUrl, {
        method: request.method,
        headers: request.headers,
        body: request.body,
        redirect: 'follow'
      });

      try {
        const response = await fetch(modifiedRequest);
        console.log(`Backend status: ${response.status}`);
        
        // Jika 404 dari backend, kita bisa log detailnya
        if (response.status === 404) {
          console.error(`Backend returned 404 for ${targetUrl.toString()}`);
        }

        return response;
      } catch (e) {
        console.error(`Proxy Error: ${e.message}`);
        return new Response("Gagal terhubung ke server backend AI: " + e.message, { status: 502 });
      }
    }

    // Default: teruskan ke origin asli (situs utama Anda)
    return fetch(request);
  }
}
