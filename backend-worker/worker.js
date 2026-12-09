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
      const { question, contexts } = await request.json();

      if (!env.GEMINI_API_KEY) {
        return new Response(JSON.stringify({
          error: "GEMINI_API_KEY belum diatur di Cloudflare Workers (Settings -> Variables and Secrets)."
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
Susun jawaban secara rapi dan jelas dengan format:
1. **Rumusan Jawaban:** Penjelasan inti dan kesimpulan hukum/konsep.
2. **Ibarat & Terjemah:** Kutipan teks Arab yang relevan beserta terjemahan Indonesianya.
3. **Maraji' (Sumber Kitab):** Sebutkan nama kitab, bab, dan halamannya.

Aturan:
- Utamakan referensi kitab yang disertakan pada konteks pengguna.
- Jika konteks lokal kurang lengkap, lengkapi dengan rujukan kitab turats mu'tabar yang sesuai (Fikih, Nahwu, Tafsir, Hadis, Tasawuf) tanpa mengarang teks Arab palsu.`;

      const userPrompt = `REFERENSI KITAB DARI APLIKASI:
${contextText || "(Tidak ada rujukan lokal yang cocok)"}

PERTANYAAN:
${question}`;

      const geminiRes = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: "user", parts: [{ text: userPrompt }] }],
            generationConfig: { temperature: 0.25, maxOutputTokens: 1500 }
          })
        }
      );

      const data = await geminiRes.json();

      if (!geminiRes.ok) {
        return new Response(JSON.stringify({ error: data?.error?.message || "Gagal memanggil API Gemini" }), {
          status: geminiRes.status,
          headers: { ...corsHeaders, "Content-Type": "application/json" }
        });
      }

      const answer = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Maaf, tidak ada jawaban dari AI.";
      return new Response(JSON.stringify({ answer }), {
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
