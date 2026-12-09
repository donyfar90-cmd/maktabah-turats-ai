# Maktabah Turats v4

Pembaca kitab turats offline (web/PWA + APK Android via Capacitor) dengan pencarian lintas kitab dan Tanya AI (Cloudflare Worker + Gemini).

## Fitur
- **Rak kitab**: kelompok per fan, filter, urutan, favorit, edit info, ekspor/hapus per kitab.
- **Pembaca**: banyak tab kitab, daftar isi, slider & loncat halaman, swipe/panah keyboard, harakat on/off, makna & terjemah, tampilan nadham per bait, ukuran huruf/tinggi baris, tema terang/sepia/gelap, cari di halaman, salin/bagikan.
- **Catatan & sorotan** (4 warna), **penanda**, **riwayat**, **hasil pencarian tersimpan**.
- **Pencarian lintas kitab**: abaikan harakat & variasi huruf Arab; mode frasa persis / semua kata / salah satu kata; filter fan; cakupan Arab/terjemah; sorot hasil.
- **Impor kitab**: JSON, TXT/HTML (penanda halaman `[ص: 12]` / `[Page 12]` otomatis dipecah), banyak berkas sekaligus, seret-lepas.
- **Backup/restore** seluruh data; penyimpanan kitab di IndexedDB (besar, offline).
- **Tanya AI**: RAG lokal + Gemini lewat Worker; riwayat percakapan tersimpan.

## Menjalankan
- Web: `npm run serve` lalu buka http://localhost:8080 (PWA bisa di-install).
- APK: push ke GitHub → Actions → *Build Maktabah Turats APK*.
- AI: deploy `backend-worker/worker.js` ke Cloudflare Workers, set secret `GEMINI_API_KEY` (opsional `GEMINI_MODEL`, `ALLOWED_ORIGIN`), tempel URL di Lainnya → Pengaturan.

## Catatan
- Kitab bawaan hanya **cuplikan**. Untuk perpustakaan lengkap, ekspor teks kitab dari sumber Anda sendiri lalu impor.
- Google Fonts (Amiri) dimuat dari internet; offline aplikasi memakai font Arab bawaan perangkat.
