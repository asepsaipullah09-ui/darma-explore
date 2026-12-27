# Dokumentasi Pengujian Project 1 — DarmaExplore

**Nama proyek:** DarmaExplore  
**Judul:** Perancangan Website Informasi dan Layanan Wisata pada Objek Wisata Waduk Darma  
**Jenis proyek:** Website native menggunakan HTML, CSS, dan JavaScript  
**Tanggal dokumentasi:** 27 Desember 2026  
**Metode pengujian:** Pengujian fungsional dan tampilan secara manual

---

## 1. Tujuan Pengujian

Pengujian dilakukan untuk memeriksa apakah fitur-fitur utama DarmaExplore berjalan sesuai dengan kebutuhan yang telah dirancang. Pemeriksaan mencakup autentikasi simulasi dan hak akses tiga aktor, alur permintaan wisatawan, pengelolaan fasilitas dan wahana, perubahan status wahana, pengelolaan berita, halaman FAQ, responsivitas, serta navigasi ant halaman.

Hasil pada dokumen ini dicatat berdasarkan hasil pengujian manual yang dilaporkan oleh pengembang. Pengujian ini bukan audit keamanan maupun pengujian oleh pihak independen.

## 2. Ruang Lingkup

Pengujian mencakup tiga aktor utama:

1. **Wisatawan**, untuk melihat informasi wisata, mengirim permintaan, serta memantau status dan riwayat permintaan.
2. **Petugas**, untuk melihat dan menangani permintaan serta memperbarui status wahana.
3. **Admin**, untuk mengelola informasi fasilitas, wahana, dan berita.

Halaman publik dan pendukung yang diperiksa meliputi Beranda, Profil, Fasilitas, Wahana, Informasi Kunjungan, Status Wahana, Permintaan, Login, Berita, FAQ, serta halaman 404. Area dashboard yang diperiksa meliputi Dashboard Wisatawan, Dashboard Petugas, dan Dashboard Admin.

## 3. Lingkungan dan Ketentuan Pengujian

- Aplikasi dijalankan secara lokal melalui server pengembangan.
- Pemeriksaan responsivitas dilakukan pada lebar layar 375 px, 768 px, dan 1366 px.
- Data pengujian dikelola melalui mekanisme penyimpanan sisi browser yang digunakan aplikasi.
- Data sementara untuk pengujian CRUD dihapus kembali setelah pengujian selesai.
- Status wahana yang diubah untuk pengujian dikembalikan ke kondisi awal.

> **Catatan:** Nama browser, versi browser, dan versi sistem operasi tidak dicatat dalam hasil pengujian yang tersedia. Informasi tersebut dapat ditambahkan apabila diperlukan oleh format laporan perkuliahan.

## 4. Hasil Pengujian

Keterangan: **Berhasil** berarti fungsi atau tampilan sesuai dengan hasil yang diharapkan pada pengujian manual.

### 4.1 Autentikasi dan Hak Akses

| ID | Skenario Pengujian | Hasil |
|---|---|---|
| AUTH-01 | Login sebagai Wisatawan | Berhasil |
| AUTH-02 | Login sebagai Petugas | Berhasil |
| AUTH-03 | Login sebagai Admin | Berhasil |
| AUTH-04 | Sistem menolak kata sandi yang salah | Berhasil |
| AUTH-05 | Pengguna berhasil melakukan logout | Berhasil |
| AUTH-06 | Pembatasan akses berdasarkan peran berjalan | Berhasil |

**Ringkasan:** 6 dari 6 skenario berhasil.

### 4.2 Alur Permintaan Wisatawan–Petugas

| ID | Skenario Pengujian | Hasil |
|---|---|---|
| REQ-01 | Wisatawan berhasil membuat permintaan | Berhasil |
| REQ-02 | Nomor permintaan dibuat secara otomatis | Berhasil |
| REQ-03 | Petugas dapat melihat permintaan Wisatawan | Berhasil |
| REQ-04 | Petugas dapat membuka detail permintaan | Berhasil |
| REQ-05 | Petugas dapat mengubah status menjadi Diproses | Berhasil |
| REQ-06 | Petugas dapat mengubah status menjadi Dijawab | Berhasil |
| REQ-07 | Jawaban Petugas berhasil disimpan | Berhasil |
| REQ-08 | Wisatawan dapat melihat status permintaan terbaru | Berhasil |
| REQ-09 | Jawaban Petugas tampil pada riwayat Wisatawan | Berhasil |
| REQ-10 | Ringkasan jumlah permintaan diperbarui | Berhasil |

