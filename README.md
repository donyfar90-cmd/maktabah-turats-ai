# Maktabah Turats v2 — Perpustakaan Kitab Kuning & Bahtsul Masail AI

Paket lengkap aplikasi Android (Capacitor + GitHub Actions) dan backend **Cloudflare Workers + Gemini API** untuk merangkum jawaban *Bahtsul Masail* secara generatif berdasarkan referensi kitab turats.

## 1. Cara Deploy Backend Cloudflare Workers (`GEMINI_API_KEY`)
1. Masuk ke dashboard **Cloudflare Workers & Pages** -> **Create Worker**.
2. Salin isi file `backend-worker/worker.js` ke editor Worker tersebut, lalu klik **Deploy**.
3. Buka menu **Settings** -> **Variables and Secrets** pada Worker Anda, klik **Add**:
   - **Type:** Secret
   - **Variable name:** `GEMINI_API_KEY`
   - **Value:** Tempel API Key dari Google AI Studio.
4. Salin URL Worker Anda (contoh: `https://maktabah-turats-ai.username.workers.dev`), masukkan ke menu **Worker & Simpan** di dalam aplikasi, lalu klik **Tes Koneksi Worker**.

## 2. Cara Build APK Android via GitHub Actions
1. Ekstrak seluruh isi file ZIP ini dan upload ke repository GitHub baru.
2. Buka tab **Actions** -> jalankan **Build Maktabah Turats APK**.
3. Unduh file APK pada bagian **Artifacts** (`MaktabahTurats-APK`).
