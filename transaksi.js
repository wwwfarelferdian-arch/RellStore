/* =====================================================
   TECHSTOCK - TRANSAKSI.JS
   Berisi logika halaman "transaksi.html":
   - Menampilkan daftar produk yang tersedia
   - Tambah produk ke keranjang
   - Ubah qty item di keranjang
   - Hapus item dari keranjang
   - Hitung subtotal & total pembayaran
   - Input pembayaran, validasi, hitung kembalian
   - Proses transaksi: simpan + kurangi stok
   ===================================================== */

/* Pastikan data tersedia */
initTechStock();

/* =====================================================
   TAMPILKAN DAFTAR PRODUK UNTUK DIPILIH
   ===================================================== */
function tampilkanProdukTransaksi() {
    var semuaProduk = getProdukList();
    var kataKunci = document.getElementById("cariProdukTrx").value.toLowerCase().trim();
    var kategori = document.getElementById("filterKategoriTrx").value;

    var container = document.getElementById("daftarProdukTrx");
    var hasilFilter = [];

    // Looping: filter produk
    for (var i = 0; i < semuaProduk.length; i++) {
        var p = semuaProduk[i];

        var cocokKategori = true;
        if (kategori !== "") {
            cocokKategori = (p.kategori === kategori);
        }

        var cocokKata = true;
        if (kataKunci !== "") {
            var namaLower = p.nama.toLowerCase();
            var subLower = p.subKategori.toLowerCase();
            cocokKata = (namaLower.indexOf(kataKunci) !== -1) ||
                        (subLower.indexOf(kataKunci) !== -1);
        }

        if (cocokKategori && cocokKata) {
            hasilFilter.push(p);
        }
    }

    // Jika tidak ada produk
    if (hasilFilter.length === 0) {
        container.innerHTML =
            '<div class="empty-state" style="grid-column: 1 / -1;">' +
              '<span class="icon">📦</span>' +
              '<div class="title">Tidak ada produk</div>' +
              '<div class="desc">Ubah pencarian atau filter kategori.</div>' +
            '</div>';
        return;
    }

    // Bangun kartu produk dengan Looping
    var html = "";
    for (var j = 0; j < hasilFilter.length; j++) {
        var p = hasilFilter[j];
        var status = getStatusStok(p.stok); // Selection
        var disabled = (p.stok <= 0) ? "disabled" : "";

        html += '<div class="trx-product-card ' + disabled + '" ' +
                'onclick="tambahKeKeranjang(\'' + p.id + '\')">';

        // Badge status di pojok kanan atas
        if (p.stok <= 0) {
            html += '<span class="badge habis" style="position:absolute;top:8px;right:8px;">Habis</span>';
        } else if (p.stok <= 5) {
            html += '<span class="badge menipis" style="position:absolute;top:8px;right:8px;">Menipis</span>';
        }

        html += '<div class="pcat">' + p.subKategori + '</div>';
        html += '<div class="pname">' + p.nama + '</div>';
        html += '<div class="pprice">' + formatRupiah(p.hargaJual) + '</div>';
        html += '<div class="pstock">Stok: ' + p.stok + ' ' + p.satuan + ' · ' + p.merek + '</div>';
        html += '</div>';
    }

    container.innerHTML = html;
}

/* =====================================================
   KERANJANG BELANJA
   ===================================================== */

