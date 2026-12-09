// Maktabah Turats — Cloudflare Worker (proxy Gemini API)
// Secret wajib : GEMINI_API_KEY
// Opsional     : GEMINI_MODEL (default gemini-2.5-flash), ALLOWED_ORIGIN (default *)
const MAX_Q = 1000, MAX_CTX = 5, MAX_CTX_CHARS = 1500;

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json; charset=utf-8"
    };
    const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: cors });

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method === "GET") {
      return json({ status: "online", service: "Maktabah Turats AI Worker", hasApiKey: Boolean(env.GEMINI_API_KEY), model: env.GEMINI_MODEL || "gemini-2.5-flash" });
    }
    if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

    try {
      if (!env.GEMINI_API_KEY) return json({ error: "GEMINI_API_KEY belum diatur di Cloudflare (Settings → Variables and Secrets)." }, 500);

      let body;
      try { body = await request.json(); } catch { return json({ error: "Body harus JSON." }, 400); }
      const question = String(body.question || "").trim().slice(0, MAX_Q);
      if (!question) return json({ error: "Pertanyaan tidak boleh kosong." }, 400);

      const contexts = (Array.isArray(body.contexts) ? body.contexts : []).slice(0, MAX_CTX);
      const cut = (s) => String(s || "-").slice(0, MAX_CTX_CHARS);
      const contextText = contexts.map((c, i) =>
        `[Rujukan ${i + 1}: ${cut(c.kitab)} | ${cut(c.bab)} | Hal. ${cut(c.hal)}]\nTeks Arab: ${cut(c.arab)}\nMakna Gandul: ${cut(c.makna)}\nTerjemah: ${cut(c.terjemah)}`
      ).join("\n\n");

      const systemInstruction = `Anda adalah perumus Bahtsul Masail pesantren dan pakar literatur kitab turats (kuning). Jawab dalam bahasa Indonesia.
Format jawaban:
1. **Rumusan Jawaban:** inti jawaban dan kesimpulan hukum/konsep.
2. **Ibarat & Terjemah:** kutipan Arab yang relevan beserta terjemahnya.
3. **Maraji':** nama kitab, bab, dan halaman.
Aturan:
- Utamakan rujukan yang dikirim aplikasi dan sebutkan nomor halamannya.
- Jangan mengarang teks Arab, nomor halaman, atau nama kitab. Jika tidak yakin, katakan terus terang.
- Jika rujukan kurang, boleh melengkapi dengan pendapat mu'tabar secara umum dan tandai sebagai "di luar rujukan aplikasi".
- Untuk perkara hukum yang rumit/khilafiyah, sarankan bertanya kepada kiai/ustadz yang kompeten.`;

      const userPrompt = `REFERENSI KITAB DARI APLIKASI:\n${contextText || "(Tidak ada rujukan lokal yang cocok)"}\n\nPERTANYAAN:\n${question}`;
      const model = env.GEMINI_MODEL || "gemini-2.5-flash";

      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.25, maxOutputTokens: 2048 }
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return json({ error: data?.error?.message || "Gagal memanggil API Gemini" }, res.status);

      if (data?.promptFeedback?.blockReason) return json({ error: "Pertanyaan diblokir oleh filter: " + data.promptFeedback.blockReason }, 400);
      const parts = data?.candidates?.[0]?.content?.parts || [];
      const answer = parts.map(p => p.text || "").join("").trim();
      return json({ answer: answer || "Maaf, tidak ada jawaban dari AI." });
    } catch (err) {
      return json({ error: err.message || "Kesalahan tak terduga" }, 500);
    }
  }
};