**Ringkasan:** 10 dari 10 skenario berhasil.

### 4.3 CRUD Fasilitas

| ID | Skenario Pengujian | Hasil |
|---|---|---|
| FAC-01 | Admin menambahkan data fasilitas (Create) | Berhasil |
| FAC-02 | Data fasilitas tampil pada halaman publik (Read) | Berhasil |
| FAC-03 | Admin mengubah data fasilitas (Update) | Berhasil |
| FAC-04 | Perubahan fasilitas tersinkronisasi ke halaman publik | Berhasil |
| FAC-05 | Admin menghapus data fasilitas (Delete) | Berhasil |

**Ringkasan:** 5 dari 5 skenario berhasil.

### 4.4 CRUD Wahana

| ID | Skenario Pengujian | Hasil |
|---|---|---|
| WHN-01 | Admin menambahkan data wahana (Create) | Berhasil |
| WHN-02 | Data wahana tampil pada halaman publik (Read) | Berhasil |
| WHN-03 | Admin mengubah data wahana (Update) | Berhasil |
| WHN-04 | Perubahan wahana tersinkronisasi ke halaman publik dan dashboard Petugas | Berhasil |
| WHN-05 | Admin menghapus data wahana (Delete) | Berhasil |

**Ringkasan:** 5 dari 5 skenario berhasil.

### 4.5 Pengelolaan Status Wahana oleh Petugas

| ID | Skenario Pengujian | Hasil |
|---|---|---|
| STS-01 | Status wahana diubah menjadi Beroperasi | Berhasil |
| STS-02 | Status wahana diubah menjadi Tidak beroperasi | Berhasil |
| STS-03 | Status wahana diubah menjadi Perlu konfirmasi | Berhasil |
| STS-04 | Petugas menambahkan catatan | Berhasil |
| STS-05 | Perubahan status berhasil disimpan | Berhasil |
| STS-06 | Perubahan status tersinkronisasi ke halaman publik | Berhasil |
| STS-07 | Jumlah wahana berdasarkan status diperbarui | Berhasil |
| STS-08 | Status wahana dikembalikan ke kondisi awal setelah pengujian | Berhasil |

**Ringkasan:** 8 dari 8 skenario berhasil.

### 4.6 CRUD Berita

| ID | Skenario Pengujian | Hasil |
|---|---|---|
| NEWS-01 | Admin menambahkan berita (Create) | Berhasil |
| NEWS-02 | Berita tampil pada halaman publik (Read) | Berhasil |
| NEWS-03 | Admin mengubah berita (Update) | Berhasil |
| NEWS-04 | Perubahan berita tersinkronisasi ke halaman publik | Berhasil |
| NEWS-05 | Admin menghapus berita (Delete) | Berhasil |

**Ringkasan:** 5 dari 5 skenario berhasil.

### 4.7 Halaman FAQ

| ID | Skenario Pengujian | Hasil |
|---|---|---|
| FAQ-01 | Halaman FAQ berhasil dibuka | Berhasil |
| FAQ-02 | Accordion FAQ dapat dibuka dan ditutup | Berhasil |
| FAQ-03 | Navigasi dari halaman FAQ berfungsi | Berhasil |
| FAQ-04 | Tampilan FAQ pada perangkat HP dapat digunakan | Berhasil |

**Ringkasan:** 4 dari 4 skenario berhasil.

### 4.8 Responsivitas Halaman

Pemeriksaan dilakukan pada lebar layar 375 px, 768 px, dan 1366 px.

| ID | Halaman | Hasil |
|---|---|---|
| RWD-01 | Beranda | Berhasil |
| RWD-02 | Profil | Berhasil |
| RWD-03 | Fasilitas | Berhasil |
| RWD-04 | Wahana | Berhasil |
| RWD-05 | Informasi Kunjungan | Berhasil |
| RWD-06 | Status Wahana | Berhasil |
| RWD-07 | Permintaan | Berhasil |
| RWD-08 | Login | Berhasil |
| RWD-09 | Dashboard Wisatawan | Berhasil |
| RWD-10 | Dashboard Petugas | Berhasil |
| RWD-11 | Dashboard Admin | Berhasil |
| RWD-12 | Berita | Berhasil |
| RWD-13 | FAQ | Berhasil |
| RWD-14 | Halaman 404 | Berhasil |

**Ringkasan:** 14 dari 14 halaman berhasil diperiksa.

