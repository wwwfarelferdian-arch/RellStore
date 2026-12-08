/* =====================================================
   TECHSTOCK - PRODUK.JS
   Berisi logika halaman "produk.html":
   - Menampilkan daftar produk (Looping + DOM)
   - Tambah produk (Function + Object + Validasi Form)
   - Edit produk
   - Hapus produk
   - Pencarian produk (EventListener)
   - Filter kategori (EventListener)
   ===================================================== */

/* Pastikan data awal tersedia saat halaman dibuka */
initTechStock();

/* Variabel global untuk menyimpan produk yang sedang diedit */
var modeEdit = false;
var idProdukEdit = "";

/* Daftar kategori yang tersedia (untuk dropdown filter & form) */
var KATEGORI_LIST = [
    "Perangkat Komputer",
    "Komponen Komputer",
    "Aksesori Komputer"
];

/* Daftar sub-kategori (untuk dropdown form) */
var SUB_KATEGORI_LIST = [
    // Perangkat Komputer
    "Keyboard Mechanical",
    "Keyboard Membrane",
    "Mouse Wireless",
    "Mouse Gaming",
    "Monitor LED",
    "Webcam",
    "Headset Gaming",
    "Speaker Komputer",
    // Komponen Komputer
    "RAM DDR4",
    "RAM DDR5",
    "SSD SATA",
    "SSD NVMe",
    "Hard Disk",
    "Motherboard",
    "Processor",
    "Power Supply",
    "VGA Card",
    // Aksesori Komputer
    "Mouse Pad",
    "USB Hub",
    "Kabel HDMI",
    "Kabel LAN",
    "Flashdisk",
    "Card Reader",
    "Cooling Pad",
    "Adaptor Laptop"
];

/* =====================================================
   FUNGSI UTAMA: TAMPILKAN DAFTAR PRODUK
   Menerima array produk (hasil filter/pencarian)
   ===================================================== */
function tampilkanProduk(daftarProduk) {
    var tabelBody = document.getElementById("tabelProdukBody");

    // Jika tidak ada produk, tampilkan empty state
    if (daftarProduk.length === 0) {
        tabelBody.innerHTML =
            '<tr><td colspan="9">' +
            '<div class="empty-state">' +
              '<span class="icon">📦</span>' +
              '<div class="title">Tidak ada produk ditemukan</div>' +
              '<div class="desc">Coba ubah kata kunci pencarian atau filter kategori.</div>' +
            '</div>' +
            '</td></tr>';
        return;
    }

    // Bangun baris tabel dengan Looping
    var html = "";
    for (var i = 0; i < daftarProduk.length; i++) {
        var p = daftarProduk[i]; // Object produk
        var status = getStatusStok(p.stok); // Selection
        var statusClass = status.toLowerCase(); // "tersedia" / "menipis" / "habis"

        html += "<tr>";
        html += "<td class='produk-id'>" + p.id + "</td>";
        html += "<td class='produk-nama'>" + p.nama + "</td>";
        html += "<td><span class='badge kategori'>" + p.subKategori + "</span></td>";
        html += "<td>" + p.merek + "</td>";
        html += "<td class='harga'>" + formatRupiah(p.hargaBeli) + "</td>";
        html += "<td class='harga text-success fw-700'>" + formatRupiah(p.hargaJual) + "</td>";
        html += "<td class='text-center'>" + p.stok + " " + p.satuan + "</td>";
        html += "<td class='text-center'><span class='badge " + statusClass + "'>" + status + "</span></td>";
        // Kolom aksi: Edit & Hapus
        html += "<td class='text-center'>" +
                "<button class='btn btn-warning btn-sm btn-icon' onclick=\"bukaModalEdit('" + p.id + "')\" title='Edit produk'>✎ Edit</button> " +
                "<button class='btn btn-danger btn-sm btn-icon' onclick=\"konfirmasiHapus('" + p.id + "')\" title='Hapus produk'>🗑 Hapus</button>" +
                "</td>";
        html += "</tr>";
    }

    // Manipulasi DOM: masukkan ke tbody
    tabelBody.innerHTML = html;

    // Update jumlah produk di info bar
    var info = document.getElementById("infoJumlahProduk");
    if (info) {
        info.textContent = "Menampilkan " + daftarProduk.length + " produk";
    }
}

/* =====================================================
   PENCARIAN & FILTER
   ===================================================== */

