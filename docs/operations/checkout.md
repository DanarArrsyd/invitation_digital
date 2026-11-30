# Checkout dan verifikasi transfer

Checkout tersedia bila server menjalankan `TEMURAYA_SINGLE_OFFER=1` dan
`TEMURAYA_CHECKOUT=1`. Flag checkout mati secara default. Route customer
berada di `/template/{slug}/pesan`. Admin mengatur rekening dari
**Pesanan → Atur rekening pembayaran**.

## Verifikasi sebelum peluncuran

1. Setujui terms, refund dan kebijakan retensi. Siapkan staging, uji restore
   database dan Storage, dan ikuti [runbook akses admin](admin-authorization.md).
2. Terapkan migrasi `20261129000002_checkout.sql` dan
   `20261129000003_checkout_operations.sql` berurutan setelah role admin siap.
   Gunakan database, rekening contoh, dan
   [test keys Turnstile](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
   yang terpisah dari produksi saat pengujian.
3. Isi rekening dan aktifkan penerimaan order di staging. Coba checkout dari
   detail desain. Cocokkan nama rekening, nomor, jenis acara dan total transfer.
   Ulangi submit yang sama setelah mengubah rekening. Instruksi lama harus
   mengikuti snapshot awal dan pesanan baru memakai rekening aktif.
4. Cocokkan transaksi dengan mutasi bank, lalu input nominal dan referensi
   pada detail pesanan. Cek bahwa nominal salah ditolak, pengulangan dengan
   referensi yang sama aman, dan referensi tidak dapat dipakai di pesanan lain.
   Uji juga akun nonadmin serta dua customer dengan pesanan berbeda.
5. Dari pesanan terverifikasi, klik **Buat draf** dan ulangi permintaan yang sama.
   Pastikan satu draf terhubung, desain dan jenis acara sesuai pesanan, serta
   tautan editor, publikasi, dan tanggapan menuju undangan tersebut. Terbitkan
   undangan uji dan cocokkan filter status serta total transfer di dashboard.
6. Aktifkan flag checkout pada rilis yang disetujui setelah staging lolos.
   Pastikan admin melihat antrean, referensi, dan status pembayaran yang benar.

## Pilot tertutup

Set `TEMURAYA_CHECKOUT_PILOT=1` pada server peserta pilot. Isi
`TEMURAYA_CHECKOUT_PILOT_INVITES` dengan objek JSON yang memasangkan
email peserta dalam huruf kecil dengan digest SHA-256 kode mereka.
Server memeriksa pasangan ini sebelum Turnstile dan pencatatan pesanan.
Form tetap dapat dilihat publik, sedangkan instruksi transfer hanya
diberikan setelah pesanan yang lolos pemeriksaan berhasil dicatat.

Buat kode terpisah per peserta dengan generator acak berikut.

```sh
node -e 'const c = require("node:crypto"); const code = c.randomBytes(24).toString("base64url"); console.log(code); console.log(c.createHash("sha256").update(code).digest("hex"));'
```

Berikan kode pertama secara privat kepada peserta. Masukkan digest baris
kedua ke konfigurasi server dan hindari menyimpan daftar peserta atau
kode di repositori. Untuk mencabut undangan, hapus entri email dan
terapkan pembaruan konfigurasi. Konfigurasi kosong atau rusak menolak
pemesanan selama mode pilot aktif. Konfirmasi email portal setelah
verifikasi transfer tetap berjalan seperti biasa.

## Operasional

Pesanan menggunakan snapshot harga dan rekening. Verifikasi manual tercatat
dengan referensi, waktu, dan admin yang memverifikasi. Setelah perubahan
rekening, tangani transfer yang masih tertunda ke rekening lama sebagai
bagian dari rekonsiliasi. Untuk menghentikan order baru, nonaktifkan rekening.
Flag juga bisa dimatikan. Data order dan transfer yang sudah dicatat tetap
tersimpan. Pembatalan, refund, dan aktivasi portal customer masih terpisah.

Nilai **Transfer terverifikasi** di dashboard menjumlahkan nominal transfer
yang sudah diverifikasi. Status pengerjaan mengikuti status undangan dan
masa berlakunya. Undangan yang terhubung ke pesanan dipertahankan sebagai
bagian dari histori dan tidak dapat dipromosikan menjadi demo.
