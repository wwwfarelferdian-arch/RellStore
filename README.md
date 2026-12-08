# TECHSTOCK - Aplikasi Pengelolaan Toko Perlengkapan Komputer

> **Tugas Ujian Akhir Semester (UAS)**
> Mata Kuliah: Pemrograman Web 1
> Program Studi Sistem Informasi - Semester 5
> Universitas Pamulang Kampus Serang
> Tahun Akademik 2026/2027

---

## A. Deskripsi Aplikasi

**TECHSTOCK** adalah aplikasi website pengelolaan inventaris dan penjualan untuk toko perlengkapan komputer. Aplikasi ini memungkinkan pemilik atau pengelola toko untuk:

- Mencatat dan mengelola data produk perlengkapan komputer.
- Mengelola stok barang dan memantau ketersediaannya.
- Melakukan transaksi penjualan (kasir / Point of Sales).
- Melihat laporan penjualan dan riwayat transaksi.

Aplikasi dibangun **tanpa backend dan tanpa database** — seluruh data disimpan secara lokal di browser menggunakan **LocalStorage**, sehingga aplikasi tetap berfungsi penuh walaupun hanya dibuka melalui file HTML langsung dari folder.

---

## B. Fitur Utama

Berikut 8 fitur utama yang diimplementasikan:

| No | Fitur | Lokasi | Keterangan |
|----|-------|--------|------------|
| 1 | Dashboard Toko | `index.html` | Ringkasan total produk, total stok, jumlah transaksi, total pendapatan, indikator stok menipis/habis, transaksi terbaru |
| 2 | Manajemen Produk | `produk.html` | Tambah, tampilkan, edit, dan hapus data produk |
| 3 | Manajemen Stok | `produk.html` & `transaksi.html` | Atur jumlah stok, stok otomatis berkurang setelah transaksi |
| 4 | Kategori Produk | `produk.html` | Kategori utama (Perangkat, Komponen, Aksesori) & sub-kategori |
| 5 | Pencarian Produk | `produk.html` | Pencarian real-time berdasarkan nama atau sub-kategori |
| 6 | Indikator Stok | semua halaman | Badge berwarna: **Tersedia**, **Menipis**, **Habis** |
| 7 | Transaksi Penjualan | `transaksi.html` | Pilih produk, kelola keranjang, hitung total, bayar, kembalian, struk |
| 8 | Laporan Penjualan | `laporan.html` | Riwayat transaksi, total pendapatan, produk terjual, produk terlaris |

---

## C. Teknologi yang Digunakan

