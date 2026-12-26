# Landing dan katalog: pilih acara, lalu lihat desain

Tanggal: 2026-12-26
Status: menunggu persetujuan Danar

## Tujuan

Pengunjung bisa memilih jenis acara, membandingkan desain, dan membuka demo
langsung dari layar pertama. Isi halaman memakai lebar layar, sehingga monitor
besar tidak menyisakan ruang kosong di kanan dan kiri.

Di luar cakupan: harga, checkout, portal, skema database, halaman demo, dan
dashboard admin (dikerjakan setelah landing).

## Pendekatan

1. **Panel pilihan tetap + dinding desain (diusulkan).** Pilihan acara, harga,
   dan WhatsApp selalu terlihat saat desain digulir. Hero promosi hilang.
2. **Hero lama yang dilebarkan.** Perubahan paling kecil, tetapi pengunjung
   masih harus melewati promosi sebelum melihat desain.
3. **Kuis pemilih desain.** Terarah, tetapi menambah langkah dan logika untuk
   katalog yang baru berisi 8 desain.

## Susunan `/`

1. **Header** ikut saat digulir: Desain, Cara pesan, Harga, FAQ, WhatsApp.
2. **Pilih desain.** Kiri: judul, pilihan acara dengan jumlah desain, harga,
   WhatsApp. Kanan: semua desain, 4 kolom di desktop. Tiap kartu punya "Coba
   demo" dan "Detail". Kotak terakhir menawarkan bantuan memilih.
3. **Yang dilihat tamu.** Dua layar undangan asli dan empat hal yang bisa
   dilakukan tamu.
4. **Siapa mengerjakan apa.** Tabel empat tahap: tugas pelanggan dan Temuraya.
5. **Harga dan FAQ** berdampingan.
6. **Footer** satu baris.

Di HP, panel pilihan tampil di atas desain dan desain memakai 2 kolom. Harga
dan WhatsApp pindah ke bar bawah.

## Aturan

- Lebar isi maksimum 120rem dengan tepi `clamp(1rem, 2.4vw, 2.75rem)`.
- Token `--tr-*`, Instrument Serif untuk judul, Geist untuk isi. Judul tegak.
- Gambar memakai tangkapan layar asli tanpa bingkai HP buatan.
- Arah desain: ENERGY 2, RHYTHM 3, MOTION 1. Aksen kuningan dipakai hemat.
- Filter memperbarui daftar tanpa muat ulang dan menyimpan `?acara=` di URL.
  Tanpa JavaScript, pilihan acara menuju `/template?acara=`.
- `/template` memakai panel dan dinding desain yang sama. `/template/[slug]`
  mengikuti lebar dan kartu baru.
- Jumlah desain dihitung dari katalog. Acara tanpa desain tetap "Segera hadir".
- Etalase tiga paket lama tidak berubah saat `TEMURAYA_SINGLE_OFFER` mati.

## Pemeriksaan

- Tes untuk filter: jenis acara valid, tidak valid, dan tanpa desain.
- Lebar 320, 375, 414, 768, 1024, 1366, 1440, dan 1920 tanpa geser samping.
- Keyboard, fokus, kontras AA, reduced motion, lint, typecheck, dan build.

## Perlu keputusan pemilik

- Lama pengerjaan, jumlah revisi, dan cara bayar yang berlaku. Sebelum ada
  jawaban, pertanyaan itu tidak ditampilkan di situs.
- Sampul Janji Kota dan Benang Sriwijaya masih bertema pernikahan, termasuk
  saat dipilih untuk acara lain.
