/* =====================================================
   TECHSTOCK - SCRIPT.JS (File Utama / Shared)
   Berisi:
   - Data awal produk (Object + Array)
   - Helper LocalStorage (simpan / ambil data)
   - Helper format Rupiah
   - Helper status stok (Selection)
   - Navigasi sidebar + jQuery untuk toggle sidebar
   - Update badge sidebar (jumlah item keranjang)
   ===================================================== */

/* ----- Konstanta Key LocalStorage ----- */
var KEY_PRODUK = "techstock_produk";
var KEY_TRANSAKSI = "techstock_transaksi";
var KEY_KERANJANG = "techstock_keranjang";

/* =====================================================
   DATA AWAL PRODUK
   Dipakai hanya jika LocalStorage masih kosong
   (pertama kali aplikasi dijalankan).
   Tiap produk = Object dengan atribut lengkap.
   ===================================================== */
var DATA_AWAL_PRODUK = [
    // ----- Kategori: Perangkat Komputer -----
    {
        id: "P001",
        nama: "Keyboard Mechanical Razer BlackWidow V3",
        kategori: "Perangkat Komputer",
        subKategori: "Keyboard Mechanical",
        merek: "Razer",
        hargaBeli: 950000,
        hargaJual: 1290000,
        stok: 8,
        satuan: "Unit"
    },
    {
        id: "P002",
        nama: "Keyboard Membrane Logitech K120",
        kategori: "Perangkat Komputer",
        subKategori: "Keyboard Membrane",
        merek: "Logitech",
        hargaBeli: 150000,
        hargaJual: 220000,
        stok: 25,
        satuan: "Unit"
    },
    {
        id: "P003",
        nama: "Mouse Wireless Logitech M331 Silent",
        kategori: "Perangkat Komputer",
        subKategori: "Mouse Wireless",
        merek: "Logitech",
        hargaBeli: 200000,
        hargaJual: 285000,
        stok: 15,
        satuan: "Unit"
    },
    {
        id: "P004",
        nama: "Mouse Gaming Razer DeathAdder V2",
        kategori: "Perangkat Komputer",
        subKategori: "Mouse Gaming",
        merek: "Razer",
        hargaBeli: 520000,
        hargaJual: 680000,
        stok: 4,
        satuan: "Unit"
    },
    {
        id: "P005",
        nama: "Monitor LED ASUS VA24EHE 24 Inch",
        kategori: "Perangkat Komputer",
        subKategori: "Monitor LED",
        merek: "ASUS",
        hargaBeli: 1550000,
        hargaJual: 1890000,
        stok: 6,
        satuan: "Unit"
    },
    {
        id: "P006",
        nama: "Webcam Logitech C920 HD Pro",
        kategori: "Perangkat Komputer",
        subKategori: "Webcam",
        merek: "Logitech",
        hargaBeli: 700000,
        hargaJual: 875000,
        stok: 10,
        satuan: "Unit"
    },
    {
        id: "P007",
        nama: "Headset Gaming HyperX Cloud II",
        kategori: "Perangkat Komputer",
        subKategori: "Headset Gaming",
        merek: "HyperX",
        hargaBeli: 780000,
        hargaJual: 965000,
        stok: 7,
        satuan: "Unit"
    },
    {
        id: "P008",
        nama: "Speaker Komputer Edifier R1280T",
        kategori: "Perangkat Komputer",
        subKategori: "Speaker Komputer",
        merek: "Edifier",
        hargaBeli: 600000,
        hargaJual: 755000,
        stok: 0,
        satuan: "Unit"
    },

    // ----- Kategori: Komponen Komputer -----
    {
        id: "P009",
        nama: "RAM DDR4 Corsair Vengeance 8GB",
        kategori: "Komponen Komputer",
        subKategori: "RAM DDR4",
        merek: "Corsair",
        hargaBeli: 380000,
        hargaJual: 455000,
        stok: 18,
        satuan: "Unit"
    },
    {
        id: "P010",
        nama: "RAM DDR5 Kingston Fury Beast 16GB",
        kategori: "Komponen Komputer",
        subKategori: "RAM DDR5",
        merek: "Kingston",
        hargaBeli: 980000,
        hargaJual: 1250000,
        stok: 5,
        satuan: "Unit"
    },
    {
        id: "P011",
        nama: "SSD SATA Samsung 870 EVO 500GB",
        kategori: "Komponen Komputer",
        subKategori: "SSD SATA",
        merek: "Samsung",
        hargaBeli: 600000,
        hargaJual: 755000,
        stok: 12,
        satuan: "Unit"
    },
    {
        id: "P012",
        nama: "SSD NVMe Samsung 980 PRO 1TB",
        kategori: "Komponen Komputer",
        subKategori: "SSD NVMe",
        merek: "Samsung",
        hargaBeli: 1500000,
        hargaJual: 1850000,
        stok: 3,
        satuan: "Unit"
    },
    {
        id: "P013",
        nama: "Hard Disk Seagate Barracuda 2TB",
        kategori: "Komponen Komputer",
        subKategori: "Hard Disk",
        merek: "Seagate",
        hargaBeli: 720000,
        hargaJual: 865000,
        stok: 9,
        satuan: "Unit"
    },
    {
        id: "P014",
        nama: "Motherboard ASUS Prime B550M",
        kategori: "Komponen Komputer",
        subKategori: "Motherboard",
        merek: "ASUS",
        hargaBeli: 1250000,
        hargaJual: 1490000,
        stok: 4,
        satuan: "Unit"
    },
    {
        id: "P015",
        nama: "Processor AMD Ryzen 5 5600",
        kategori: "Komponen Komputer",
        subKategori: "Processor",
        merek: "AMD",
        hargaBeli: 2150000,
        hargaJual: 2450000,
        stok: 6,
        satuan: "Unit"
    },
    {
        id: "P016",
        nama: "Power Supply Corsair CV650 80+ Bronze",
        kategori: "Komponen Komputer",
        subKategori: "Power Supply",
        merek: "Corsair",
        hargaBeli: 780000,
        hargaJual: 945000,
        stok: 8,
        satuan: "Unit"
    },
    {
        id: "P017",
        nama: "VGA Card NVIDIA GeForce RTX 3060",
        kategori: "Komponen Komputer",
        subKategori: "VGA Card",
        merek: "NVIDIA",
        hargaBeli: 4800000,
        hargaJual: 5500000,
        stok: 2,
        satuan: "Unit"
    },

    // ----- Kategori: Aksesori Komputer -----
    {
        id: "P018",
        nama: "Mouse Pad Fantech MP16 Large",
        kategori: "Aksesori Komputer",
        subKategori: "Mouse Pad",
        merek: "Fantech",
        hargaBeli: 55000,
        hargaJual: 78000,
        stok: 40,
        satuan: "Pcs"
    },
    {
        id: "P019",
        nama: "USB Hub Anker 4-Port USB 3.0",
        kategori: "Aksesori Komputer",
        subKategori: "USB Hub",
        merek: "Anker",
        hargaBeli: 180000,
        hargaJual: 255000,
        stok: 14,
        satuan: "Unit"
    },
    {
        id: "P020",
        nama: "Kabel HDMI Baseus 4K 2 Meter",
        kategori: "Aksesori Komputer",
        subKategori: "Kabel HDMI",
        merek: "Baseus",
        hargaBeli: 60000,
        hargaJual: 89000,
        stok: 30,
        satuan: "Pcs"
    },
    {
        id: "P021",
        nama: "Kabel LAN UTP Cat6 5 Meter",
        kategori: "Aksesori Komputer",
        subKategori: "Kabel LAN",
        merek: "Nexans",
        hargaBeli: 22000,
        hargaJual: 36000,
        stok: 50,
        satuan: "Pcs"
    },
    {
        id: "P022",
        nama: "Flashdisk Sandisk Cruzer Blade 32GB",
        kategori: "Aksesori Komputer",
        subKategori: "Flashdisk",
        merek: "Sandisk",
        hargaBeli: 70000,
        hargaJual: 98000,
        stok: 22,
        satuan: "Pcs"
    },
    {
        id: "P023",
        nama: "Card Reader Transcend RDF8 USB 3.0",
        kategori: "Aksesori Komputer",
        subKategori: "Card Reader",
        merek: "Transcend",
        hargaBeli: 110000,
        hargaJual: 149000,
        stok: 11,
        satuan: "Unit"
    },
    {
        id: "P024",
        nama: "Cooling Pad Fantech NC9",
        kategori: "Aksesori Komputer",
        subKategori: "Cooling Pad",
        merek: "Fantech",
        hargaBeli: 145000,
        hargaJual: 199000,
        stok: 9,
        satuan: "Unit"
    },
    {
        id: "P025",
        nama: "Adaptor Laptop ASUS 65W Original",
        kategori: "Aksesori Komputer",
        subKategori: "Adaptor Laptop",
        merek: "ASUS",
        hargaBeli: 220000,
        hargaJual: 299000,
        stok: 0,
        satuan: "Unit"
    }
];

