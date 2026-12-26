# Admin: area kerja selebar layar

Tanggal: 2026-12-26
Status: disetujui dan dibangun di branch `feat/admin-workspace-layout`, belum di-merge

## Tujuan

Pengelola langsung melihat undangan mana yang harus dikerjakan lebih dulu,
berpindah bagian editor tanpa mencari di sidebar, dan memakai lebar layar penuh.

Di luar cakupan: skema database, server action, aturan akses, fitur bisnis
baru, portal pelanggan, dan halaman login.

## Pendekatan

1. **Susun ulang di dalam rute yang ada (diusulkan).** Sidebar, form, dan
   server action tetap. Yang berubah shell, dashboard, navigasi editor,
   katalog, dan pesanan. Bisa dikerjakan bertahap.
2. **Hanya hapus batas lebar.** Paling cepat, tetapi form jadi terlalu lebar
   dan urutan kerja di dashboard tetap tidak jelas.
3. **Papan kanban per tahap.** Enak dilihat saat pesanan banyak, tetapi
   terlalu kosong untuk volume sekarang dan butuh interaksi baru.

## Susunan

- **Shell:** sidebar 14rem, bar atas 3,5rem berisi judul halaman dan aksi
  utama, isi tanpa batas lebar dengan tepi 1,5rem (1rem di HP). Tautan "Lihat
  situs" pindah ke sidebar.
- **Dashboard:** tabel "Perlu dikerjakan" di atas, kemudian satu baris angka
  dan undangan yang terakhir diubah. Ringkasan pesanan di kanan hanya tampil
  saat checkout dibuka. Tanpa undangan, isinya tiga langkah mulai.
- **Undangan:** filter dan pencarian satu baris, lalu tabel selebar layar.
- **Editor:** sebelas bagian menjadi tab di bawah bar atas pada semua ukuran
  layar dan keluar dari sidebar. Tab yang belum lengkap diberi tanda. Kesiapan
  terbit tampil di kanan setiap bagian.
- **Ringkasan undangan:** tab pertama setiap undangan, ditambahkan atas permintaan
  Danar. Isinya kehadiran, RSVP 14 hari, respons terbaru, kunjungan, jadwal, dan
  kesiapan. Semua dari data yang sudah ada.
- **Tamu:** daftar di kiri dan form tambah tamu di kanan.
- **Katalog template:** daftar template di kiri, form satu template di kanan.
  Pilihan disimpan di `?tema=`.
- **Pesanan:** tabel. Detail pesanan menaruh data di kiri dan verifikasi atau
  pembuatan draf di kanan.

## Aturan

- Urutan "Perlu dikerjakan" memakai tenggat terdekat: tanggal habis masa aktif
  untuk undangan yang hampir berakhir, tanggal acara untuk lainnya. Undangan
  tanpa tanggal ada di akhir. Alasan yang dipakai tetap tiga yang sudah ada.
- Isi teks 0,875rem, judul halaman 1,125rem, baris tabel sekitar 3,5rem,
  tombol 2,25rem di desktop dan 2,75rem di HP.
- Kolom form paling banyak tiga. Panel samping 20rem dan turun ke bawah di
  bawah 1180px. Di HP, tabel menjadi baris bertumpuk.
- Token admin, Geist, dan ikon Lucide yang ada tetap dipakai.
- Arah desain: ENERGY 1, RHYTHM 1, MOTION 1, karena admin dipakai untuk kerja.

## Tahap pengerjaan

1. Shell, dashboard, dan daftar undangan, dengan tes urutan tenggat.
2. Editor dan halaman tamu.
3. Katalog template dan pesanan.

## Pemeriksaan

- Tes urutan tenggat, termasuk tanggal kosong dan undangan yang hampir berakhir.
- Lebar 320 sampai 1920px, keyboard, fokus, kontras AA, lint, typecheck, build.
- Halaman yang butuh login diperiksa bersama Danar atau dengan data contoh.
- `docs/DESIGN.md` bagian 27a diperbarui setelah selesai.
