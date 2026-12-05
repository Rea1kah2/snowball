# Persona: Raka (Pencatat Kilat)

- **Status data**: `proto-persona (asumsi)`
- **Sumber**:
  - [Nielsen Norman Group — Mobile Scanning & F-Shaped Pattern](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQFtxf7NPA5MGYSpsQfnqaDnttlRCo0Djy7mkBY1qw9ZFGKSkQwMW0Cuqrc3VIX83DmicAHBQ1VQckSaVKbaIXAIMJIAysplwg-jzHod3FDrkkpHPdu2mAzNiC75S-WNO1pq8yiEIY3kmIPxRDD1-jugCH575NTEz77MXuJU) (pengguna mobile memindai cepat bagian atas-kiri dan melewati blok teks panjang)
  - [Nielsen Norman Group — Mobile Onboarding & Interaction Cost](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQEGuKQWbeG3AaSU9_rLFb4wZKHUOltKxL2MTqXlHBYhunxkKOiYlHb6r93OXC6kJLYmwbMwaLIsp1ETs-ilOr1FWzybyZm7IqsC3HioTAIrqe01vjYv_tjt3WeNv5XtliunAMpDkWTLRKCrXt6f) (pengguna baru melewati tutorial dan memilih langsung mencoba)
  - [1better.today — High Interaction Friction & Chore Effect pada Habit App](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQF_ImGPie86V9686FelopeTwEeHgPuLIr4bSqzysw8Rle8On8sI5v8TLZFTbpL7gX7ZS4CNyHYkFNxhwDDMXBi2TrT5YV-0GIUdzCFmArueg9kvK4_xpl2Nbw8CZ6CbTvGqEeAH9x2btAbNBSAa0GaLwNWNkOIS0b8=) (mencatat terasa seperti beban bila menuntut terlalu banyak menu dan klik)
  - [PubMed Central / NIH — Data Entry Burden & Tracking Fatigue](https://vertexaisearch.cloud.google.com/grounding-api-redirect/AUZIYQGfzTVHW3qn4iL1PeF6sn2JlajWK_4ToZRQSMFjQjPOCfMv3av6nqRuTTlpBgukYitjcrzq-xNWRmKPP85pXPvKU8_H1Of8PWvNGk9OR_GIvsj0N3BlpEcnroRL4KYQqd9dAIvsyuBV) (input manual yang berbelit memicu penghentian pemakaian)

## Kebiasaan penggunaan aplikasi
- **Saat buka aplikasi baru**: Langsung melewati atau mengabaikan layar pengantar, kutipan, maupun penjelasan panjang; dalam 3 detik pertama langsung mencari tempat mengetik atau tombol aksi paling mencolok agar bisa langsung mulai mencatat tanpa membaca panduan.
- Membuka aplikasi jurnal atau kebiasaan hanya dalam jeda singkat (30–60 detik) dengan satu ibu jari, sehingga menuntut jalur terpendek untuk mencatat satu hal singkat (pelajaran hari ini, satu kebaikan, atau perbaikan typo).
- Menulis catatan secara ringkas (1 kalimat atau potongan frasa) dan segera menekan tombol simpan terdekat; bila layar tidak langsung merespons atau meminta terlalu banyak langkah konfigurasi/pilihan, motivasinya langsung turun.
- Tidak terbiasa dengan istilah konseptual atau filosofis yang panjang; saat diminta merefleksikan keputusan, ia memilih opsi pertama yang bunyinya paling mendekati situasi tanpa membaca definisi detailnya.
- Saat mencari catatan lama dari minggu lalu, lebih suka menggulir cepat daftar sambil melirik kata kunci/tanggal atau langsung mengetuk kolom pencarian jika terlihat—enggan menelusuri filter bertingkat.

## Cara memindai layar
- **Yang pertama dilihat**: Tombol paling kontras di area jangkauan ibu jari (bawah atau tengah layar), judul utama berukuran besar di sisi kiri atas (pola F-shape), kolom input yang langsung tampak terbuka, serta 1–2 item catatan paling atas.
- **Yang sering dilewatkan**: Teks penjelasan kecil atau subjudul di bawah judul utama, kontrol teks kecil di pojok atas layar, ikon navigasi tanpa label teks yang tegas, informasi yang berada di bawah lipatan layar (*below the fold*), serta notifikasi konfirmasi yang samar atau tampil terlalu singkat.

## Ambang menyerah (terukur)
- Menyerah jika **3 aksi berturut-turut** (klik atau gulir) tidak menghasilkan perubahan layar yang jelas mendekati tujuannya.
- Menyerah jika harus **bolak-balik ke layar yang sama sebanyak 2 kali** tanpa menemukan tempat mencatat, daftar catatan minggu lalu, atau kontrol sunting.
- Menyerah jika tingkat keyakinan (`confidence`) berada **di bawah 45% selama 2 langkah berturut-turut**, atau jika satu tugas sederhana sudah menghabiskan **lebih dari 8 langkah** tanpa tanda progres nyata.