/* =====================================================
   HELPER LOCALSTORAGE
   ===================================================== */

/* Ambil daftar produk dari LocalStorage.
   Jika kosong, isi dengan DATA_AWAL_PRODUK lalu simpan. */
function getProdukList() {
    var data = localStorage.getItem(KEY_PRODUK);
    if (data === null) {
        // Looping: simpan data awal ke LocalStorage
        localStorage.setItem(KEY_PRODUK, JSON.stringify(DATA_AWAL_PRODUK));
        return DATA_AWAL_PRODUK;
    }
    return JSON.parse(data);
}

/* Simpan daftar produk ke LocalStorage */
function saveProdukList(listProduk) {
    localStorage.setItem(KEY_PRODUK, JSON.stringify(listProduk));
}

/* Ambil daftar transaksi dari LocalStorage */
function getTransaksiList() {
    var data = localStorage.getItem(KEY_TRANSAKSI);
    if (data === null) {
        return [];
    }
    return JSON.parse(data);
}

/* Simpan daftar transaksi ke LocalStorage */
function saveTransaksiList(listTransaksi) {
    localStorage.setItem(KEY_TRANSAKSI, JSON.stringify(listTransaksi));
}

/* Ambil keranjang belanja dari LocalStorage */
function getKeranjang() {
    var data = localStorage.getItem(KEY_KERANJANG);
    if (data === null) {
        return [];
    }
    return JSON.parse(data);
}