- **HTML5** dengan Semantic HTML (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`)
- **CSS3** dengan Responsive Web Design (CSS Variables, Grid, Flexbox, Media Query)
- **JavaScript Vanilla** (ES5-compatible)
- **jQuery 3.7.1** (dari CDN) untuk fitur toggle sidebar pada mobile
- **LocalStorage** untuk menyimpan data produk, transaksi, dan keranjang

### Implementasi Materi Pemrograman Web 1

| Materi | Implementasi pada Aplikasi |
|--------|----------------------------|
| **Function** | `tambahProduk`, `simpanProduk`, `hitungKembalian`, `prosesTransaksi`, dll |
| **Selection** | Percabangan untuk validasi stok (`getStatusStok`), validasi pembayaran, validasi form |
| **Looping** | Perulangan `for` untuk menampilkan daftar produk, keranjang, riwayat transaksi |
| **Object** | Object produk (`{id, nama, kategori, ...}`) dan object transaksi (`{id, tanggal, items, total, ...}`) |
| **DOM** | Manipulasi tabel produk, keranjang, kartu statistik dashboard, badge sidebar |
| **EventListener** | `click`, `input`, `change`, `submit`, `keydown` untuk tombol, pencarian, filter, form |
| **jQuery** | Toggle sidebar mobile, backdrop, badge keranjang |
| **Validasi Form** | Validasi tambah/edit produk: nama, kategori, merek, harga, stok, satuan |

---

## D. Struktur Folder

```
TECHSTOCK/
├── index.html              # Dashboard utama
├── produk.html             # Manajemen produk
├── transaksi.html          # Transaksi penjualan
├── laporan.html            # Laporan penjualan
├── style.css               # Seluruh styling aplikasi (di root folder)
├── js/
│   ├── script.js           # File utama: data awal, helper LocalStorage, dashboard, jQuery
│   ├── produk.js           # Logika halaman produk (CRUD, search, filter, validasi)
│   ├── transaksi.js        # Logika halaman transaksi (keranjang, pembayaran, struk)
│   └── laporan.js          # Logika halaman laporan (riwayat, ringkasan, produk terlaris)
├── assets/
│   ├── images/             # Folder gambar (kosong, siap diisi)
│   └── icons/              # Folder ikon (kosong, siap diisi)
├── .nojekyll               # Mencegah Jekyll processing di GitHub Pages
└── README.md               # Dokumentasi ini
```

---

## E. Cara Menjalankan Aplikasi

1. **Ekstrak** file `TECHSTOCK_UAS_PEMROGRAMAN_WEB.zip` ke folder mana pun di komputer Anda.
2. **Buka** file `index.html` dengan browser modern (Google Chrome, Mozilla Firefox, Microsoft Edge, atau Opera).
3. Aplikasi **langsung berfungsi** — data awal 25 produk perlengkapan komputer sudah tersedia otomatis.

### Catatan
- Aplikasi **tidak membutuhkan koneksi internet** untuk berjalan, kecuali untuk memuat **jQuery dari CDN** pada saat pertama dibuka. Untuk menjalankan tanpa internet, jQuery dapat diganti dengan file lokal di folder `assets/`.
- **Data tersimpan di LocalStorage browser**. Jika Anda mengakses dari browser atau perangkat berbeda, data tidak akan terbawa.
- Untuk **mengembalikan data awal**, hapus data LocalStorage melalui Developer Tools browser (F12 → Application → Local Storage → hapus key `techstock_produk`, `techstock_transaksi`, `techstock_keranjang`), lalu muat ulang halaman.

---

## F. Penjelasan Penggunaan LocalStorage

Aplikasi menggunakan **3 key LocalStorage** untuk menyimpan data:

| Key LocalStorage | Isi | Manipulasi |
|------------------|-----|------------|
| `techstock_produk` | Array of Object produk | Diset otomatis saat aplikasi pertama dibuka jika masih kosong. Diubah saat tambah/edit/hapus produk dan saat transaksi (stok berkurang). |
| `techstock_transaksi` | Array of Object transaksi | Ditambah setiap kali transaksi berhasil diproses. |
| `techstock_keranjang` | Array of Object item keranjang | Diperbarui saat user menambah/mengubah/menghapus item keranjang. Disimpan agar tidak hilang saat pindah halaman. |

### Fungsi Helper di `script.js`:

```javascript
getProdukList()        // Ambil daftar produk (auto-set data awal jika kosong)
saveProdukList(list)   // Simpan daftar produk
getTransaksiList()     // Ambil daftar transaksi
saveTransaksiList(l)   // Simpan daftar transaksi
getKeranjang()         // Ambil keranjang
saveKeranjang(k)       // Simpan keranjang
```

---

## G. Penjelasan Alur Pengelolaan Stok

1. **Saat aplikasi pertama dibuka**, `script.js` memeriksa LocalStorage. Jika `techstock_produk` belum ada, 25 produk awal disimpan secara otomatis.
2. **Indikator stok** ditentukan oleh fungsi `getStatusStok(stok)`:
   - `stok <= 0` → **Habis** (merah)
   - `stok 1 - 5` → **Menipis** (kuning)
   - `stok > 5` → **Tersedia** (hijau)
3. **Stok berubah** dalam dua situasi:
   - Saat user **edit produk** di halaman Produk.
   - Saat **transaksi berhasil** diproses — stok produk otomatis **berkurang** sesuai qty yang dibeli.
4. **Dashboard** menampilkan tabel "Produk Perlu Restock" yang otomatis memuat produk dengan status Menipis atau Habis.

---

## H. Penjelasan Alur Transaksi Penjualan

Alur lengkap transaksi pada halaman `transaksi.html`:

1. Pengguna membuka halaman transaksi.
2. Sistem menampilkan daftar produk yang tersedia dalam bentuk kartu.
3. Pengguna mencari/memfilter produk berdasarkan nama atau kategori.
4. Pengguna **klik kartu produk** untuk menambahkannya ke keranjang (qty awal = 1).
5. Sistem **memeriksa ketersediaan stok** (jika stok 0, produk tidak bisa diklik).
6. Produk masuk ke keranjang dengan **subtotal = harga × qty**.
7. Pengguna dapat **mengubah qty** atau **menghapus item** dari keranjang.
8. Sistem **mencegah qty melebihi stok tersedia**.
9. Sistem menghitung **total pembayaran** dari jumlah semua subtotal.
10. Pengguna **memasukkan nominal uang pembayaran**.
11. Sistem **memvalidasi pembayaran** — uang harus ≥ total belanja.
12. Sistem **menghitung uang kembalian** otomatis (bayar - total).
13. Pengguna klik tombol **"Proses Transaksi"**.
14. Sistem melakukan validasi final (stok cukup, pembayaran cukup).
15. Jika valid:
    - **Data transaksi dibuat** sebagai Object.
    - **Disimpan ke LocalStorage** (`techstock_transaksi`).
    - **Stok produk dikurangi** sesuai qty terjual.
    - **Keranjang dikosongkan**.
    - **Struk transaksi ditampilkan** dalam modal.
16. **Dashboard** dan **Laporan** otomatis memuat data terbaru saat halaman dibuka.

---

## I. Data Produk Awal

Aplikasi dilengkapi **25 produk awal** yang dibagi menjadi 3 kategori:

### Perangkat Komputer (8 produk)
Keyboard Mechanical, Keyboard Membrane, Mouse Wireless, Mouse Gaming, Monitor LED, Webcam, Headset Gaming, Speaker Komputer.

### Komponen Komputer (9 produk)
RAM DDR4, RAM DDR5, SSD SATA, SSD NVMe, Hard Disk, Motherboard, Processor, Power Supply, VGA Card.

### Aksesori Komputer (8 produk)
Mouse Pad, USB Hub, Kabel HDMI, Kabel LAN, Flashdisk, Card Reader, Cooling Pad, Adaptor Laptop.

Setiap produk memiliki atribut: **ID, Nama, Kategori, Sub-Kategori, Merek, Harga Beli, Harga Jual, Stok, Satuan**. Harga dalam **Rupiah (Rp)**.

---

## J. Komponen Penilaian UAS

| Komponen Penilaian | Bobot | Implementasi |
|--------------------|-------|--------------|
| HTML dan struktur halaman | 10% | 4 halaman semantic HTML5 terstruktur rapi |
| CSS dan desain website | 15% | Desain navy + electric blue, responsif penuh |
| Fungsionalitas aplikasi | 25% | 8 fitur utama berfungsi penuh |
| JavaScript dan logika program | 25% | Function, Selection, Looping, Object, Validasi |
| DOM, EventListener, dan jQuery | 15% | Manipulasi tabel/keranjang/dashboard, banyak event listener, jQuery toggle sidebar |
| Dokumentasi dan pemahaman kode | 10% | README lengkap, komentar kode lengkap |

---

## K. Browser yang Direkomendasikan

- Google Chrome (versi terbaru)
- Mozilla Firefox (versi terbaru)
- Microsoft Edge (versi terbaru)

---

## L. Cara Hosting di GitHub Pages

Aplikasi ini bisa di-hosting gratis di **GitHub Pages**. Ikuti langkah berikut:

### Langkah Upload

1. Buat repository baru di GitHub (misalnya `techstock-uas`).
2. Upload seluruh isi folder `TECHSTOCK/` ke root repository (bukan ke subfolder).
3. Pastikan folder `css/`, `js/`, `assets/` beserta file di dalamnya **ter-upload** (cek di GitHub web — folder harus bisa diklik dan isinya terlihat).
4. Buka **Settings → Pages** pada repo.
5. Pada **Source**: pilih `Deploy from a branch`.
6. Pada **Branch**: pilih `main` (atau `master`) dan folder `/root`.
7. Klik **Save**. Tunggu 1-2 menit hingga build selesai.
8. Akses aplikasi di: `https://<username>.github.io/<nama-repo>/`

### Tips Penting (Agar CSS & JS Terpanggil)

- **File `.nojekyll`** sudah disertakan di root proyek. File ini mencegah GitHub Pages memproses folder dengan Jekyll, sehingga semua file CSS/JS tetap dilayani apa adanya.
- **Path di HTML sudah relatif** (`css/style.css`, `js/script.js` — tanpa `/` di depan), jadi cocok untuk GitHub Pages project site di subdirectory.
- **Hindari huruf kapital** pada nama file & folder. Server GitHub Pages (Linux) bersifat case-sensitive: `Style.css` ≠ `style.css`.
- **Jangan host dari subfolder `/docs`** kecuali Anda memindahkan seluruh file ke sana — path relatif akan rusak.

### Troubleshooting: CSS/JS Tidak Muncul

Jika setelah hosting CSS tidak terpanggil (halaman tampil tanpa styling):

1. **Buka DevTools** (F12) → tab **Network** → reload halaman.
2. Cari baris `style.css` — lihat kolom **Status**:
   - `200` = OK, masalah di cache. Hard refresh: `Ctrl+Shift+R`.
   - `404` = file tidak ditemukan. Cek apakah folder `css/` benar-benar ter-upload ke GitHub.
3. Cek **Console** untuk error lain.
4. Pastikan **branch yang dipilih di Settings → Pages** sama dengan branch tempat file di-upload.
5. Tunggu 1-2 menit setelah push pertama — GitHub Pages butuh waktu build.

---

## M. Lisensi & Kredit

Aplikasi ini dibuat untuk memenuhi **Tugas UAS Pemrograman Web 1**, Program Studi Sistem Informasi, Universitas Pamulang Kampus Serang, Tahun Akademik 2026/2027.

**Tema**: Inventory & Sales Management (Nomor absen 12)
**Studi Kasus**: Toko Perlengkapan Komputer

---

© 2026 TECHSTOCK. Dibangun untuk tujuan pembelajaran.
