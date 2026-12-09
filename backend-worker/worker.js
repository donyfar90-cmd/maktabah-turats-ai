export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    // Health check endpoint untuk tombol "Tes Koneksi Worker" di aplikasi
    if (request.method === "GET") {
      return new Response(JSON.stringify({
        status: "online",
        service: "Maktabah Turats Bahtsul Masail AI Worker",
        hasApiKey: Boolean(env.GEMINI_API_KEY)
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    try {
      const body = await request.json();
      const { question, contexts, mode } = body;

      if (!env.GEMINI_API_KEY) {
        return new Response(JSON.stringify({
          error: "GEMINI_API_KEY belum disetel di Cloudflare Workers (Settings -> Variables and Secrets)."
        }), {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }

      if (!question || !question.trim()) {
        return new Response(JSON.stringify({ error: "Pertanyaan tidak boleh kosong." }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }

      const contextText = (contexts || [])
        .map((c, idx) => `[Rujukan ${idx + 1}: ${c.kitab} | ${c.bab} | Hal. ${c.hal}]\nTeks Arab: ${c.arab}\nMakna Gandul: ${c.makna || "-"}\nTerjemah: ${c.terjemah || "-"}`)
        .join("\n\n");

      const systemInstruction = `Anda adalah perumus Bahtsul Masail pesantren dan pakar literatur kitab turats (kuning).
Tugas Anda menjawab pertanyaan secara sistematis dengan format Bahtsul Masail berikut:
1. **Rumusan Jawaban (Kesimpulan Hukum/Penjelasan):** Ringkas, jelas, dan langsung menjawab inti persoalan.
2. **Ibarat / Ta'bir Kitab:** Kutip teks Arab asli yang relevan beserta terjemahannya.
3. **Maraji' (Sumber Rujukan):** Sebutkan nama kitab, bab, dan nomor halamannya.

Aturan ketat:
- Prioritaskan rujukan dari REFERENSI KITAB LOKAL yang dikirimkan pengguna.
- Jika rujukan lokal belum mencakup seluruh detail pertanyaan, Anda boleh melengkapinya dengan ta'bir kitab turats mu'tabar (seperti Fathul Mu'in, Fathul Wahhab, Al-Majmu', I'anatut Thalibin, Tafsir Jalalain, atau Alfiyah Ibnu Malik) dengan tetap menyebutkan nama kitab dan babnya secara akurat.
- Jangan mengarang kutipan Arab palsu.`;

      const userPrompt = `REFERENSI KITAB LOKAL DARI APLIKASI:
${contextText || "(Tidak ada rujukan lokal yang cocok untuk kata kunci ini)"}

PERTANYAAN PENGGUNA:
${question}`;

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: {
              parts: [{ text: systemInstruction }]
            },
            contents: [
              {
                role: "user",
                parts: [{ text: userPrompt }]
              }
            ],
            generationConfig: {
              temperature: 0.25,
              maxOutputTokens: 1500
            }
          })
        }
      );

      const data = await geminiRes.json();

      if (!geminiRes.ok) {
        const errMsg = data?.error?.message || "Gagal memanggil API Gemini";
        return new Response(JSON.stringify({ error: errMsg }), {
          status: geminiRes.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }

      const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Maaf, AI tidak menghasilkan jawaban.";

      return new Response(JSON.stringify({
        answer,
        usedLocalRefs: (contexts || []).length
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    } catch (err) {
      return new Response(JSON.stringify({ error: err.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }
  }
};