/* Simpan keranjang belanja ke LocalStorage */
function saveKeranjang(keranjang) {
    localStorage.setItem(KEY_KERANJANG, JSON.stringify(keranjang));
}

/* =====================================================
   HELPER FORMAT & STATUS
   ===================================================== */

/* Format angka menjadi Rupiah, contoh: 1200000 -> "Rp 1.200.000" */
function formatRupiah(angka) {
    // Pastikan input adalah angka
    var n = Number(angka) || 0;
    // Gunakan toLocaleString untuk pemisah ribuan
    return "Rp " + n.toLocaleString("id-ID");
}

/* Tentukan status stok berdasarkan jumlah (Selection)
   - 0          -> "Habis"
   - 1 s/d 5    -> "Menipis"
   - > 5        -> "Tersedia" */
function getStatusStok(stok) {
    if (stok <= 0) {
        return "Habis";
    } else if (stok <= 5) {
        return "Menipis";
    } else {
        return "Tersedia";
    }
}

/* Buat ID transaksi baru dengan format TRX-YYYYMMDD-HHMMSS */
function generateIdTransaksi() {
    var d = new Date();
    var pad = function(n) { return n < 10 ? "0" + n : "" + n; };
    var y = d.getFullYear();
    var m = pad(d.getMonth() + 1);
    var day = pad(d.getDate());
    var h = pad(d.getHours());
    var mi = pad(d.getMinutes());
    var s = pad(d.getSeconds());
    return "TRX-" + y + m + day + "-" + h + mi + s;
}

/* Buat ID produk baru otomatis: P026, P027, dst */
function generateIdProduk(listProduk) {
    var maxNum = 0;
    // Looping: cari nomor ID terbesar
    for (var i = 0; i < listProduk.length; i++) {
        var idStr = listProduk[i].id; // contoh "P015"
        var num = parseInt(idStr.substring(1), 10); // ambil angka setelah "P"
        if (!isNaN(num) && num > maxNum) {
            maxNum = num;
        }
    }
    var nextNum = maxNum + 1;
    // Format jadi 3 digit: P001, P026, dst
    var id = "P" + ("00" + nextNum).slice(-3);
    return id;
}

/* Format tanggal untuk tampilan: "08 Des 2026, 14:30" */
function formatTanggal(tanggalStr) {
    var d = new Date(tanggalStr);
    var bulan = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
                 "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
    var pad = function(n) { return n < 10 ? "0" + n : "" + n; };
    return pad(d.getDate()) + " " + bulan[d.getMonth()] + " " +
           d.getFullYear() + ", " + pad(d.getHours()) + ":" + pad(d.getMinutes());
}