### 4.9 Navigasi dan Interaksi

| ID | Skenario Pengujian | Hasil |
|---|---|---|
| NAV-01 | Navigasi antarhalaman berfungsi | Berhasil |
| NAV-02 | Navigasi dashboard berfungsi | Berhasil |
| NAV-03 | Tombol kembali berfungsi | Berhasil |
| NAV-04 | Tombol menuju Beranda berfungsi | Berhasil |
| NAV-05 | Tidak ditemukan overflow horizontal yang tidak diperlukan | Berhasil |

**Ringkasan:** 5 dari 5 skenario berhasil.

## 5. Rekapitulasi Hasil

| Kategori | Berhasil | Total |
|---|---:|---:|
| Autentikasi dan hak akses | 6 | 6 |
| Alur permintaan Wisatawan–Petugas | 10 | 10 |
| CRUD Fasilitas | 5 | 5 |
| CRUD Wahana | 5 | 5 |
| Pengelolaan Status Wahana | 8 | 8 |
| CRUD Berita | 5 | 5 |
| FAQ | 4 | 4 |
| Responsivitas halaman | 14 | 14 |
| Navigasi dan interaksi | 5 | 5 |
| **Total** | **62** | **62** |

Berdasarkan hasil pengujian manual yang dilaporkan, seluruh 62 skenario dinyatakan berhasil. Dengan demikian, fitur-fitur yang termasuk dalam ruang lingkup pengujian dapat digunakan sesuai alur yang diuji.

## 6. Batasan Sistem

DarmaExplore merupakan prototipe akademik. Beberapa batasan yang perlu diperhatikan:

1. Sistem tidak menggunakan database server. Data disimpan menggunakan data statis dan/atau penyimpanan sisi browser sesuai implementasi aplikasi.
2. Login merupakan simulasi untuk membedakan peran pengguna, bukan sistem autentikasi produksi yang aman.
3. Data `localStorage` tersimpan pada browser dan origin yang digunakan. Data tidak otomatis tersinkronisasi ke perangkat atau browser lain.
4. Permintaan yang dibuat melalui prototipe merupakan simulasi alur layanan, bukan pemesanan resmi kepada pengelola Waduk Darma.
5. Prototipe tidak memproses pembayaran online atau transaksi nyata.
6. Halaman 404 khusus dapat dibuka secara langsung. Penayangan otomatis untuk URL yang tidak ditemukan bergantung pada konfigurasi server atau hosting.
7. Informasi wisata pada prototipe perlu diperiksa kembali kepada pengelola sebelum digunakan sebagai informasi operasional karena harga, jam layanan, dan ketersediaan fasilitas dapat berubah.

## 7. Kesimpulan

Berdasarkan pengujian manual yang telah dilakukan, DarmaExplore memperoleh hasil 62 dari 62 skenario berhasil. Pengujian mencakup fungsi tiga aktor, alur permintaan, pengelolaan fasilitas dan wahana, pembaruan status wahana, pengelolaan berita, FAQ, responsivitas halaman, serta navigasi.

Hasil tersebut menunjukkan bahwa prototipe telah memenuhi alur fungsional yang diuji dalam lingkungan lokal. Namun, hasil ini tidak boleh ditafsirkan sebagai bukti bahwa sistem telah siap digunakan sebagai layanan wisata resmi, karena aplikasi masih memiliki batasan berupa simulasi autentikasi, penyimpanan sisi browser, dan tidak adanya integrasi transaksi atau database server.

## 8. Dokumentasi Bukti Pengujian

Tambahkan tangkapan layar aktual ke folder bukti pengujian, kemudian lengkapi daftar berikut dengan nama file yang digunakan:

- [ ] Tampilan Beranda dan navigasi publik
- [ ] Login untuk masing-masing dari tiga aktor
- [ ] Dashboard Wisatawan
- [ ] Dashboard Petugas dan pengelolaan permintaan
- [ ] Dashboard Admin
- [ ] CRUD Fasilitas
- [ ] CRUD Wahana
- [ ] Perubahan status wahana
- [ ] CRUD Berita dan halaman publik Berita
- [ ] Halaman FAQ
- [ ] Tampilan responsif pada HP, tablet, dan desktop
- [ ] Halaman 404

**Catatan pengumpulan:** Gunakan screenshot asli dari aplikasi yang diuji. Jangan membuat atau mengubah gambar seolah-olah merupakan bukti hasil pengujian.