/* Tambah produk ke keranjang (default qty = 1) */
function tambahKeKeranjang(idProduk) {
    var semuaProduk = getProdukList();
    var produkDipilih = null;

    // Looping: cari produk yang dipilih
    for (var i = 0; i < semuaProduk.length; i++) {
        if (semuaProduk[i].id === idProduk) {
            produkDipilih = semuaProduk[i];
            break;
        }
    }

    if (produkDipilih === null) {
        return;
    }

    // Selection: cek stok tersedia
    if (produkDipilih.stok <= 0) {
        tampilkanAlertTrx("Produk \"" + produkDipilih.nama + "\" stok habis.", "danger");
        return;
    }

    // Ambil keranjang dari LocalStorage
    var keranjang = getKeranjang();

    // Cek apakah produk sudah ada di keranjang
    var sudahAda = false;
    for (var j = 0; j < keranjang.length; j++) {
        if (keranjang[j].id === idProduk) {
            // Selection: pastikan qty tidak melebihi stok
            if (keranjang[j].qty + 1 > produkDipilih.stok) {
                tampilkanAlertTrx("Jumlah melebihi stok tersedia (" + produkDipilih.stok + " " + produkDipilih.satuan + ").", "warning");
                return;
            }
            keranjang[j].qty += 1;
            keranjang[j].subtotal = keranjang[j].qty * keranjang[j].harga;
            sudahAda = true;
            break;
        }
    }

    // Jika belum ada, buat Object item baru
    if (!sudahAda) {
        var itemBaru = {
            id: produkDipilih.id,
            nama: produkDipilih.nama,
            satuan: produkDipilih.satuan,
            harga: produkDipilih.hargaJual,
            stokTersedia: produkDipilih.stok,
            qty: 1,
            subtotal: produkDipilih.hargaJual
        };
        keranjang.push(itemBaru);
    }

    // Simpan keranjang ke LocalStorage
    saveKeranjang(keranjang);

    // Tampilkan ulang keranjang & update badge
    tampilkanKeranjang();
    updateBadgeKeranjang();
}

/* Tampilkan isi keranjang di tabel */
function tampilkanKeranjang() {
    var keranjang = getKeranjang();
    var tbody = document.getElementById("keranjangBody");
    var areaTotal = document.getElementById("areaTotal");
    var areaBayar = document.getElementById("areaBayar");
    var btnProses = document.getElementById("btnProsesTransaksi");

    // Jika keranjang kosong
    if (keranjang.length === 0) {
        tbody.innerHTML =
            '<tr><td colspan="5">' +
            '<div class="cart-empty">' +
              '<span class="icon">🛒</span>' +
              '<div>Keranjang masih kosong.</div>' +
              '<div class="small">Klik produk di sebelah kiri untuk menambahkan.</div>' +
            '</div>' +
            '</td></tr>';
        areaTotal.style.display = "none";
        areaBayar.style.display = "none";
        if (btnProses) btnProses.disabled = true;
        return;
    }

    // Bangun baris keranjang dengan Looping
    var html = "";
    var totalBelanja = 0;
    for (var i = 0; i < keranjang.length; i++) {
        var item = keranjang[i];
        totalBelanja += item.subtotal;
        html += "<tr>";
        html += "<td class='cart-name'>" + item.nama + "</td>";
        html += "<td class='harga'>" + formatRupiah(item.harga) + "</td>";
        // Input qty dengan event onchange
        html += "<td><input type='number' class='qty-input' value='" + item.qty + "' " +
                "min='1' max='" + item.stokTersedia + "' " +
                "onchange=\"ubahQty('" + item.id + "', this.value)\"></td>";
        html += "<td class='harga text-success fw-700'>" + formatRupiah(item.subtotal) + "</td>";
        html += "<td class='text-center'>" +
                "<button class='btn btn-danger btn-sm btn-icon' onclick=\"hapusDariKeranjang('" + item.id + "')\">✕</button>" +
                "</td>";
        html += "</tr>";
    }
    tbody.innerHTML = html;

    // Tampilkan area total & bayar
    areaTotal.style.display = "block";
    areaBayar.style.display = "block";
    if (btnProses) btnProses.disabled = false;

    // Update total pada ringkasan pembayaran
    document.getElementById("txtTotal").textContent = formatRupiah(totalBelanja);

    // Reset input pembayaran & kembalian
    document.getElementById("inputBayar").value = "";
    document.getElementById("txtKembalian").textContent = formatRupiah(0);
    document.getElementById("inputBayar").classList.remove("error");
    document.getElementById("errBayar").classList.remove("show");
}

