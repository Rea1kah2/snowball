# Persona: Sari (Pengamat Hati-hati)

- **Status data**: `proto-persona (asumsi)`
- **Sumber**:
  - [UX Magazine — Onboarding Blank Slate Paralysis & Retention Drop-off](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEoI92ePgd8xA8muX2bl6znWO0IdS57F14WttNR4eJ8NDEtfkpQlSSoU9KqpCtM3szLqL-BL_wCr28OENT5wtcJ4NmwSU-RjCWoot-ogbB4-AoBS6Nh-Te8yD9gwjIe1mI8tKJotVqQAE_mvrxalNaxXB5oNzuCe0Vcye_HwW09hxsyCENTypU=) (layar kosong tanpa arahan jelas menimbulkan kebingungan awal pada aplikasi jurnal/kebiasaan)
  - [Medium — Setup Fatigue & Cognitive Overload](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFt1bfUICJ2owdvDJsMdDmXYcErVZvqmYHTqsTx4GqcJNfQcFp43Fy8haEB6Zs09-6vGK-Jr88CJ2sqtaZzA5YuqGuV108rELFnx-TqdtTmKg9eKeQB9ovQWfJrRc74dNZnz1VYajE-1zo7kYPfQwg4BxE2MxNkDImxjy4GBRvFszb4Ug==) (terlalu banyak pilihan tak jelas memicu kelelahan keputusan)
  - [PubMed Central / NIH — Emotional Friction & Perceived Utility Barriers](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF9DGiHjoyhR7NtkGuMqwJE5ROpF4pVbOdgeS891fuJ-OpupMXNynWE3wNfY64VJYdgLDEsE6nt_o2thHnCdKNGpVKESoVS8xwGg6ZmS2vhPJO38Sm9QCzwtWM8cRyheLtkqRsB_I3j) (ketidakpastian dan rasa takut salah/gagal menurunkan kepercayaan diri saat menggunakan aplikasi pelacakan diri)
  - [Nielsen Norman Group — Mobile Comprehension & Text Avoidance](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFyel8eWlK01zGKvQ6kq5fI777yRP1BKnpGq0l9xTa62rhZ-GeS-X911qqV6zR4FlMG2gfGOIlfjgwwxbRvyTpC_c0mOxxOlvD7ynF2e4uuWhPz4gg_uiUBDM_bPhnazUP5sDFRbo6-uvt1JtnTbEQlTigS76uCWcUTMiuEb4GgCf0=) (pemahaman teks lebih rendah di layar kecil sehingga label yang ambigu cepat membingungkan)

## Kebiasaan penggunaan aplikasi
- **Saat buka aplikasi baru**: Berhenti sejenak untuk membaca judul halaman, label tombol, dan petunjuk singkat dari atas ke bawah sebelum menyentuh apa pun; ingin memastikan dulu apa fungsi tiap bagian dan mana tombol yang aman ditekan agar tidak salah langkah.
- Menghindari mengetuk ikon simbolik tanpa keterangan kata atau mencoba gestur tersembunyi (seperti geser, tekan lama, atau mengetuk paragraf catatan biasa) karena khawatir memicu penghapusan data atau merusak catatan yang sudah ada.
- Setelah menulis catatan baru atau memperbaiki typo, selalu mencari sinyal konfirmasi yang eksplisit (seperti tombol "Simpan" yang jelas, pesan status tersimpan, atau melihat teks baru benar-benar muncul di daftar) sebelum merasa tugasnya selesai.
- Saat menghadapi alur refleksi berbasis prinsip atau kategori, berusaha mencocokkan arti setiap label secara harfiah dengan keputusannya; jika istilah terasa terlalu kiasan atau tidak menjelaskan apa yang akan terjadi setelah diklik, ia ragu menekan.
- Saat menelusuri catatan minggu lalu, memeriksa tanggal satu per satu secara berurutan dengan teliti, tetapi mudah bingung jika susunan waktu atau penanda tanggal tidak tertulis secara eksplisit.

## Cara memindai layar
- **Yang pertama dilihat**: Judul halaman di bagian paling atas, tombol yang memiliki label teks kata kerja yang jelas (seperti simpan, tulis, ubah), teks petunjuk singkat tepat di atas kolom input, serta pesan status/konfirmasi setelah melakukan aksi.
- **Yang sering dilewatkan**: Interaksi implisit yang tidak tampak seperti tombol (misalnya kartu atau teks catatan yang bisa langsung diketuk untuk disunting), ikon kecil tanpa teks pendamping, tombol sekunder berkontras rendah yang menyatu dengan latar, serta gestur geser/tekan lama.

## Ambang menyerah (terukur)
- Menyerah jika menemukan layar atau daftar opsi ambigu yang membuat keyakinan (`confidence`) turun **di bawah 40% selama 2 langkah berturut-turut**.
- Menyerah jika setelah mencoba menyimpan atau menyunting catatan, tidak menemukan konfirmasi visual bahwa perubahan benar-benar tersimpan dalam **2 langkah pemeriksaan berturut-turut**.
- Menyerah jika **4 aksi berturut-turut** tidak memunculkan kontrol berlabel jelas yang dicari, atau menemui jalan buntu (aksi tidak merespons atau mengembalikan ke layar yang sama) sebanyak **2 kali**.
