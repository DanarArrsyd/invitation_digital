# Landing dan katalog: brand, lalu desain yang bisa digeser

Tanggal: 2026-12-26
Status: disetujui dan dibangun di branch `feat/landing-chooser-layout`, belum di-merge

## Tujuan

Pengunjung langsung mengenal Temuraya, lalu bisa memilih jenis acara,
membandingkan desain, dan membuka demo tepat di bawah pembuka. Isi halaman memakai lebar layar, sehingga monitor
besar tidak menyisakan ruang kosong di kanan dan kiri.

Di luar cakupan: harga, checkout, portal, skema database, halaman demo, dan
dashboard admin (dikerjakan setelah landing).

## Pendekatan

1. **Pembuka brand + deretan desain yang digeser (dipilih Danar).** Nama brand,
   kalimat singkat, dan gambar HP di pembuka. Desain berjejer ke samping.
2. **Panel pilihan tetap + dinding desain.** Semua desain terlihat sekaligus,
   tetapi pembukanya kurang memperkenalkan brand. Danar memilih arah lain.
3. **Hero lama yang dilebarkan.** Perubahan paling kecil, tetapi desain yang
   terlihat tetap hanya tiga.

## Susunan `/`

1. **Header** ikut saat digulir: Desain, Cara pesan, Harga, FAQ, WhatsApp.
2. **Pembuka.** Kiri: "Temuraya", kalimat singkat, harga, tombol "Pilih desain"
   dan WhatsApp. Kanan: tiga undangan asli dalam gambar HP.
   **Pilih desainmu.** Pilihan jenis acara, lalu satu deretan berisi semua
   desain. Di bawah gambar ada nama tema, deskripsi, "Coba demo" dan "Detail".
   Kotak terakhir menawarkan bantuan memilih.
3. **Yang dilihat tamu.** Dua layar undangan asli dan empat hal yang bisa
   dilakukan tamu.
4. **Siapa mengerjakan apa.** Tabel empat tahap: tugas pelanggan dan Temuraya.
5. **Harga dan FAQ** berdampingan.
6. **Footer** satu baris.

Di HP, gambar HP tampil di bawah kalimat pembuka dan deretan desain digeser
dengan jari. Harga dan WhatsApp pindah ke bar bawah.

## Aturan

- Lebar isi maksimum 120rem dengan tepi `clamp(1rem, 2.4vw, 2.75rem)`.
- Token `--tr-*`, Instrument Serif untuk judul, Geist untuk isi. Judul tegak.
- Gambar memakai tangkapan layar asli. Bingkai HP hanya dipakai di pembuka,
  sesuai permintaan Danar.
- Deretan desain bisa digeser dengan jari, mouse, tombol panah, dan keyboard.
  Deretan tidak bergerak sendiri. Tombol panah mati di ujung deretan.
- Arah desain: ENERGY 2, RHYTHM 3, MOTION 1. Aksen kuningan dipakai hemat.
- Filter memperbarui daftar tanpa muat ulang dan menyimpan `?acara=` di URL.
  Tanpa JavaScript, pilihan acara menuju `/template?acara=`.
- `/template` menampilkan semua desain sebagai grid dengan kartu yang sama. `/template/[slug]`
  mengikuti lebar dan kartu baru.
- Jumlah desain dihitung dari katalog. Acara tanpa desain tetap "Segera hadir".
- Etalase tiga paket lama tidak berubah saat `TEMURAYA_SINGLE_OFFER` mati.

- Ukuran dibuat ringkas atas permintaan Danar: nama brand 3,25-6,75rem, judul
  bagian 1,7-2,5rem, kartu desain 12,5-17rem (sekitar 52% lebar layar di HP).
- `/simulasi`, bar demo, dan checkout tetap memakai `.container` atau isi lama.

## Pemeriksaan

- Tes untuk filter: jenis acara valid, tidak valid, dan tanpa desain.
- Lebar 320, 375, 414, 768, 1024, 1366, 1440, dan 1920 tanpa geser samping.
- Keyboard, fokus, kontras AA, reduced motion, lint, typecheck, dan build.

## Perlu keputusan pemilik

- Lama pengerjaan, jumlah revisi, dan cara bayar yang berlaku. Sebelum ada
  jawaban, pertanyaan itu tidak ditampilkan di situs.
- Sampul Janji Kota dan Benang Sriwijaya masih bertema pernikahan, termasuk
  saat dipilih untuk acara lain.
