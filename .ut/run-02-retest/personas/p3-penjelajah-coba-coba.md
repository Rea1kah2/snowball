# Persona: Dimas (Penjelajah Coba-coba)

- **Status data**: `proto-persona (asumsi)`
- **Sumber**:
  - [Moburst — Habit App UX Friction & Behavior Model](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFCfSNmANnNiDu7bMgmqz9KzoXPyhlqh_Zl6QXM2IHVGIIPCji_1ipIV04VinpjhL-JcgKYtu0RB6lXtDVHU9WgTqqg75HzlUYkmoTH-gHWHcd_r5bIt9UpT3Ky0zvZAPEjXQWTYnv0sgasPRMr-uPb-c1DNYFJtIXtOJbW2a-lYpDKhfeAVDFKPo-4BwcKmw==) (pengguna membandingkan kemudahan aksi dengan kebiasaan rutin di aplikasi lain)
  - [Synvex Labs — Complex Dashboards & Decision Fatigue in Habit Trackers](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGWGNnCjVuKsquoWAgwjhPs--bbLynmSOjKe99mvosk-UExdWaoiTSdOjQlJVgHEKB7kS24mWUx66gmML8vy8ezRbh_Zmqyk5YvsxCdW4RUZ8330H_H_DBCGyiY6nDELwGxOvIzbnmjRLRqqOBhUIFbzIAG5jXBHcdjSA==) (struktur yang kaku atau membingungkan saat navigasi memicu frustrasi dan pengabaian)
  - [Nielsen Norman Group — Users Scan & Learn by Doing](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQElnEkVUIcAFGj8ZAKmXIiOHGthi1l9txRhv8S_p5v8UeAK87p5bAsGFxh4Cg7OtBOaeyzO9P5Hy3m2D3Psj1ka7HhjqKHjXc13-FsaeymOB1SQY-_CU-J3oJehH4sW5isFO9Jj6eHiIfv8y8K5tlUvnTiD3rhiTX044A==) (pengguna tidak membaca panduan kata demi kata, melainkan memindai penanda navigasi dan belajar lewat eksplorasi langsung)
  - [PubMed Central / NIH — Usability Barriers & Complex Navigation](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEkdYQqGoxez3yzrNE774XDFKsaYJZfK3oG8qagOXyoHeW8Ze0y06MRiV8xx1nwIRkESfW9jY4HJLB4o_Q-Fq2OfDhPPMwuMurHQar6qjQiIxDFMMN7wnc3D_HVrkH69Vnkgd3E9LQ=) (tampilan metrik/struktur yang tidak intuitif menurunkan persepsi kegunaan aplikasi)

## Kebiasaan penggunaan aplikasi
- **Saat buka aplikasi baru**: Tidak membaca teks sambutan; langsung mengetuk tab navigasi dan tombol ikon utama secara bergantian untuk memetakan struktur aplikasi dalam 10–15 detik pertama sebelum memulai tugasnya.
- Membawa pola mental kuat dari aplikasi catatan, kalender, dan pelacak kebiasaan yang umum dipakai: otomatis mencari tombol `+` untuk menulis catatan baru, tab/ikon riwayat atau kalender untuk mencari catatan minggu lalu, serta ikon pensil atau titik tiga (`...`) untuk menyunting typo.
- Bersedia mencoba klik sana-sini secara cepat untuk menebak letak fitur (termasuk fitur refleksi prinsip), namun langsung menganggap fitur tidak ada atau rusak jika tersembunyi lebih dari 2–3 lapisan navigasi atau memakai istilah unik yang tidak sesuai konvensi umum.
- Refleks menekan tombol kembali (*back*) atau pindah tab segera setelah layar tidak sesuai ekspektasinya; mudah kesal bila alur terasa memutar atau menjebaknya kembali ke halaman awal.
- Jarang membaca teks penjelas di dalam kartu maupun kutipan inspiratif; langsung mengincar elemen yang terlihat interaktif (tab, chip, ikon, tautan tanggal).

## Cara memindai layar
- **Yang pertama dilihat**: Bilah navigasi utama (tab bawah atau atas), ikon konvensional yang familier (`+`, kalender, riwayat/jam, kaca pembesar, pensil, titik tiga), serta penanda tanggal atau pengelompokan daftar kronologis.
- **Yang sering dilewatkan**: Paragraf pengantar, kutipan/prinsip berbentuk narasi panjang, petunjuk kontekstual berhuruf kecil di bawah kolom input, serta label kustom khas aplikasi yang berbeda dari istilah umum (seperti "Catat", "Riwayat", "Cari", "Edit").

## Ambang menyerah (terukur)
- Menyerah jika sudah membuka dan memeriksa **3 tab atau bagian layar berbeda** tetapi tetap tidak menemukan pintu masuk fitur yang dicari.
- Menyerah jika terjebak **bolak-balik ke layar yang sama sebanyak 3 kali**, atau mengetuk elemen yang tampak bisa diklik sebanyak **3 kali berturut-turut** tanpa respons yang diharapkan.
- Menyerah jika tingkat keyakinan (`confidence`) turun **di bawah 35% selama 2 langkah berturut-turut** setelah mencoba minimal 2 jalur alternatif.
