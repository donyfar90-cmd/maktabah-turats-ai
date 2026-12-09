# Maktabah Turats v3 — Perpustakaan Kitab Kuning & Bahtsul Masail AI

Paket siap build APK Android (Capacitor + GitHub Actions) dan backend **Cloudflare Workers + Gemini API (`GEMINI_API_KEY`)**:
- **9 Kitab Bawaan Lintas Fan:** *Fathul Qarib al-Mujib* & *Safinatun Najah* (Fikih), *Matan al-Jurumiyah* & *Nadham al-'Imrithi* (Nahwu), *Tafsir al-Jalalain* (Tafsir), *Al-Arba'in an-Nawawiyah* (Hadis), *Al-Hikam al-'Atha'iyyah* & *Ta'lim al-Muta'allim* (Tasawuf), serta *Nadham Aqidatul Awam* (Tauhid).
- **Lanjutkan Mengaji Terakhir:** Banner otomatis menyimpan posisi kitab dan halaman terakhir dibaca.
- **Pencarian Cepat & Lintas Kitab:** Dilengkapi tombol kata kunci cepat (`النية`, `الكلام`, `Tawhid`, `Zikir & Hati`, `Al-Qur'an`) serta tombol **Reset** pada Rak Kitab.
- **Tanya AI Bahtsul Masail:** Terhubung ke Cloudflare Worker (`backend-worker/worker.js`) dengan `GEMINI_API_KEY` dan dilengkapi tombol **Tes Koneksi Worker**.
