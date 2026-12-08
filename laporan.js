/* =====================================================
   TECHSTOCK - LAPORAN.JS
   Berisi logika halaman "laporan.html":
   - Ringkasan: total transaksi, total pendapatan, jumlah produk terjual
   - Tabel riwayat transaksi
   - Detail item per transaksi (bisa di-expand)
   - Tombol reset seluruh data transaksi
   ===================================================== */

/* Pastikan data tersedia */
initTechStock();

/* =====================================================
   TAMPILKAN RINGKASAN LAPORAN
   ===================================================== */
function tampilkanRingkasanLaporan() {
    var semuaTransaksi = getTransaksiList();

    var totalTransaksi = semuaTransaksi.length;
    var totalPendapatan = 0;
    var totalItemTerjual = 0;

    // Looping: hitung total pendapatan & jumlah item terjual
    for (var i = 0; i < semuaTransaksi.length; i++) {
        totalPendapatan += semuaTransaksi[i].total;
        // Looping dalam: jumlahkan qty setiap item di transaksi
        for (var j = 0; j < semuaTransaksi[i].items.length; j++) {
            totalItemTerjual += semuaTransaksi[i].items[j].qty;
        }
    }

    // Manipulasi DOM: tampilkan ringkasan
    document.getElementById("statTotalTransaksi").textContent = totalTransaksi;
    document.getElementById("statTotalPendapatan").textContent = formatRupiah(totalPendapatan);
    document.getElementById("statTotalItemTerjual").textContent = totalItemTerjual + " unit";
}

/* =====================================================
   TAMPILKAN TABEL RIWAYAT TRANSAKSI
   ===================================================== */
function tampilkanRiwayatTransaksi() {
    var semuaTransaksi = getTransaksiList();
    var tbody = document.getElementById("tabelRiwayatBody");

    // Jika belum ada transaksi
    if (semuaTransaksi.length === 0) {
        tbody.innerHTML =
            '<tr><td colspan="6">' +
            '<div class="empty-state">' +
              '<span class="icon">📄</span>' +
              '<div class="title">Belum ada transaksi</div>' +
              '<div class="desc">Lakukan transaksi penjualan pada halaman Transaksi untuk melihat riwayat di sini.</div>' +
            '</div>' +
            '</td></tr>';
        return;
    }

    // Urutkan transaksi dari terbaru ke terlama
    // (Looping + Selection sederhana untuk sorting)
    var daftar = [];
    for (var i = 0; i < semuaTransaksi.length; i++) {
        daftar.push(semuaTransaksi[i]);
    }
    // Bubble sort sederhana berdasarkan tanggal (descending)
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

    // Bangun baris tabel dengan Looping
    var html = "";
    for (var k = 0; k < daftar.length; k++) {
        var trx = daftar[k];
        var jumlahItem = trx.items.length;

        html += "<tr>";
        html += "<td class='produk-id'>" + trx.id + "</td>";
        html += "<td>" + formatTanggal(trx.tanggal) + "</td>";
        html += "<td class='text-center'>" + jumlahItem + " produk</td>";
        html += "<td class='harga text-success fw-700'>" + formatRupiah(trx.total) + "</td>";
        html += "<td class='harga'>" + formatRupiah(trx.bayar) + "</td>";
        html += "<td class='harga text-success'>" + formatRupiah(trx.kembalian) + "</td>";
        html += "<td class='text-center'>";
        html += "<span class='trx-detail-toggle' onclick=\"toggleDetail('" + trx.id + "')\">Lihat Detail ▾</span>";
        html += "</td>";
        html += "</tr>";

        // Baris detail (tersembunyi, muncul saat diklik)
        html += "<tr id='detail_" + trx.id + "' class='detail-row d-none'>";
        html += "<td colspan='7'>";
        html += "<table class='data-table' style='margin:6px 0;border-radius:6px;overflow:hidden;'>";
        html += "<thead><tr>" +
                "<th>Nama Produk</th>" +
                "<th class='text-center'>Qty</th>" +
                "<th class='text-right'>Harga</th>" +
                "<th class='text-right'>Subtotal</th>" +
                "</tr></thead><tbody>";
        // Looping: setiap item di transaksi
        for (var m = 0; m < trx.items.length; m++) {
            var item = trx.items[m];
            html += "<tr>";
            html += "<td>" + item.nama + "</td>";
            html += "<td class='text-center'>" + item.qty + "</td>";
            html += "<td class='harga text-right'>" + formatRupiah(item.harga) + "</td>";
            html += "<td class='harga text-right'>" + formatRupiah(item.subtotal) + "</td>";
            html += "</tr>";
        }
        html += "</tbody></table>";
        html += "</td>";
        html += "</tr>";
    }

    tbody.innerHTML = html;
}

