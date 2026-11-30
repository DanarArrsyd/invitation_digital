# Portal pelanggan

Portal berada di `/portal/pelanggan`. Checkout memasangkan setiap pesanan
dengan satu record pelanggan. Admin mencocokkan email pesanan dan
memverifikasi transfer sebelum memilih **Aktifkan akses portal** pada detail
pelanggan. Pelanggan meminta kode dari portal. Supabase mengonfirmasi email,
lalu database menghubungkan akun hanya ke record yang sudah disetujui.
Verifikasi ulang menggunakan kode baru merupakan cara masuk kembali dengan
email yang sama.

Jangan mengubah email pemilik atau menyambungkan ulang akun yang sudah
dihapus melalui operasi rutin. Hubungi pelanggan melalui kanal yang sudah
tercatat, verifikasi identitas dan bukti transaksi, lalu tinjau perubahan
owner sebagai tindakan dukungan terpisah. Menghapus akun Auth tidak membuka
akses kembali kepada pendaftar baru dengan alamat email yang sama.

## Staging

1. Ikuti [runbook checkout](checkout.md). Terapkan migrasi
   `20261129000004_checkout_portal.sql` dan
   `20261129000005_checkout_portal_guests.sql` setelah migrasi checkout.
2. Aktifkan konfirmasi email di Supabase Auth dan siapkan pengiriman email
   staging. Gunakan kode `{{ .Token }}` pada template **Magic Link** dan
   **Confirm sign up** untuk mencakup akun baru serta akun lama. Uji kode
   pertama, kode salah, kedaluwarsa, permintaan ulang dan login ulang.
   Periksa [dokumentasi template email Supabase](https://supabase.com/docs/guides/auth/auth-email-templates).
3. Siapkan test keys Turnstile dan jalankan dengan `TEMURAYA_SINGLE_OFFER=1`,
   `TEMURAYA_CHECKOUT=1`, dan `TEMURAYA_PORTAL=1`. Buat dua pesanan uji
   berbayar dengan alamat yang dikendalikan tim. Aktifkan satu per satu.
4. Pastikan pelanggan hanya melihat undangan dan tamunya sendiri, termasuk
   saat membuka URL undangan uji lain. Uji tambah, edit, hapus, cari nama,
   filter kategori, dan tamu tanpa nomor WhatsApp. Buka link personal lama
   setelah edit dan cocokkan nama tampil dengan nama yang diperbarui.
5. Di database staging, cocokkan aktor dan jenis perubahan tamu di
   `temuraya_private.checkout_guest_audit`. Log berisi ID, waktu, dan jenis
   tindakan. Nama, nomor WhatsApp, kategori, dan catatan tidak disalin ke log.

Untuk rollback aplikasi, matikan `TEMURAYA_PORTAL` dan pertahankan kolom baru,
guest token, serta histori. Flag mengatur jalur aplikasi. Penghentian akses
database untuk sesi yang sudah memiliki izin membutuhkan perubahan grant
terpisah sesuai prosedur operasional. Kirim kode hanya ke kotak surat uji
saat staging. Email dan pengiriman WhatsApp pelanggan produksi menunggu
cutover yang disetujui.

## Distribusi dan RSVP

1. Terapkan migrasi `20261129000006_atomic_public_rsvp.sql` dan
   `20261129000007_checkout_distribution.sql` sebelum mengaktifkan build
   yang memanggil RPC baru. Koordinasikan waktu pergantian build dan migrasi.
   Build lama dapat gagal memperbarui RSVP personal jika data historis
   memiliki duplikat. Build baru membaca satu respons aktif per tamu.
2. Di staging atur `NEXT_PUBLIC_SITE_URL` ke domain staging. Dari
   **Kirim dan RSVP**, uji undangan aktif serta undangan draf atau
   kedaluwarsa. Template tersimpan per undangan, dapat direset, dan perlu
   memuat `{invitation_link}`. Tanggal dan lokasi mengikuti acara pertama
   dalam urutan editor. Data yang kosong tampil sebagai “Menyusul”.
3. Cocokkan pratinjau, salin pesan dan salin link untuk tamu dengan serta
   tanpa nomor. Buka WhatsApp Web dan aplikasi mobile dengan nomor tim uji.
   Pembukaan WhatsApp bersifat percobaan membuka link. Setelah benar-benar
   mengirim, tandai terkirim secara manual. Batalkan tanda untuk menguji
   pemulihan status pembukaan sebelumnya. Periksa histori aksi dan aktor di
   `temuraya_private.distribution_events`.
4. Buka pratinjau, lalu buka link asli dengan token personal lama. Pratinjau
   tidak mengisi formulir atau mencatat kunjungan. Undangan asli harus
   menampilkan nama, menerima RSVP, dan memperbarui respons personal yang
   sama. Uji token undangan lain, masa aktif, serta toggle RSVP dan ucapan.
5. Periksa pasangan `invitation_id` dan `guest_id` dengan respons duplikat
   di staging. Migrasi mempertahankan baris lama dengan `superseded_at` dan
   memilih respons terbaru sebagai aktif. Angka admin dan portal memakai
   respons aktif. Respons tanpa tautan personal ditampilkan terpisah.

Untuk menghentikan distribusi portal, matikan `TEMURAYA_PORTAL` dan biarkan
build yang memanggil RPC RSVP tetap berjalan. Pemulihan build lama perlu
koordinasi dengan migrasi karena kontrak respons aktif berbeda. Seluruh
pengiriman WhatsApp dilakukan secara manual. Status terkirim dicatat oleh
operator, sehingga tidak menunjukkan status delivery atau read.

## Impor dan ekspor CSV

1. Terapkan migrasi `20261129000008_checkout_guest_csv.sql` setelah migrasi
   distribusi. Buka **Impor dan ekspor CSV** dari daftar tamu atau detail
   pesanan admin, lalu unduh template tamu.
2. Isi kolom `nama`, `whatsapp`, `kategori`, dan `catatan`. Kolom nama
   wajib. Di Excel, tetapkan kolom WhatsApp sebagai teks sebelum mengisi
   nomor agar nol di awal terbawa ke CSV. Simpan sebagai CSV UTF-8.
   Impor menerima pemisah koma atau titik koma, hingga 250 baris dan 256 KB.
3. Periksa file. Pratinjau menampilkan baris siap, duplikat, potensi bentrok,
   dan kesalahan. Baris dengan nama atau nomor yang mirip perlu dipilih
   jika memang mewakili tamu berbeda. Saat impor, server memeriksa kembali
   bentrokan dan menyimpan satu batch secara atomik. Tamu yang sudah ada
   mempertahankan data dan token. Untuk file yang sudah dikoreksi, pilih
   file tersebut dan buat pratinjau baru.
4. Unduh daftar tamu dari filter pencarian dan kategori, atau pilih filter
   RSVP menurut nama, kehadiran, dan sumber. Ekspor memakai respons RSVP
   aktif dan akses sesuai paket. Gunakan filter jika hasil melebihi
   5.000 baris. Data yang mirip formula diberi perlakuan teks pada file
   hasil. Uji alur membuka CSV di aplikasi spreadsheet tujuan dan
   simpan hasil olahan sebagai workbook untuk penggunaan spreadsheet.
   [Panduan OWASP tentang CSV](https://community.owasp.org/attacks/CSV_Injection).
5. Uji dua akun pelanggan dengan undangan berbeda dan satu admin. Cocokkan
   hasil retry, pencatatan aktor dan jumlah baris di
   `temuraya_private.guest_csv_batches` dan
   `temuraya_private.checkout_csv_exports`. File diproses di memori dan
   audit menyimpan metadata batch.

Format P2.1 ini CSV. Dukungan XLSX menunggu persetujuan pemilihan parser.

## Statistik akses

1. Terapkan `20261130000001_invitation_access_metrics.sql` setelah migrasi
   portal. Admin membuka **Lihat statistik akses terbaru** dari Tanggapan.
   Pelanggan membuka **Statistik akses** dari undangan Grand miliknya.
2. Laporan 7 dan 30 hari memakai batas hari WIB. **Kunjungan** dicatat
   setelah halaman undangan aktif di browser. **Buka sampul** dicatat dari
   tombol pembuka. Setiap jenis dihitung maksimal sekali per browser dan
   undangan dalam slot tetap 30 menit. **Browser harian** menjumlahkan
   browser berbeda per hari, sehingga browser yang kembali pada hari lain
   dihitung kembali. Perangkat atau profil yang berbeda bisa dihitung
   terpisah.
3. Buka undangan dari dua profil browser. Muat ulang pada slot yang sama,
   bandingkan grafik dengan data harian, lalu coba demo, pratinjau,
   undangan kedaluwarsa, dan akun pemilik lain. Akses dari tautan yang
   diteruskan ikut tercatat. Penyaringan preview dan crawler umum
   mengurangi lalu lintas otomatis. Browser otomatis yang meniru
   penjelajahan bisa tetap tercatat.
4. Laporan terbaru memakai kejadian yang dicatat setelah pembaruan.
   Histori di Tanggapan admin menggabungkan pencatatan lama dan baru.
   Arsip 90 hari tetap berjalan dengan pengelompokan historis UTC.
   Kejadian baru memakai ID browser acak serta ID undangan, tanpa URL,
   token tamu, nomor kontak, atau identitas penerima.
5. Verifikasi juga keadaan kosong, gagal memuat, dan lambat. Cocokkan
   jumlah RSVP dengan laporan respons. Status kirim tetap mengikuti
   konfirmasi manual dari pengelola undangan.