/* Ubah qty item di keranjang */
function ubahQty(idProduk, qtyBaru) {
    var keranjang = getKeranjang();
    qtyBaru = parseInt(qtyBaru, 10);

    // Selection: validasi qty baru
    if (isNaN(qtyBaru) || qtyBaru < 1) {
        tampilkanAlertTrx("Jumlah minimal 1.", "warning");
        tampilkanKeranjang();
        return;
    }

    // Looping: cari item di keranjang
    for (var i = 0; i < keranjang.length; i++) {
        if (keranjang[i].id === idProduk) {
            // Selection: cek stok
            if (qtyBaru > keranjang[i].stokTersedia) {
                tampilkanAlertTrx("Jumlah melebihi stok tersedia (" + keranjang[i].stokTersedia + " " + keranjang[i].satuan + ").", "warning");
                // Kembalikan ke qty maksimum
                keranjang[i].qty = keranjang[i].stokTersedia;
            } else {
                keranjang[i].qty = qtyBaru;
            }
            keranjang[i].subtotal = keranjang[i].qty * keranjang[i].harga;
            break;
        }
    }

    saveKeranjang(keranjang);
    tampilkanKeranjang();
    updateBadgeKeranjang();
}

/* Hapus item dari keranjang */
function hapusDariKeranjang(idProduk) {
    var keranjang = getKeranjang();
    var daftarBaru = [];

    // Looping: salin semua item kecuali yang dihapus
    for (var i = 0; i < keranjang.length; i++) {
        if (keranjang[i].id !== idProduk) {
            daftarBaru.push(keranjang[i]);
        }
    }

    saveKeranjang(daftarBaru);
    tampilkanKeranjang();
    updateBadgeKeranjang();
}

/* Kosongkan seluruh keranjang */
function kosongkanKeranjang() {
    if (getKeranjang().length === 0) {
        return;
    }
    if (confirm("Yakin ingin mengosongkan keranjang?")) {
        saveKeranjang([]);
        tampilkanKeranjang();
        updateBadgeKeranjang();
    }
}

/* =====================================================
   PEMBAYARAN
   ===================================================== */

/* Hitung kembalian saat user mengetik nominal pembayaran */
function hitungKembalian() {
    var keranjang = getKeranjang();
    var total = 0;
    // Looping: hitung total belanja
    for (var i = 0; i < keranjang.length; i++) {
        total += keranjang[i].subtotal;
    }

    var bayar = parseInt(document.getElementById("inputBayar").value, 10);
    var elKembalian = document.getElementById("txtKembalian");
    var elErrBayar = document.getElementById("errBayar");
    var inputBayar = document.getElementById("inputBayar");

    // Jika input kosong
    if (isNaN(bayar) || bayar === 0) {
        elKembalian.textContent = formatRupiah(0);
        inputBayar.classList.remove("error");
        elErrBayar.classList.remove("show");
        return;
    }

    // Selection: validasi pembayaran
    if (bayar < total) {
        elKembalian.textContent = formatRupiah(0);
        elKembalian.style.color = "var(--red-500)";
        inputBayar.classList.add("error");
        elErrBayar.textContent = "Uang pembayaran kurang Rp " + (total - bayar).toLocaleString("id-ID") + " dari total belanja.";
        elErrBayar.classList.add("show");
    } else {
        var kembalian = bayar - total;
        elKembalian.textContent = formatRupiah(kembalian);
        elKembalian.style.color = "var(--green-500)";
        inputBayar.classList.remove("error");
        elErrBayar.classList.remove("show");
    }
}

/* =====================================================
   PROSES TRANSAKSI
   ===================================================== */
