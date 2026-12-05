# Snowball

> *Sedikit demi sedikit, lama-lama jadi kamu.*

Jurnal harian lokal-dulu (PWA) yang terinspirasi dari 6 prinsip Warren Buffett. Dirancang supaya bisa dipakai di iPhone tanpa perlu Xcode atau kabel USB: cukup buka di Safari lalu **Add to Home Screen**.

## Fitur utama

- **Hari ini**: pilih bebas mau mencatat apa (*Belajar apa hari ini?*, *Udah berbuat baik apa?*, *1% lebih baik di mana?*), plus **Go deeper** buat refleksi pakai 1 dari 6 prinsip Buffett. Isi satu saja sudah kehitung hari aktif.
- **Snowball counter**: total catatan yang terus bertumbuh tanpa streak yang bikin stres kalau bolong sehari.
- **Jejak**: tampilan *Timeline* dengan kalender titik per bulan + tampilan *Mingguan* untuk refleksi akhir minggu.
- **Prinsip**: 6 prinsip Buffett dengan versi praktis harian dan kutipan aslinya.
- **Lokal-dulu + sync cloud opsional**: langsung bisa dipakai tanpa login. Kalau mau sinkron antar perangkat, tinggal sambungin passcode di Pengaturan.

## Menjalankan lokal

```bash
npm test
npm run dev
# buka http://localhost:5173
```

## Deploy ke Vercel + Upstash Redis

1. Login dan deploy pertama kali:
   ```bash
   npx vercel login
   npx vercel
   ```
   *(Atau push ke repo GitHub lalu import dari dashboard Vercel, seperti proyek Almi.)*
2. Tambah database Upstash Redis:
   - Di dashboard proyek Vercel, buka tab **Storage** → **Browse Marketplace** → pilih **Upstash Redis**.
   - Buat database baru dan hubungkan ke proyek ini (Vercel otomatis menyuntikkan env `KV_REST_API_URL` dan `KV_REST_API_TOKEN` atau `UPSTASH_REDIS_REST_*`).
3. Set passcode pribadi di **Settings → Environment Variables**:
   - Nama: `SNOWBALL_PASSCODE`
   - Nilai: passcode pilihanmu (jangan pernah commit nilai ini ke git).
4. Deploy ke produksi:
   ```bash
   npx vercel --prod
   ```
5. Uji endpoint API (ganti `<URL>` dan `<PASSCODE>`):
   ```bash
   # Harus 401
   curl -i https://<URL>/api/journal
   # Harus 200 dengan {"version":1,"notes":[],"reviews":[]}
   curl -i -H "Authorization: Bearer <PASSCODE>" https://<URL>/api/journal
   ```

## Pasang di iPhone (Safari)

1. Buka URL produksi Snowball di **Safari** iPhone.
2. Ketuk tombol **Share** (ikon kotak + panah ke atas) → pilih **Add to Home Screen** → **Add**.
3. Buka ikon **Snowball** dari Home Screen.
4. *(Opsional sync cloud)* Ketuk ikon gear di pojok kanan atas → **Sambungin ke cloud** → masukkan `SNOWBALL_PASSCODE` yang tadi dibuat.

## Pengingat harian via Apple Shortcuts (tanpa Web Push)

1. Buka app **Shortcuts** di iPhone → tab **Automation** → ketuk **+**.
2. Pilih **Time of Day** → atur jam **21:00**, **Daily**, pilih **Run After Confirmation** (supaya muncul sebagai notifikasi pengingat).
3. Tambah aksi **Open URLs** → tempel URL Snowball-mu.
4. Selesai — tiap jam 21:00 notifikasi muncul, ketuk sekali langsung kebuka Snowball.
