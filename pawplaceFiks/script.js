const $ = (selector) => document.querySelector(selector);
const app = $('#app');
const dlg = $('#dlg');

/* =========================================================
   DATA
   ========================================================= */

// id, hewan, kategori, nama, info, stok
const P = [
  ['excel', 'Kucing', 'Makanan', 'Makanan Kucing Dewasa', 'Kemasan 1 kg, rasa ikan.', 24],
  ['bone', 'Anjing', 'Mainan', 'Tulang Mainan Karet', 'Mainan karet untuk melatih gigitan.', 18],
  ['cage', 'Kelinci', 'Kandang', 'Kandang Kelinci Sedang', 'Dilengkapi alas dan tempat makan.', 8],
  ['bird', 'Burung', 'Makanan', 'Pakan Burung Kenari', 'Campuran biji pilihan, 500 g.', 20],
  ['pasir', 'Kucing', 'Perlengkapan', 'Pasir Kucing Gumpal', 'Menggumpal cepat, rendah debu.', 40],
  ['vitamin', 'Anjing', 'Vitamin', 'Vitamin Bulu Anjing', 'Suplemen harian, isi 60 tablet.', 5],
  ['rope', 'Anjing', 'Mainan', 'Mainan Tali Gigitan', 'Tali simpul untuk bermain tarik-menarik.', 15],
  ['bowl', 'Kucing', 'Perlengkapan', 'Mangkuk Makan Stainless', 'Dua mangkuk stainless dengan alas antiselip.', 12],
  ['salmon', 'Anjing', 'Makanan', 'Makanan Anjing Rasa Salmon', 'Pakan kering dengan rasa salmon untuk anjing.', 16],
  ['dogbowl', 'Anjing', 'Perlengkapan', 'Tempat Makan Anjing Stainless', 'Tempat makan dan minum berbahan stainless.', 10],
];

const CARE = 'Care For Paw Bantu Shelter Makanan & Minuman Untuk Kucing Set 4 pcs';

// id, nama, deskripsi, durasi, satuan, slot (* = penuh)
const S = [
  [
    'grooming',
    'Grooming',
    'Mandi, potong kuku, dan perawatan bulu.',
    '60 menit',
    '',
    ['10.00', '11.30*', '13.00', '15.30'],
  ],
  [
    'playground',
    'Playground',
    'Area bermain dengan pengawasan staf.',
    '2 jam',
    '',
    ['09.00', '11.00', '14.00'],
  ],
  [
    'hotel',
    'Pet Hotel',
    'Penitipan menginap di ruang bersih dan nyaman.',
    'per malam',
    ' / malam',
    ['Check-in 09.00', 'Check-in 16.00'],
  ],
  [
    'daycare',
    'Daycare',
    'Penitipan harian saat kamu bekerja.',
    'satu hari',
    ' / hari',
    ['08.00', '09.00*'],
  ],
];

const HARGA = {
  excel: 45000,
  bone: 25000,
  cage: 250000,
  bird: 20000,
  pasir: 55000,
  vitamin: 85000,
  rope: 30000,
  bowl: 65000,
  salmon: 95000,
  dogbowl: 55000,
  care: 50000,
};

const TARIF = [75000, 35000, 100000, 80000];
const ONGKIR = 15000;

// Data fiktif, hanya untuk simulasi
const REKENING = {
  Bank: 'Bank Contoh',
  'Nomor rekening': '1234-5678-90',
  'Atas nama': 'PawPlace Indonesia',
};

const PEMBELI = {
  'Nama penerima': 'Contoh Pelanggan',
  'Nomor HP': '0812 3456 7890',
  'Alamat pengiriman': 'Jl. Kenanga No. 8, Sleman, Yogyakarta 55281',
};

/* =========================================================
   STATE
   ========================================================= */

let cart = {};
let booking = {};
let filter = [];
let q = '';
let svc = 0;
let jam = '';
let qty = 1;
let stokOnly = false;
let sort = 'baru';

/* =========================================================
   FUNGSI BANTUAN
   ========================================================= */

const rp = (angka) => 'Rp' + angka.toLocaleString('id-ID');