/* Toggle tampil/sembunyi baris detail transaksi */
function toggleDetail(idTrx) {
    var baris = document.getElementById("detail_" + idTrx);
    if (!baris) return;
    if (baris.classList.contains("d-none")) {
        baris.classList.remove("d-none");
    } else {
        baris.classList.add("d-none");
    }
}

/* =====================================================
   PRODUK TERLARIS (5 produk dengan qty terjual terbanyak)
   ===================================================== */
function tampilkanProdukTerlaris() {
    var semuaTransaksi = getTransaksiList();
    var container = document.getElementById("produkTerlaris");

    // Jika belum ada transaksi, tampilkan empty state
    if (semuaTransaksi.length === 0) {
        container.innerHTML =
            '<div class="empty-state">' +
              '<span class="icon">🏆</span>' +
              '<div class="title">Belum ada data</div>' +
              '<div class="desc">Produk terlaris akan muncul setelah ada transaksi penjualan.</div>' +
            '</div>';
        return;
    }

    // Kumpulkan total qty per produk
    var ringkasan = []; // array of object {nama, qty, total}
    for (var i = 0; i < semuaTransaksi.length; i++) {
        for (var j = 0; j < semuaTransaksi[i].items.length; j++) {
            var item = semuaTransaksi[i].items[j];
            // Cari apakah produk sudah ada di ringkasan
            var sudahAda = false;
            for (var k = 0; k < ringkasan.length; k++) {
                if (ringkasan[k].nama === item.nama) {
                    ringkasan[k].qty += item.qty;
                    ringkasan[k].total += item.subtotal;
                    sudahAda = true;
                    break;
                }
            }
            if (!sudahAda) {
                ringkasan.push({
                    nama: item.nama,
                    qty: item.qty,
                    total: item.subtotal
                });
            }
        }
    }

    // Urutkan berdasarkan qty descending (bubble sort sederhana)
    for (var a = 0; a < ringkasan.length - 1; a++) {
        for (var b = 0; b < ringkasan.length - 1 - a; b++) {
            if (ringkasan[b].qty < ringkasan[b + 1].qty) {
                var tmp = ringkasan[b];
                ringkasan[b] = ringkasan[b + 1];
                ringkasan[b + 1] = tmp;
            }
        }
    }

    // Ambil 5 teratas
    var jumlahTampil = Math.min(5, ringkasan.length);
    var html = "<table class='data-table'><thead><tr>" +
               "<th>#</th><th>Nama Produk</th>" +
               "<th class='text-center'>Qty Terjual</th>" +
               "<th class='text-right'>Pendapatan</th>" +
               "</tr></thead><tbody>";
    for (var n = 0; n < jumlahTampil; n++) {
        var r = ringkasan[n];
        html += "<tr>";
        html += "<td class='text-center fw-700'>" + (n + 1) + "</td>";
        html += "<td class='produk-nama'>" + r.nama + "</td>";
        html += "<td class='text-center'>" + r.qty + "</td>";
        html += "<td class='harga text-right text-success'>" + formatRupiah(r.total) + "</td>";
        html += "</tr>";
    }
    html += "</tbody></table>";

    container.innerHTML = html;
}

/* =====================================================
   RESET DATA TRANSAKSI
   ===================================================== */
function konfirmasiResetTransaksi() {
    var semuaTransaksi = getTransaksiList();
    if (semuaTransaksi.length === 0) {
        alert("Belum ada data transaksi untuk dihapus.");
        return;
    }
    if (confirm("Yakin ingin menghapus SEMUA data transaksi? Data stok produk TIDAK akan dikembalikan.")) {
        saveTransaksiList([]);
        tampilkanRingkasanLaporan();
        tampilkanRiwayatTransaksi();
        tampilkanProdukTerlaris();
        alert("Semua data transaksi telah dihapus.");
    }
}

/* =====================================================
   EVENT LISTENER
   ===================================================== */
document.addEventListener("DOMContentLoaded", function() {

    // Event: tombol reset transaksi
    var btnReset = document.getElementById("btnResetTransaksi");
    if (btnReset) {
        btnReset.addEventListener("click", konfirmasiResetTransaksi);
    }

    // Tampilkan data pertama kali
    tampilkanRingkasanLaporan();
    tampilkanRiwayatTransaksi();
    tampilkanProdukTerlaris();
});
