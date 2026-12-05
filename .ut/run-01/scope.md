# UT-Scope

Hasil pemetaan prototype langsung dari browser (`ut-drive`) pada `http://localhost:5173` (viewport mobile `390x844`).

## Titik mulai
- URL awal: `http://localhost:5173/`
- Kondisi state awal: Kosong (`localStorage` belum memiliki key `snowball:v1`; tampilan awal di tab **Hari ini** menampilkan `0 catatan`, `0 hari aktif`, dan kotak kosong `"Belum ada catatan hari ini. Pilih salah satu di atas, satu aja udah kehitung."`). Untuk skenario riwayat (10 catatan selama 2 minggu) dan edit typo, perlu pengisian data contoh ke `localStorage["snowball:v1"]` lewat setup script sebelum tes.

## Yang sudah berjalan (dalam cakupan)
| Layar / Alur | Elemen utama terlihat | Sinyal berhasil di DOM / state |
|---|---|---|
| **Hari ini** (tab utama) | Header `Snowball`, status `Lokal aja`, tombol `Pengaturan`, kartu ringkas (`0 catatan`, `0 hari aktif`), 3 kartu prompt cepat (`Belajar apa hari ini?`, `Udah berbuat baik apa?`, `1% lebih baik di mana?`), tombol `Go deeper` (`Refleksi lewat 1 dari 6 prinsip Buffett`), daftar `Catatan hari ini`, navigasi bawah (`Hari ini`, `Jejak`, `Prinsip`) | Teks ringkasan `#today-count` / jumlah catatan bertambah, item baru muncul di daftar `Catatan hari ini`, dan `JSON.parse(localStorage.getItem('snowball:v1')).notes.length > 0` |
| **Sheet Catatan** (tambah & edit catatan) | Judul prompt (mis. `Belajar apa hari ini?`), sub-prompt, textarea (`Isi catatan`, placeholder `Tulis singkat aja, gak perlu rapi...`), tombol `Tutup`, `Batal`, dan `Simpan` (atau `Simpan perubahan` + `Hapus` saat menyunting catatan yang sudah ada) | Sheet `#sheet-note` tertutup setelah klik `Simpan`/`Simpan perubahan`, teks catatan muncul di daftar, dan perubahan tersimpan pada array `notes` di `localStorage['snowball:v1']` |
| **Alur Go deeper** (refleksi prinsip) | Tombol `Go deeper` di tab **Hari ini** membuka sheet `#sheet-deeper` berisi daftar 6 prinsip Buffett untuk dipilih, lalu membuka sheet penulisan refleksi (`type: "deeper"`, terhubung ke `principleId`) | Catatan refleksi bertipe `deeper` tersimpan ke `localStorage['snowball:v1'].notes` dengan `principleId` terkait dan muncul di daftar catatan |
| **Jejak** (tab riwayat) | Sub-tab `Timeline` dan `Mingguan`, navigasi kalender bulanan (`Bulan sebelumnya` / `Bulan berikutnya`, grid tanggal `1`–`31` Desember 2026), indikator hari aktif, dan daftar catatan tersimpan (klik item catatan membuka sheet edit) | Tanggal dengan catatan dapat dipilih di kalender / tampil di `Timeline` atau ringkasan `Mingguan`; catatan minggu lalu terlihat dan bisa dibuka ke sheet `#sheet-note` untuk disunting |
| **Prinsip** (tab daftar prinsip) | Daftar 6 prinsip Warren Buffett (`Inner Scorecard`, `Karakter itu compounding`, `Circle of Competence`, `One-foot hurdles`, `Never risk ruin`, `Risiko terukur`), masing-masing membuka sheet detail prinsip (`#sheet-principle`) | Sheet `#sheet-principle` terbuka menampilkan praktik, kutipan, sumber, serta aksi lanjut refleksi |
| **Pengaturan** (sheet modal — sebagian dalam cakupan info) | Bagian `Tentang Snowball` (informasi konsep lokal-dulu), serta kontrol `Sambungin ke cloud` dan `Backup lokal` (yang berada di luar cakupan tes) | Sheet `#sheet-settings` terbuka dan dapat ditutup lewat tombol `Tutup` |

## Belum jadi / di luar cakupan
- Sync ke cloud (passcode/Upstash)
- Export/Import backup JSON
- Pengingat via Apple Shortcuts

## Catatan teknis
- State aplikasi disimpan penuh di `localStorage` pada key `snowball:v1` dengan struktur `{ version: 1, notes: [...], reviews: [...] }` (format tanggal lokal `YYYY-MM-DD`).
- Reset state antar tugas cukup dengan menghapus `localStorage.removeItem('snowball:v1')` dan `localStorage.removeItem('snowball:passcode')` lalu muat ulang halaman, atau menimpa `snowball:v1` dengan fixture JSON untuk skenario 10 catatan dalam 2 minggu terakhir (relatif terhadap tanggal tes `2026-12-05`).
- Pemetaan browser selesai dalam 6 aksi klik (`Jejak` -> `Prinsip` -> `Pengaturan` -> `Tutup` -> `Hari ini` -> `Belajar apa hari ini?`) dan sesi `scope-probe` sudah dihentikan.