/* Ambil produk dari storage, lalu filter sesuai input search & kategori */
function muatDanFilterProduk() {
    var semuaProduk = getProdukList();
    var kataKunci = document.getElementById("inputCari").value.toLowerCase().trim();
    var kategori = document.getElementById("filterKategori").value;

    var hasilFilter = [];

    // Looping: periksa setiap produk
    for (var i = 0; i < semuaProduk.length; i++) {
        var p = semuaProduk[i];

        // Selection: filter kategori (jika dipilih)
        var cocokKategori = true;
        if (kategori !== "") {
            cocokKategori = (p.kategori === kategori);
        }

        // Selection: filter nama atau sub-kategori mengandung kata kunci
        var cocokKata = true;
        if (kataKunci !== "") {
            var namaLower = p.nama.toLowerCase();
            var subLower = p.subKategori.toLowerCase();
            cocokKata = (namaLower.indexOf(kataKunci) !== -1) ||
                        (subLower.indexOf(kataKunci) !== -1);
        }

        // Jika memenuhi kedua filter, masukkan ke hasil
        if (cocokKategori && cocokKata) {
            hasilFilter.push(p);
        }
    }

    tampilkanProduk(hasilFilter);
}

/* =====================================================
   MODAL TAMBAH / EDIT PRODUK
   ===================================================== */

/* Buka modal untuk TAMBAH produk */
function bukaModalTambah() {
    modeEdit = false;
    idProdukEdit = "";

    // Reset judul modal
    document.getElementById("modalTitle").textContent = "Tambah Produk Baru";

    // Reset form
    document.getElementById("formProduk").reset();
    document.getElementById("inputId").value = "";

    // Isi dropdown sub-kategori
    isiDropdownSubKategori();

    // Bersihkan pesan error sebelumnya
    bersihkanError();

    // Tampilkan modal
    document.getElementById("modalProduk").classList.add("show");
}

/* Buka modal untuk EDIT produk berdasarkan ID */
function bukaModalEdit(idProduk) {
    var semuaProduk = getProdukList();
    var produkDiedit = null;

    // Looping: cari produk berdasarkan ID
    for (var i = 0; i < semuaProduk.length; i++) {
        if (semuaProduk[i].id === idProduk) {
            produkDiedit = semuaProduk[i];
            break;
        }
    }

    // Jika produk tidak ditemukan, batalkan
    if (produkDiedit === null) {
        alert("Produk tidak ditemukan.");
        return;
    }

    modeEdit = true;
    idProdukEdit = idProduk;

    // Ubah judul modal
    document.getElementById("modalTitle").textContent = "Edit Produk - " + produkDiedit.id;

    // Isi dropdown sub-kategori dulu sebelum set value
    isiDropdownSubKategori();

    // Isi form dengan data produk yang akan diedit
    document.getElementById("inputId").value = produkDiedit.id;
    document.getElementById("inputNama").value = produkDiedit.nama;
    document.getElementById("inputKategori").value = produkDiedit.kategori;
    document.getElementById("inputSubKategori").value = produkDiedit.subKategori;
    document.getElementById("inputMerek").value = produkDiedit.merek;
    document.getElementById("inputHargaBeli").value = produkDiedit.hargaBeli;
    document.getElementById("inputHargaJual").value = produkDiedit.hargaJual;
    document.getElementById("inputStok").value = produkDiedit.stok;
    document.getElementById("inputSatuan").value = produkDiedit.satuan;

    // Bersihkan error
    bersihkanError();

    // Tampilkan modal
    document.getElementById("modalProduk").classList.add("show");
}

/* Tutup modal produk */
function tutupModalProduk() {
    document.getElementById("modalProduk").classList.remove("show");
}

/* Isi dropdown sub-kategori pada form */
function isiDropdownSubKategori() {
    var select = document.getElementById("inputSubKategori");
    select.innerHTML = '<option value="">-- Pilih Sub-Kategori --</option>';
    // Looping: tambahkan setiap sub-kategori sebagai option
    for (var i = 0; i < SUB_KATEGORI_LIST.length; i++) {
        var opt = document.createElement("option");
        opt.value = SUB_KATEGORI_LIST[i];
        opt.textContent = SUB_KATEGORI_LIST[i];
        select.appendChild(opt);
    }
}

/* =====================================================
   VALIDASI FORM
   ===================================================== */
function bersihkanError() {
    // Hapus class error dari semua field
    var fields = document.querySelectorAll("#formProduk .form-control");
    for (var i = 0; i < fields.length; i++) {
        fields[i].classList.remove("error");
    }
    // Sembunyikan semua pesan error
    var errors = document.querySelectorAll("#formProduk .form-error");
    for (var j = 0; j < errors.length; j++) {
        errors[j].classList.remove("show");
    }
}

/* Tampilkan pesan error pada field tertentu */
function tampilkanError(idField, idError, pesan) {
    document.getElementById(idField).classList.add("error");
    var el = document.getElementById(idError);
    el.textContent = pesan;
    el.classList.add("show");
}

/* Validasi semua input sebelum disimpan.
   Mengembalikan true jika valid, false jika ada error. */