/* =====================================================
   NAVIGASI & SIDEBAR (menggunakan jQuery)
   Ini adalah implementasi jQuery minimal yang berfungsi:
   - Toggle sidebar pada tampilan mobile
   - Backdrop untuk menutup sidebar
   ===================================================== */
$(document).ready(function() {

    // Event: klik tombol hamburger -> buka/tutup sidebar
    $("#btnSidebar").on("click", function() {
        $("#sidebar").toggleClass("show");
        $("#sidebarBackdrop").toggleClass("show");
    });

    // Event: klik backdrop -> tutup sidebar
    $("#sidebarBackdrop").on("click", function() {
        $("#sidebar").removeClass("show");
        $("#sidebarBackdrop").removeClass("show");
    });

    // Event: tekan tombol Escape -> tutup modal & sidebar
    $(document).on("keydown", function(e) {
        if (e.key === "Escape") {
            $("#sidebar").removeClass("show");
            $("#sidebarBackdrop").removeClass("show");
            $(".modal-overlay").removeClass("show");
        }
    });

    // Update badge jumlah item di keranjang (sidebar)
    updateBadgeKeranjang();
});

/* Update angka badge pada menu sidebar "Transaksi" */
function updateBadgeKeranjang() {
    var keranjang = getKeranjang();
    var total = 0;
    // Looping: jumlahkan qty semua item keranjang
    for (var i = 0; i < keranjang.length; i++) {
        total += keranjang[i].qty;
    }
    // Tampilkan badge hanya jika ada item
    if (typeof $ !== "undefined") {
        if (total > 0) {
            $("#badgeKeranjang").text(total).show();
        } else {
            $("#badgeKeranjang").hide();
        }
    }
}

/* =====================================================
   INISIALISASI: pastikan data awal tersedia
   Dipanggil di setiap halaman (lewat getProdukList otomatis)
   ===================================================== */
function initTechStock() {
    // Cukup panggil getProdukList untuk memastikan data awal tersimpan
    getProdukList();
}

/* =====================================================
   DASHBOARD (index.html)
   - Hitung & tampilkan kartu statistik
   - Tampilkan tabel produk dengan stok menipis/habis
   - Tampilkan transaksi terbaru
   ===================================================== */

/* Hitung dan tampilkan semua kartu statistik pada Dashboard */
function tampilkanDashboard() {
    var semuaProduk = getProdukList();
    var semuaTransaksi = getTransaksiList();

    // Hitung total produk
    var totalProduk = semuaProduk.length;

    // Hitung total stok (jumlah semua qty)
    var totalStok = 0;
    // Looping
    for (var i = 0; i < semuaProduk.length; i++) {
        totalStok += semuaProduk[i].stok;
    }

    // Hitung produk stok menipis (stok 1-5) dan habis (stok 0)
    var stokMenipis = 0;
    var stokHabis = 0;
    for (var j = 0; j < semuaProduk.length; j++) {
        var status = getStatusStok(semuaProduk[j].stok); // Selection
        if (status === "Menipis") {
            stokMenipis++;
        } else if (status === "Habis") {
            stokHabis++;
        }
    }
    var perluRestock = stokMenipis + stokHabis;

    // Hitung total transaksi
    var totalTransaksi = semuaTransaksi.length;

    // Hitung total pendapatan
    var totalPendapatan = 0;
    for (var k = 0; k < semuaTransaksi.length; k++) {
        totalPendapatan += semuaTransaksi[k].total;
    }

    // Manipulasi DOM: tampilkan ke kartu statistik
    setText("statTotalProduk", totalProduk);
    setText("statTotalStok", totalStok + " unit");
    setText("statPerluRestock", perluRestock);
    setText("statTotalTransaksi", totalTransaksi);
    setText("statTotalPendapatan", formatRupiah(totalPendapatan));
    setText("statStokHabis", stokHabis);
    setText("statStokMenipis", stokMenipis);

    // Tampilkan tabel produk stok menipis & habis
    tampilkanTabelStokMenipis(semuaProduk);

    // Tampilkan transaksi terbaru (5 terakhir)
    tampilkanTransaksiTerbaru(semuaTransaksi);
}

/* Helper: aman set textContent (cek elemen dulu) */
function setText(id, value) {
    var el = document.getElementById(id);
    if (el) {
        el.textContent = value;
    }
}