function prosesTransaksi() {
    var keranjang = getKeranjang();

    // Selection: cek keranjang tidak kosong
    if (keranjang.length === 0) {
        tampilkanAlertTrx("Keranjang masih kosong.", "warning");
        return;
    }

    // Hitung total belanja
    var total = 0;
    for (var i = 0; i < keranjang.length; i++) {
        total += keranjang[i].subtotal;
    }

    // Validasi pembayaran
    var bayar = parseInt(document.getElementById("inputBayar").value, 10);
    if (isNaN(bayar) || bayar < total) {
        tampilkanAlertTrx("Uang pembayaran kurang. Total belanja " + formatRupiah(total) + ".", "danger");
        return;
    }

    // Validasi stok sekali lagi sebelum transaksi diproses
    var semuaProduk = getProdukList();
    for (var j = 0; j < keranjang.length; j++) {
        var item = keranjang[j];
        // Looping: cari produk di daftar produk
        var produk = null;
        for (var k = 0; k < semuaProduk.length; k++) {
            if (semuaProduk[k].id === item.id) {
                produk = semuaProduk[k];
                break;
            }
        }
        if (produk === null) {
            tampilkanAlertTrx("Produk " + item.nama + " tidak ditemukan.", "danger");
            return;
        }
        // Selection: stok harus mencukupi
        if (produk.stok < item.qty) {
            tampilkanAlertTrx("Stok " + produk.nama + " tidak mencukupi (tersisa " + produk.stok + ").", "danger");
            return;
        }
    }

    // ===== Semua validasi lolos, proses transaksi =====

    // 1. Buat Object transaksi baru
    var kembalian = bayar - total;
    var transaksiBaru = {
        id: generateIdTransaksi(),
        tanggal: new Date().toISOString(),
        items: keranjang,
        total: total,
        bayar: bayar,
        kembalian: kembalian
    };

    // 2. Simpan transaksi ke LocalStorage
    var semuaTransaksi = getTransaksiList();
    semuaTransaksi.push(transaksiBaru);
    saveTransaksiList(semuaTransaksi);

    // 3. Kurangi stok produk (Looping)
    for (var m = 0; m < keranjang.length; m++) {
        for (var n = 0; n < semuaProduk.length; n++) {
            if (semuaProduk[n].id === keranjang[m].id) {
                semuaProduk[n].stok -= keranjang[m].qty;
                break;
            }
        }
    }
    saveProdukList(semuaProduk);

    // 4. Kosongkan keranjang
    saveKeranjang([]);

    // 5. Tampilkan struk / ringkasan transaksi
    tampilkanStruk(transaksiBaru);

    // 6. Muat ulang daftar produk & keranjang
    tampilkanProdukTransaksi();
    tampilkanKeranjang();
    updateBadgeKeranjang();
}

/* Tampilkan struk hasil transaksi dalam modal */
function tampilkanStruk(transaksi) {
    var modal = document.getElementById("modalStruk");
    var isi = document.getElementById("isiStruk");

    // Bangun daftar item struk dengan Looping
    var htmlItems = "";
    for (var i = 0; i < transaksi.items.length; i++) {
        var it = transaksi.items[i];
        htmlItems += "<tr>";
        htmlItems += "<td>" + it.nama + "</td>";
        htmlItems += "<td class='text-center'>" + it.qty + "</td>";
        htmlItems += "<td class='harga'>" + formatRupiah(it.harga) + "</td>";
        htmlItems += "<td class='harga text-right'>" + formatRupiah(it.subtotal) + "</td>";
        htmlItems += "</tr>";
    }

    isi.innerHTML =
        '<div class="panel-body">' +
          '<div style="text-align:center;margin-bottom:14px;">' +
            '<h2 style="font-size:20px;color:var(--navy-800);">🧾 TECHSTOCK</h2>' +
            '<div class="text-muted small">Toko Perlengkapan Komputer</div>' +
            '<div class="text-muted small" style="margin-top:4px;">' + formatTanggal(transaksi.tanggal) + '</div>' +
            '<div class="text-muted small">No: ' + transaksi.id + '</div>' +
          '</div>' +
          '<table class="cart-table">' +
            '<thead><tr>' +
              '<th>Produk</th><th class="text-center">Qty</th>' +
              '<th>Harga</th><th class="text-right">Subtotal</th>' +
            '</tr></thead>' +
            '<tbody>' + htmlItems + '</tbody>' +
          '</table>' +
          '<div class="payment-summary">' +
            '<div class="ps-row"><span class="ps-label">Total Belanja</span><span class="ps-value">' + formatRupiah(transaksi.total) + '</span></div>' +
            '<div class="ps-row"><span class="ps-label">Uang Bayar</span><span class="ps-value">' + formatRupiah(transaksi.bayar) + '</span></div>' +
            '<div class="ps-row total kembalian"><span class="ps-label">Kembalian</span><span class="ps-value">' + formatRupiah(transaksi.kembalian) + '</span></div>' +
          '</div>' +
          '<div class="alert alert-success" style="margin-top:14px;">' +
            '<span style="font-weight:700;">✓</span>' +
            '<span>Transaksi berhasil. Stok produk telah diperbarui.</span>' +
          '</div>' +
        '</div>';

    modal.classList.add("show");
}