function validasiFormProduk(data) {
    bersihkanError();
    var valid = true;

    // Validasi nama produk
    if (data.nama.trim() === "") {
        tampilkanError("inputNama", "errNama", "Nama produk wajib diisi.");
        valid = false;
    }

    // Validasi kategori
    if (data.kategori === "") {
        tampilkanError("inputKategori", "errKategori", "Kategori wajib dipilih.");
        valid = false;
    }

    // Validasi sub-kategori
    if (data.subKategori === "") {
        tampilkanError("inputSubKategori", "errSubKategori", "Sub-kategori wajib dipilih.");
        valid = false;
    }

    // Validasi merek
    if (data.merek.trim() === "") {
        tampilkanError("inputMerek", "errMerek", "Merek wajib diisi.");
        valid = false;
    }

    // Validasi harga beli (harus > 0)
    if (isNaN(data.hargaBeli) || data.hargaBeli <= 0) {
        tampilkanError("inputHargaBeli", "errHargaBeli", "Harga beli harus berupa angka lebih dari 0.");
        valid = false;
    }

    // Validasi harga jual (harus > 0 dan >= harga beli)
    if (isNaN(data.hargaJual) || data.hargaJual <= 0) {
        tampilkanError("inputHargaJual", "errHargaJual", "Harga jual harus berupa angka lebih dari 0.");
        valid = false;
    } else if (data.hargaJual < data.hargaBeli) {
        tampilkanError("inputHargaJual", "errHargaJual", "Harga jual tidak boleh lebih kecil dari harga beli.");
        valid = false;
    }

    // Validasi stok (harus >= 0)
    if (isNaN(data.stok) || data.stok < 0) {
        tampilkanError("inputStok", "errStok", "Stok harus berupa angka 0 atau lebih.");
        valid = false;
    }

    // Validasi satuan
    if (data.satuan.trim() === "") {
        tampilkanError("inputSatuan", "errSatuan", "Satuan wajib diisi.");
        valid = false;
    }

    return valid;
}

/* =====================================================
   SIMPAN PRODUK (TAMBAH / EDIT)
   Dipanggil saat form disubmit
   ===================================================== */
function simpanProduk(event) {
    // Mencegah halaman refresh saat form disubmit
    event.preventDefault();

    // Kumpulkan data dari form menjadi Object
    var dataProduk = {
        id: document.getElementById("inputId").value,
        nama: document.getElementById("inputNama").value,
        kategori: document.getElementById("inputKategori").value,
        subKategori: document.getElementById("inputSubKategori").value,
        merek: document.getElementById("inputMerek").value,
        hargaBeli: parseInt(document.getElementById("inputHargaBeli").value, 10),
        hargaJual: parseInt(document.getElementById("inputHargaJual").value, 10),
        stok: parseInt(document.getElementById("inputStok").value, 10),
        satuan: document.getElementById("inputSatuan").value
    };

    // Validasi sebelum disimpan
    if (!validasiFormProduk(dataProduk)) {
        // Jika ada error, hentikan proses simpan
        return;
    }

    // Ambil daftar produk dari LocalStorage
    var semuaProduk = getProdukList();

    if (modeEdit) {
        // MODE EDIT: cari produk lama, ganti datanya
        for (var i = 0; i < semuaProduk.length; i++) {
            if (semuaProduk[i].id === idProdukEdit) {
                semuaProduk[i] = dataProduk; // ganti object
                break;
            }
        }
        tampilkanAlert("Produk berhasil diperbarui.", "success");
    } else {
        // MODE TAMBAH: generate ID baru lalu tambahkan ke daftar
        dataProduk.id = generateIdProduk(semuaProduk);
        semuaProduk.push(dataProduk);
        tampilkanAlert("Produk baru berhasil ditambahkan dengan ID " + dataProduk.id + ".", "success");
    }

    // Simpan kembali ke LocalStorage
    saveProdukList(semuaProduk);

    // Tutup modal
    tutupModalProduk();

    // Tampilkan ulang daftar produk
    muatDanFilterProduk();
}

/* =====================================================
   HAPUS PRODUK
   ===================================================== */
function konfirmasiHapus(idProduk) {
    var semuaProduk = getProdukList();
    var produkDihapus = null;

    // Looping: cari produk yang akan dihapus
    for (var i = 0; i < semuaProduk.length; i++) {
        if (semuaProduk[i].id === idProduk) {
            produkDihapus = semuaProduk[i];
            break;
        }
    }

    if (produkDihapus === null) {
        alert("Produk tidak ditemukan.");
        return;
    }

    // Tampilkan modal konfirmasi hapus
    document.getElementById("namaProdukHapus").textContent = produkDihapus.nama + " (" + produkDihapus.id + ")";
    document.getElementById("btnHapusYa").setAttribute("data-id", idProduk);
    document.getElementById("modalHapus").classList.add("show");
}