/* Tampilkan tabel produk dengan stok menipis / habis */
function tampilkanTabelStokMenipis(semuaProduk) {
    var tbody = document.getElementById("tabelStokMenipisBody");
    if (!tbody) return;

    // Saring produk yang stoknya menipis atau habis
    var daftarPerluRestock = [];
    for (var i = 0; i < semuaProduk.length; i++) {
        var status = getStatusStok(semuaProduk[i].stok);
        if (status === "Menipis" || status === "Habis") {
            daftarPerluRestock.push(semuaProduk[i]);
        }
    }

    // Jika tidak ada, tampilkan empty state
    if (daftarPerluRestock.length === 0) {
        tbody.innerHTML =
            '<tr><td colspan="5">' +
            '<div class="empty-state">' +
              '<span class="icon">✅</span>' +
              '<div class="title">Semua stok aman</div>' +
              '<div class="desc">Tidak ada produk dengan stok menipis atau habis saat ini.</div>' +
            '</div>' +
            '</td></tr>';
        return;
    }

    // Urutkan: stok habis dulu, lalu stok menipis dari paling sedikit
    // Bubble sort sederhana
    for (var a = 0; a < daftarPerluRestock.length - 1; a++) {
        for (var b = 0; b < daftarPerluRestock.length - 1 - a; b++) {
            if (daftarPerluRestock[b].stok > daftarPerluRestock[b + 1].stok) {
                var tmp = daftarPerluRestock[b];
                daftarPerluRestock[b] = daftarPerluRestock[b + 1];
                daftarPerluRestock[b + 1] = tmp;
            }
        }
    }

    // Bangun baris tabel dengan Looping
    var html = "";
    for (var m = 0; m < daftarPerluRestock.length; m++) {
        var p = daftarPerluRestock[m];
        var status = getStatusStok(p.stok);
        var cls = status.toLowerCase();
        html += "<tr>";
        html += "<td class='produk-id'>" + p.id + "</td>";
        html += "<td class='produk-nama'>" + p.nama + "</td>";
        html += "<td><span class='badge kategori'>" + p.subKategori + "</span></td>";
        html += "<td class='text-center fw-700'>" + p.stok + " " + p.satuan + "</td>";
        html += "<td class='text-center'><span class='badge " + cls + "'>" + status + "</span></td>";
        html += "</tr>";
    }
    tbody.innerHTML = html;
}

/* Tampilkan 5 transaksi terbaru di dashboard */
function tampilkanTransaksiTerbaru(semuaTransaksi) {
    var tbody = document.getElementById("tabelTransaksiTerbaruBody");
    if (!tbody) return;

    // Jika belum ada transaksi
    if (semuaTransaksi.length === 0) {
        tbody.innerHTML =
            '<tr><td colspan="4">' +
            '<div class="empty-state">' +
              '<span class="icon">🧾</span>' +
              '<div class="title">Belum ada transaksi</div>' +
              '<div class="desc">Transaksi penjualan akan tampil di sini setelah dilakukan pada halaman Transaksi.</div>' +
            '</div>' +
            '</td></tr>';
        return;
    }

    // Urutkan dari terbaru (bubble sort sederhana)
    var daftar = [];
    for (var i = 0; i < semuaTransaksi.length; i++) {
        daftar.push(semuaTransaksi[i]);
    }
    for (var a = 0; a < daftar.length - 1; a++) {
        for (var b = 0; b < daftar.length - 1 - a; b++) {
            var t1 = new Date(daftar[b].tanggal).getTime();
            var t2 = new Date(daftar[b + 1].tanggal).getTime();
            if (t1 < t2) {
                var tmp = daftar[b];
                daftar[b] = daftar[b + 1];
                daftar[b + 1] = tmp;
            }
        }
    }

    // Ambil 5 teratas
    var jumlahTampil = Math.min(5, daftar.length);
    var html = "";
    for (var k = 0; k < jumlahTampil; k++) {
        var trx = daftar[k];
        html += "<tr>";
        html += "<td class='produk-id'>" + trx.id + "</td>";
        html += "<td>" + formatTanggal(trx.tanggal) + "</td>";
        html += "<td class='text-center'>" + trx.items.length + " produk</td>";
        html += "<td class='harga text-success fw-700'>" + formatRupiah(trx.total) + "</td>";
        html += "</tr>";
    }
    tbody.innerHTML = html;
}

/* Event listener khusus halaman dashboard */
document.addEventListener("DOMContentLoaded", function() {
    // Jika halaman memiliki elemen dashboard, tampilkan data
    if (document.getElementById("statTotalProduk")) {
        tampilkanDashboard();
    }
});