/* Tutup modal struk */
function tutupStruk() {
    document.getElementById("modalStruk").classList.remove("show");
}

/* =====================================================
   ALERT NOTIFIKASI HALAMAN TRANSAKSI
   ===================================================== */
function tampilkanAlertTrx(pesan, tipe) {
    var area = document.getElementById("areaAlertTrx");
    if (!area) return;

    var icon = (tipe === "success") ? "✓" :
               (tipe === "danger")  ? "✗" :
               (tipe === "warning") ? "!" : "i";

    area.innerHTML =
        '<div class="alert alert-' + tipe + '">' +
        '<span style="font-weight:700;">' + icon + '</span>' +
        '<span>' + pesan + '</span>' +
        '</div>';

    setTimeout(function() {
        area.innerHTML = "";
    }, 3000);
}

/* =====================================================
   EVENT LISTENER
   ===================================================== */
document.addEventListener("DOMContentLoaded", function() {

    // Isi dropdown filter kategori transaksi
    var filterTrx = document.getElementById("filterKategoriTrx");
    if (filterTrx) {
        filterTrx.innerHTML = '<option value="">Semua Kategori</option>';
        var kategoriList = ["Perangkat Komputer", "Komponen Komputer", "Aksesori Komputer"];
        for (var i = 0; i < kategoriList.length; i++) {
            var opt = document.createElement("option");
            opt.value = kategoriList[i];
            opt.textContent = kategoriList[i];
            filterTrx.appendChild(opt);
        }
    }

    // Event: input pencarian produk
    var cari = document.getElementById("cariProdukTrx");
    if (cari) {
        cari.addEventListener("input", tampilkanProdukTransaksi);
    }

    // Event: ganti filter kategori
    if (filterTrx) {
        filterTrx.addEventListener("change", tampilkanProdukTransaksi);
    }

    // Event: input pembayaran (hitung kembalian real-time)
    var inputBayar = document.getElementById("inputBayar");
    if (inputBayar) {
        inputBayar.addEventListener("input", hitungKembalian);
    }

    // Event: klik tombol proses transaksi
    var btnProses = document.getElementById("btnProsesTransaksi");
    if (btnProses) {
        btnProses.addEventListener("click", prosesTransaksi);
    }

    // Event: klik tombol kosongkan keranjang
    var btnKosong = document.getElementById("btnKosongKan");
    if (btnKosong) {
        btnKosong.addEventListener("click", kosongkanKeranjang);
    }

    // Event: tombol tutup struk
    var btnTutupStruk = document.getElementById("btnTutupStruk");
    if (btnTutupStruk) {
        btnTutupStruk.addEventListener("click", tutupStruk);
    }
    var modalStruk = document.getElementById("modalStruk");
    if (modalStruk) {
        modalStruk.addEventListener("click", function(e) {
            if (e.target === modalStruk) {
                tutupStruk();
            }
        });
    }

    // Tampilkan produk & keranjang pertama kali
    tampilkanProdukTransaksi();
    tampilkanKeranjang();
});