/* Lakukan penghapusan produk setelah dikonfirmasi */
function hapusProduk() {
    var idProduk = document.getElementById("btnHapusYa").getAttribute("data-id");
    var semuaProduk = getProdukList();
    var daftarBaru = [];

    // Looping: salin semua produk kecuali yang dihapus
    for (var i = 0; i < semuaProduk.length; i++) {
        if (semuaProduk[i].id !== idProduk) {
            daftarBaru.push(semuaProduk[i]);
        }
    }

    // Simpan daftar baru
    saveProdukList(daftarBaru);

    // Tutup modal
    document.getElementById("modalHapus").classList.remove("show");

    // Tampilkan alert sukses
    tampilkanAlert("Produk berhasil dihapus.", "danger");

    // Tampilkan ulang daftar produk
    muatDanFilterProduk();
}

/* Tutup modal konfirmasi hapus */
function tutupModalHapus() {
    document.getElementById("modalHapus").classList.remove("show");
}

/* =====================================================
   ALERT NOTIFIKASI
   ===================================================== */
function tampilkanAlert(pesan, tipe) {
    var area = document.getElementById("areaAlert");
    if (!area) return;

    var icon = "";
    if (tipe === "success") icon = "✓";
    else if (tipe === "danger") icon = "✗";
    else if (tipe === "warning") icon = "!";
    else icon = "i";

    area.innerHTML =
        '<div class="alert alert-' + tipe + '">' +
        '<span style="font-weight:700;">' + icon + '</span>' +
        '<span>' + pesan + '</span>' +
        '</div>';

    // Sembunyikan alert setelah 3 detik
    setTimeout(function() {
        area.innerHTML = "";
    }, 3000);
}

/* =====================================================
   EVENT LISTENER UTAMA
   Dipasang saat halaman selesai dimuat
   ===================================================== */
document.addEventListener("DOMContentLoaded", function() {

    // Isi dropdown filter kategori pada toolbar
    var selectFilter = document.getElementById("filterKategori");
    if (selectFilter) {
        selectFilter.innerHTML = '<option value="">Semua Kategori</option>';
        for (var i = 0; i < KATEGORI_LIST.length; i++) {
            var opt = document.createElement("option");
            opt.value = KATEGORI_LIST[i];
            opt.textContent = KATEGORI_LIST[i];
            selectFilter.appendChild(opt);
        }
    }

    // Event: input pencarian (real-time saat mengetik)
    var inputCari = document.getElementById("inputCari");
    if (inputCari) {
        inputCari.addEventListener("input", muatDanFilterProduk);
    }

    // Event: ganti pilihan filter kategori
    var filterKat = document.getElementById("filterKategori");
    if (filterKat) {
        filterKat.addEventListener("change", muatDanFilterProduk);
    }

    // Event: klik tombol "Tambah Produk"
    var btnTambah = document.getElementById("btnTambahProduk");
    if (btnTambah) {
        btnTambah.addEventListener("click", bukaModalTambah);
    }

    // Event: submit form produk (tambah/edit)
    var formProduk = document.getElementById("formProduk");
    if (formProduk) {
        formProduk.addEventListener("submit", simpanProduk);
    }

    // Event: klik tombol close pada modal tambah/edit
    var btnCloseModal = document.getElementById("btnCloseModal");
    if (btnCloseModal) {
        btnCloseModal.addEventListener("click", tutupModalProduk);
    }
    var btnBatalModal = document.getElementById("btnBatalModal");
    if (btnBatalModal) {
        btnBatalModal.addEventListener("click", tutupModalProduk);
    }

    // Event: klik backdrop modal tambah/edit -> tutup
    var modalProduk = document.getElementById("modalProduk");
    if (modalProduk) {
        modalProduk.addEventListener("click", function(e) {
            if (e.target === modalProduk) {
                tutupModalProduk();
            }
        });
    }

    // Event: tombol close & batal pada modal hapus
    var btnCloseHapus = document.getElementById("btnCloseHapusModal");
    if (btnCloseHapus) {
        btnCloseHapus.addEventListener("click", tutupModalHapus);
    }
    var btnBatalHapus = document.getElementById("btnBatalHapus");
    if (btnBatalHapus) {
        btnBatalHapus.addEventListener("click", tutupModalHapus);
    }
    var btnHapusYa = document.getElementById("btnHapusYa");
    if (btnHapusYa) {
        btnHapusYa.addEventListener("click", hapusProduk);
    }
    var modalHapus = document.getElementById("modalHapus");
    if (modalHapus) {
        modalHapus.addEventListener("click", function(e) {
            if (e.target === modalHapus) {
                tutupModalHapus();
            }
        });
    }

    // Tampilkan daftar produk pertama kali
    muatDanFilterProduk();
});