// Ubah objek Date menjadi teks "2026-12-23"
const formatTanggal = (date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map((n) => String(n).padStart(2, '0'))
    .join('-');

const balikTanggal = (teks) => teks.split('-').reverse().join('/');

const HARI_INI = formatTanggal(new Date());
let tgl = HARI_INI;
let bulan = new Date(new Date().getFullYear(), new Date().getMonth(), 1);

function item(id) {
  if (id === 'care') return { nama: CARE, img: 'excel', harga: HARGA.care, stok: 5 };
  const produk = P.find((p) => p[0] === id);
  const foto = id === 'dogbowl' ? 'bowl' : id;
  return produk ? { nama: produk[3], img: foto, harga: HARGA[id], stok: produk[5] } : null;
}
const subtotal = (daftar = cart) =>
  Object.entries(daftar).reduce((jumlah, [id, n]) => jumlah + (HARGA[id] || 0) * n, 0);
const count = (daftar = cart) => Object.values(daftar).reduce((a, b) => a + b, 0);

/* =========================================================
   KOMPONEN
   ========================================================= */

function card(p, lengkap) {
  const [id, hewan, kategori, nama, info, stok] = p;
  let status = 'Stok: ' + stok, warna = '';
  if (stok === 0) { status = 'Stok habis'; warna = 'no'; }
  else if (stok < 6) { status = 'Stok tinggal ' + stok; warna = 'low'; }
  return `<article class="card prod">
    <a class="product-photo-link" href="detail.html?id=${id}" aria-label="Lihat detail ${nama}">
      <img class="fit" src="img/${id === 'dogbowl' ? 'bowl' : id}.jpg" alt="${nama}">
    </a>
    <div><small>${hewan} · ${kategori}</small><h3>${nama}</h3><p>${info}</p>
      <h3>${rp(HARGA[id])}</h3><span class="tag ${warna}">${status}</span>
      <button class="btn full" data-add="${id}" ${stok ? '' : 'disabled'}>${stok ? 'Tambah ke keranjang' : 'Stok habis'}</button>
      <button class="btn o full" data-buy="${id}" ${stok ? '' : 'disabled'}>Beli sekarang</button>
    </div></article>`;
}

const head = (judul, teks) => `
  <div class="band">
    <h1>${judul}</h1>
    <p>${teks}</p>
  </div>`;

const done = (judul, teks, isi) => `
  <div class="card mid">
    <h1>✓</h1>
    <h2>${judul}</h2>
    <p>${teks}</p>
    ${isi}
  </div>`;

const baris = (label, nilai) => `
  <div class="row">
    <small>${label}</small>
    <span>${nilai}</span>
  </div>`;

// Daftar jam. Kalau "bisaDipilih" bernilai true, jam berupa tombol.
function slots(daftar, bisaDipilih) {
  return daftar
    .map((teks) => {
      const penuh = teks.endsWith('*');
      const waktu = teks.replace('*', '');
      const label = waktu + (penuh ? ' (penuh)' : '');

      if (!bisaDipilih) {
        return `<span class="tag ${penuh ? 'no' : ''}">${label}</span>`;
      }

      return `
        <button type="button"
          class="tag ${penuh ? 'no' : ''} ${jam === waktu ? 'sel' : ''}"
          data-jam="${waktu}" ${penuh ? 'disabled' : ''}>
          ${label}
        </button>`;
    })
    .join('');
}

// Kalender untuk memilih tanggal booking tanpa mengetik
function kalender() {
  const tahun = bulan.getFullYear();
  const bln = bulan.getMonth();
  const jumlahHari = new Date(tahun, bln + 1, 0).getDate();
  const hariPertama = bulan.getDay();
  const judul = bulan.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  const bulanIni = formatTanggal(bulan).slice(0, 7) === HARI_INI.slice(0, 7);

  let kotak = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
    .map((hari) => `<small>${hari}</small>`)
    .join('');

  // Kotak kosong sebelum tanggal 1
  kotak += '<span></span>'.repeat(hariPertama);

  for (let i = 1; i <= jumlahHari; i++) {
    const nilai = formatTanggal(new Date(tahun, bln, i));

    kotak += `
      <button type="button" class="${nilai === tgl ? 'sel' : ''}"
        data-tgl="${nilai}" ${nilai < HARI_INI ? 'disabled' : ''}>
        ${i}
      </button>`;
  }

  return `
    <div class="row">
      <button type="button" class="btn o" data-bulan="-1" ${bulanIni ? 'disabled' : ''}>‹</button>
      <b>${judul}</b>
      <button type="button" class="btn o" data-bulan="1">›</button>
    </div>
    <div class="kalender">${kotak}</div>
    <small>Tanggal dipilih: <b>${balikTanggal(tgl)}</b></small>`;
}

/* =========================================================
   HALAMAN
   ========================================================= */

function katalog() {
  // Indeks 1 = hewan, indeks 2 = kategori
  const cocokFilter = (p) =>
    [1, 2].every((i) => {
      const aktif = filter.filter((f) => f[0] == i);
      return !aktif.length || aktif.some((f) => f.slice(1) === p[i]);
    });

  let daftar = P.filter(
    (p) => cocokFilter(p) && (!stokOnly || p[5]) && p[3].toLowerCase().includes(q),
  );

  if (sort === 'nama') {
    daftar = [...daftar].sort((a, b) => a[3].localeCompare(b[3]));
  }

  $('#list').innerHTML =
    daftar.map((p) => card(p, true)).join('') || '<p>Produk tidak ditemukan.</p>';
  $('#n').textContent = `Menampilkan ${daftar.length} produk`;
}

function halamanLayanan() {
  const daftarLayanan = S.map((s, i) => {
    const [id, nama, deskripsi, durasi, satuan, jadwal] = s;

    return `
      <div class="card svc">
        <img src="img/${id}.jpg" alt="${nama}">
        <div>
          <div class="row">
            <h3>${nama}</h3>
            <b>Mulai ${rp(TARIF[i])}${satuan}</b>
          </div>
          <p>${deskripsi} Durasi: ${durasi}.</p>
          <b>Jadwal hari ini</b><br>
          ${slots(jadwal)}
        </div>
      </div>`;
  }).join('');

  return `
    ${head('Layanan perawatan', 'Pilih layanan, tanggal, dan jam, lalu booking langsung di halaman ini.')}

    <div class="split">
      <div>${daftarLayanan}</div>

      <form class="card" id="book">
        <h2 style="margin-top:0">Form booking</h2>
        <small>Tanpa perlu chat WhatsApp. Form ini memakai data contoh.</small>

        <label>Layanan</label>
        <button type="button" class="field" id="pilih">${S[svc][1]} ⌄</button>

        <label>Jenis hewan
          <input name="hewan" value="Kucing" required>
        </label>

        <label>Tanggal</label>
        <div id="kalender">${kalender()}</div>

        <label>Jam tersedia</label>
        ${slots(S[svc][5], true)}

        <label>Nama pemilik
          <input name="nama" value="Contoh Pelanggan" required>
        </label>

        <label>Nomor HP
          <input name="hp" type="tel" value="0812 3456 7890" required>
        </label>

        <div class="row" style="margin-top:12px">
          <span>Total</span>
          <b>${rp(TARIF[svc])}${S[svc][4]}</b>
        </div>

        <button class="btn full">Pesan Sekarang</button>
      </form>
    </div>`;
}

function halamanBookingSukses() {
  const rincian = lastOrder ? Object.entries(lastOrder.items).map(([id,n]) => {
    const p = item(id); return `<div class="row"><span>${p.nama} × ${n}</span><b>${rp(p.harga*n)}</b></div>`;
  }).join('') : '';
  return done('Pesanan berhasil dibuat', 'Terima kasih sudah berbelanja di PawPlace.', `${rincian}<hr><b>Total: ${rp(lastOrder?.total || 0)}</b><br><br><a class="btn" href="produk.html">Belanja lagi</a> <a class="btn o" href="keranjang.html">Lihat keranjang</a>`);
}

function halamanProduk() {
  const checkbox = (atribut, label, dicentang) => `
    <label>
      <input type="checkbox" style="width:auto" ${atribut} ${dicentang ? 'checked' : ''}>
      ${label}
    </label>`;

  const grupFilter = (i, pilihan) =>
    pilihan.map((v) => checkbox(`data-f="${i}${v}"`, v, filter.includes(i + v))).join('');

  return `
    ${head('Katalog produk', 'Khusus barang. Untuk grooming, pet hotel, dan layanan lain, buka halaman Layanan.')}

    <div class="split f">
      <aside class="card f">
        <b>Jenis hewan</b>
        ${checkbox('id="all"', 'Semua', !filter.some((f) => f[0] == 1))}
        ${grupFilter(1, ['Anjing', 'Kucing', 'Kelinci', 'Burung', 'Hewan lainnya'])}

        <br><b>Kategori</b>
        ${grupFilter(2, ['Makanan', 'Vitamin', 'Kandang', 'Mainan', 'Perlengkapan'])}

        <br><b>Ketersediaan</b>
        ${checkbox('id="stok"', 'Hanya yang ada stok', stokOnly)}
      </aside>

      <div>
        <div class="row">
          <span id="n"></span>
          <label style="margin:0">
            Urutkan
            <select id="sort">
              <option value="baru">Terbaru</option>
              <option value="nama" ${sort === 'nama' ? 'selected' : ''}>Nama</option>
            </select>
          </label>
        </div>
        <div class="product-grid" id="list"></div>
      </div>
    </div>`;
}

function halamanDetail() {
  const params = new URLSearchParams(location.search);
  const id = params.get('id') || 'excel';
  const p = P.find((produk) => produk[0] === id) || P[0];
  const [pid, hewan, kategori, nama, info, stok] = p;
  const foto = pid === 'dogbowl' ? 'bowl' : pid;
  const related = [p, ...P.filter((produk) => produk[0] !== pid)].slice(0, 4);
  const jumlah = Math.max(1, Math.min(stok || 1, qty));
  qty = jumlah;
  const thumbnails = related.map((produk) => {
    const thumbId = produk[0] === 'dogbowl' ? 'bowl' : produk[0];
    return `<a class="detail-thumb ${produk[0] === pid ? 'active' : ''}"
      href="detail.html?id=${produk[0]}" aria-label="Lihat ${produk[3]}">
      <img src="img/${thumbId}.jpg" alt="${produk[3]}">
    </a>`;
  }).join('');

  return `
    <div class="breadcrumbs"><a href="produk.html">Produk</a> › ${kategori} › Detail produk</div>
    <section class="detail-page">
      <div class="detail-gallery">
        <div class="detail-main-photo"><img class="main-img" src="img/${foto}.jpg" alt="${nama}"></div>
        <div class="thumbs">${thumbnails}</div>
        <small class="gallery-caption">Pilih foto produk untuk melihat produk lainnya.</small>
      </div>
      <div class="detail-description">
        <span class="tag">${kategori.toUpperCase()}</span>
        <h2>${nama}</h2>
        <p class="detail-meta">${hewan} · ${kategori}</p>
        <div class="card detail-price"><small>Harga produk</small><h2>${rp(HARGA[pid])}</h2></div>
        <h3>Tentang produk</h3><p>${info}</p>
        <div class="detail-facts">
          <div><small>Jenis hewan</small><span>${hewan}</span></div>
          <div><small>Kategori</small><span>${kategori}</span></div>
          <div><small>Ketersediaan</small><span>${stok > 0 ? 'Stok: ' + stok : 'Stok habis'}</span></div>
        </div>
      </div>
      <aside class="card purchase-card">
        <h3>Atur pembelian</h3><label>Jumlah</label>
        <div class="qty-control">
          <button type="button" class="btn s" data-q="-1" ${jumlah <= 1 ? 'disabled' : ''}>−</button>
          <span class="qty-value">${jumlah}</span>
          <button type="button" class="btn s" data-q="1" ${jumlah >= stok ? 'disabled' : ''}>+</button>
        </div>
        <div class="purchase-subtotal"><small>Subtotal</small><b>${rp(HARGA[pid] * jumlah)}</b></div>
        <small class="shipping-note">Belum termasuk biaya pengiriman.</small>
        <button class="btn full" data-add="${pid}" ${stok ? '' : 'disabled'}>Tambah ke keranjang</button>
        <button class="btn o full" data-buy="${pid}" ${stok ? '' : 'disabled'}>Beli sekarang</button>
        <small class="shipping-note">Pengiriman dihitung saat checkout.</small>
      </aside>
    </section>
    <section class="detail-extra card">
      <div><h3>Detail produk</h3><p>${nama} merupakan produk PawPlace untuk kebutuhan hewan kesayangan. ${info}</p></div>
      <div><h3>Informasi produk</h3><div class="detail-facts">
        <div><small>Jenis produk</small><span>${kategori} hewan</span></div>
        <div><small>Jenis hewan</small><span>${hewan}</span></div>
        <div><small>Harga produk</small><span>${rp(HARGA[pid])}</span></div>
      </div></div>
    </section>`;
}
function halamanKeranjang() {
  const judul = `<h1>Keranjang belanja</h1><p>Pilih barang yang ingin kamu pesan.</p><br>`;
  if (!count()) return judul + done('Keranjang masih kosong', 'Yuk, cari produk untuk hewan kesayanganmu.', '<a class="btn" href="produk.html">Lihat produk</a>');
  const allChecked = Object.keys(cart).length > 0 && Object.keys(cart).every(id => selected.includes(id));
  const daftar = Object.entries(cart).map(([id,n]) => {
    const barang = item(id);
    return `<div class="card cart-item">
      <input class="cart-check" type="checkbox" data-select="${id}" ${selected.includes(id) ? 'checked' : ''} aria-label="Pilih ${barang.nama}">
      <img src="img/${barang.img}.jpg" alt="${barang.nama}">
      <div class="cart-info"><small>Produk PawPlace</small><h3>${barang.nama}</h3><b>${rp(barang.harga)}</b>
        <div class="qty-control"><button type="button" class="btn s" data-cart-q="${id}" data-delta="-1" ${n<=1?'disabled':''}>−</button><b>${n}</b><button type="button" class="btn s" data-cart-q="${id}" data-delta="1" ${n>=barang.stok?'disabled':''}>+</button><button type="button" class="btn o" data-del="${id}">Hapus</button></div>
      </div><strong>${rp(barang.harga*n)}</strong></div>`;
  }).join('');
  const dipilih = Object.fromEntries(Object.entries(cart).filter(([id]) => selected.includes(id)));
  const total = subtotal(dipilih);
  return `<small>Beranda › Keranjang</small>${judul}<div class="cart-layout"><div>
    <div class="card select-all"><label><input type="checkbox" id="select-all" ${allChecked?'checked':''}> Pilih semua (${count()} barang)</label></div>
    ${daftar}<a class="btn o" href="produk.html">Lanjut belanja</a></div>
    <aside class="card summary"><h3>Ringkasan belanja</h3>${baris('Produk dipilih',count(dipilih)+' barang')}${baris('Subtotal',rp(total))}${baris('Ongkir',total?rp(ONGKIR):rp(0))}
      <hr><div class="row"><b>Total</b><h3>${rp(total?total+ONGKIR:0)}</h3></div>
      <button class="btn full" id="checkout-selected" ${total?'':'disabled'}>Pesan barang terpilih</button>${!total?'<small>Pilih minimal satu produk untuk melanjutkan.</small>':''}
    </aside></div>`;
}

function halamanCheckout() {
  const daftarCheckout = checkoutItems || Object.fromEntries(Object.entries(cart).filter(([id]) => selected.includes(id)));
  if (!Object.keys(daftarCheckout).length) return halamanKeranjang();
  const dataPengiriman = Object.entries(PEMBELI).map(([label,nilai]) => `<label>${label}<input value="${nilai}" required></label>`).join('');
  const rekening = Object.entries(REKENING).map(([label,nilai]) => baris(label,nilai)).join('');
  const pesanan = Object.entries(daftarCheckout).map(([id,n]) => {
    const barang=item(id); return `<div class="checkout-item"><img src="img/${barang.img}.jpg" alt="${barang.nama}"><div><b>${barang.nama}</b><small>${n} barang</small></div><b>${rp(barang.harga*n)}</b></div>`;
  }).join('');
  const total=subtotal(daftarCheckout);
  return `<small>Beranda › Keranjang › Checkout</small><h1>Checkout</h1><p>Periksa kembali barang yang akan dipesan.</p><br>
    <form id="pay" class="split"><div><div class="card ro"><h3>Data pengiriman</h3>${dataPengiriman}</div><br>
      <div class="card"><h3>Transfer bank</h3>${rekening}<small>Rekening contoh untuk simulasi, jangan transfer sungguhan.</small></div><br>
      <a class="btn o" href="${checkoutFromCart?'keranjang.html':'produk.html'}">← Kembali</a></div>
      <div class="card"><h3>Ringkasan pesanan</h3>${pesanan}<hr>${baris('Subtotal',rp(total))}${baris('Ongkir',rp(ONGKIR))}
        <div class="row"><b>Total bayar</b><h3>${rp(total+ONGKIR)}</h3></div><button class="btn full">Konfirmasi pesanan</button></div></form>`;
}

const views = {
  layanan: halamanLayanan,
  'booking-sukses': halamanBookingSukses,
  'pesanan-sukses': halamanBookingSukses,
  produk: halamanProduk,
  detail: halamanDetail,
  keranjang: halamanKeranjang,
  checkout: halamanCheckout,
};

/* =========================================================
   PENYIMPANAN DAN TAMPILAN
   ========================================================= */

function save() {
  try {
    localStorage.setItem('pawplace', JSON.stringify({ cart, selected, checkoutItems, checkoutFromCart, lastOrder, svc, booking, filter, q }));
  } catch (error) {
    // Penyimpanan tidak tersedia, abaikan
  }
}

function load() {
  try {
    const data = JSON.parse(localStorage.getItem('pawplace')) || {};
    ({ cart = {}, selected = [], checkoutItems = null, checkoutFromCart = false, lastOrder = null, svc = 0, booking = {}, filter = [], q = '' } = data);
    selected = selected.filter(id => cart[id]);
  } catch (error) {
    // Data rusak atau tidak tersedia, pakai nilai awal
  }
}

// Pindah ke halaman lain
function go(halaman) {
  save();
  location.href = halaman + '.html';
}

function badge() {
  const tombol = document.querySelector('header .btn');

  if (tombol) {
    tombol.textContent = '🛒 Keranjang' + (count() ? ` (${count()})` : '');
  }
}

function render() {
  badge();

  const halaman = document.body.dataset.page;

  if (views[halaman]) {
    app.innerHTML = views[halaman]();
  }

  if (halaman === 'produk') {
    katalog();
  }

  document.querySelectorAll('[data-v]').forEach((el) => {
    el.textContent = booking[el.dataset.v];
  });
}

function pilihLayanan() {
  const tombol = S.map(
    (s, i) => `<button class="btn o full" data-pick="${i}">${s[1]}</button>`,
  ).join('');

  dlg.innerHTML = `
    <h3>Pilih layanan</h3>
    ${tombol}
    <button class="btn full" data-close>Batal</button>`;
  dlg.showModal();
}

/* =========================================================
   EVENT
   ========================================================= */

document.addEventListener('click', (e) => {
  const t = e.target.closest('button, a, img, input');
  if (!t) return;

  const d = t.dataset;

  if (d.svc) {
    svc = +d.svc;
    jam = '';
  }

  if (d.pet) {
    filter = ['1' + d.pet];
  }

  // Barang baru masuk keranjang tanpa dicentang.
  if (d.add) {
    const barang = item(d.add);
    const tambah = document.body.dataset.page === 'detail' ? qty : 1;
    cart[d.add] = Math.min(barang.stok, (cart[d.add] || 0) + tambah);
    selected = selected.filter(id => id !== d.add);
    checkoutItems = null; checkoutFromCart = false;
    save(); go('keranjang'); return;
  }

  // Beli sekarang hanya membawa produk yang diklik.
  if (d.buy) {
    const barang = item(d.buy);
    const jumlah = document.body.dataset.page === 'detail' ? qty : 1;
    checkoutItems = { [d.buy]: Math.min(barang.stok, jumlah) };
    checkoutFromCart = false;
    save(); go('checkout'); return;
  }

  if (d.cartQ) {
    const barang = item(d.cartQ);
    cart[d.cartQ] = Math.max(1, Math.min(barang.stok, cart[d.cartQ] + Number(d.delta)));
    save(); render(); return;
  }

  if (d.select) {
    selected = t.checked ? [...new Set([...selected, d.select])] : selected.filter(id => id !== d.select);
    save(); render(); return;
  }

  if (t.id === 'select-all') {
    selected = t.checked ? Object.keys(cart) : [];
    save(); render(); return;
  }

  if (t.id === 'checkout-selected') {
    checkoutItems = Object.fromEntries(Object.entries(cart).filter(([id]) => selected.includes(id)));
    checkoutFromCart = true;
    save(); go('checkout'); return;
  }

  if (d.del) {
    delete cart[d.del];
    selected = selected.filter(id => id !== d.del);
    save();
    render();
  }

  if (d.q) {
    const detailId = new URLSearchParams(location.search).get('id') || 'excel';
    const detailProduct = P.find((p) => p[0] === detailId) || P[0];
    qty = Math.max(1, Math.min(detailProduct[5], qty + Number(d.q)));
    render();
  }

  if (d.jam) {
    jam = d.jam;
    document.querySelectorAll('[data-jam]').forEach((b) => {
      b.classList.toggle('sel', b === t);
    });
  }

  // Kalender: hanya bagian kalender yang digambar ulang,
  // supaya isian form lain tidak hilang
  if (d.bulan) {
    bulan = new Date(bulan.getFullYear(), bulan.getMonth() + Number(d.bulan), 1);
    $('#kalender').innerHTML = kalender();
  }

  if (d.tgl) {
    tgl = d.tgl;
    $('#kalender').innerHTML = kalender();
  }

  if (t.id === 'pilih') {
    pilihLayanan();
  }

  if (d.pick) {
    svc = +d.pick;
    jam = '';
    dlg.close();
    render();
  }

  if (d.zoom) {
    dlg.innerHTML = `
      <div class="row">
        Ilustrasi produk ${d.zoom} dari 4
        <button class="btn o" data-close>Tutup</button>
      </div>
      <img src="${t.src}" alt="">`;
    dlg.showModal();
  }

  if ('close' in d) {
    dlg.close();
  }

  save();
});

document.addEventListener('change', (e) => {
  const t = e.target;

  if (t.dataset.f) {
    q = '';
    if ($('#cari')) $('#cari').value = '';
    filter = t.checked
      ? [...filter, t.dataset.f]
      : filter.filter((f) => f !== t.dataset.f);
  } else if (t.id === 'all') {
    q = '';
    if ($('#cari')) $('#cari').value = '';
    filter = filter.filter((f) => f[0] !== '1');
  } else if (t.id === 'stok') {
    stokOnly = t.checked;
  } else if (t.id === 'sort') {
    sort = t.value;
  } else {
    return;
  }

  save();
  render();
});

document.addEventListener('submit', (e) => {
  e.preventDefault();

  if (e.target.id === 'pay') {
    const ordered = checkoutItems || Object.fromEntries(Object.entries(cart).filter(([id]) => selected.includes(id)));
    if (!Object.keys(ordered).length) return;
    const total = subtotal(ordered) + ONGKIR;
    lastOrder = { items: ordered, total, tanggal: new Date().toISOString() };
    if (checkoutFromCart) {
      for (const [id, n] of Object.entries(ordered)) {
        cart[id] = Math.max(0, (cart[id] || 0) - n);
        if (!cart[id]) delete cart[id];
      }
      selected = selected.filter(id => cart[id]);
    }
    checkoutItems = null;
    checkoutFromCart = false;
    save(); go('pesanan-sukses');
    return;
  }

  const form = new FormData(e.target);
  const jamKosong = S[svc][5].find((s) => !s.endsWith('*'));

  booking = {
    Layanan: S[svc][1],
    'Jenis hewan': form.get('hewan'),
    Tanggal: balikTanggal(tgl),
    Jam: jam || jamKosong,
    'Nama pemilik': form.get('nama'),
    Total: rp(TARIF[svc]) + S[svc][4],
  };

  go('booking-sukses');
});

$('#cari').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;

  q = e.target.value.trim().toLowerCase();

  const i = S.findIndex((s) => q && s[1].toLowerCase().includes(q));

  if (i >= 0) {
    svc = i;
    jam = '';
    q = '';
    go('layanan');
  } else {
    go('produk');
  }
});

load();
if ($('#cari')) $('#cari').value = q;
render();
