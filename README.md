# Dashboard Produk Skincare di Indonesia 2025

Dashboard yang saya saya buat untuk tugas visualisasi data, isinya tentang produk skincare yang dijual di Indonesia dengan kategori apa yang paling banyak, harganya berapa, dan kandungan apa yang paling sering dipakai.

**Link dashboard:** https://dashboard-skincare-teal.vercel.app/

![Tampilan di desktop](screenshots/desktop.png)

Tampilan di ukuran layar HP bisa dilihat di [screenshots/hp.png](screenshots/hp.png).

## Tujuan

- Membandingkan harga produk skincare antar kategori.
- Melihat kategori mana yang produknya paling banyak.
- Melihat perubahan jumlah produk saat harganya makin mahal.
- Mencari tahu kandungan yang paling sering dipakai.

## Dataset

Datanya dari Kaggle, judulnya **data skincare** oleh Nauflyn: https://www.kaggle.com/datasets/nauflyn/data-skincare (lisensi Apache 2.0, diunggah 31 Oktober 2025).

File yang saya pakai adalah `skincare.csv`. Isinya 2.820 produk dengan kolom nama, merek, harga (rupiah), daftar kandungan, rating, kategori, sub kategori, dan manfaat.

Yang saya lakukan ke datanya:

- Menghapus produk yang nama, merek, dan harganya sama persis. Sisanya 2.809 produk dari 194 merek.
- Mengecek daftar kandungan tiap produk untuk 9 kandungan populer, misalnya niacinamide dan ceramide. Turunannya ikut dihitung, contohnya sodium hyaluronate masuk ke hyaluronic acid.
- Menganggap rating 0 sebagai belum ada rating (394 produk), jadi tidak ikut dihitung di rata-rata.

Hasilnya disimpan di `data/skincare.csv`, lalu disalin ke `js/data.js` supaya bisa langsung dibaca JavaScript.

Catatan: halaman Kaggle-nya tidak menjelaskan datanya diambil dari toko mana dan tanggal berapa. Tahun 2025 di judul mengikuti tahun dataset ini diunggah.

## Penjelasan visualisasi

### 1. Bar chart: harga tengah produk per kategori

Membandingkan harga tengah (median) dari 7 kategori. Moisturizer paling mahal, Rp156 ribu. Face mask paling murah, Rp35 ribu, karena banyak yang dijual satuan seperti sheet mask. Saya pakai median karena ada beberapa produk yang harganya di atas Rp1 juta, jadi rata-ratanya ikut ketarik naik.

### 2. Pie chart: komposisi produk per kategori

Menunjukkan porsi tiap kategori dari semua produk. Treatment paling besar (32,8%), lalu cleanser (18,8%), moisturizer (18,4%), face mask (12,2%), sun care (10,2%), lip care (4,3%), dan eye care (3,3%).

### 3. Line chart: perubahan jumlah produk saat harga makin mahal

Dataset ini tidak punya kolom tanggal, jadi garisnya menunjukkan perubahan menurut rentang harga, bukan menurut waktu. Yang ditampilkan 4 kategori terbesar sampai harga Rp500 ribu. Face mask turun dari 233 produk di bawah Rp50 ribu jadi 47 produk di rentang berikutnya. Treatment paling banyak di Rp50-100 ribu (193 produk) dan turunnya lebih pelan. Ada 84 produk seharga Rp500 ribu ke atas yang tidak masuk grafik ini, tapi jumlahnya ada di tabel.

### 4. Bar chart tambahan: kandungan yang paling sering dipakai

Menampilkan berapa persen produk yang memakai tiap kandungan. Hyaluronic acid paling banyak (42,3%), lalu niacinamide (34,5%) dan panthenol (27,9%). Retinol cuma 3,8%.

Grafik kandungan dan angka ringkasan di sebelahnya ikut berubah kalau kategorinya diganti. Tiga grafik lainnya selalu menampilkan perbandingan antar kategori.

## Yang dipakai

HTML, CSS, JavaScript, dan [Chart.js](https://www.chartjs.org/) 4.6.4. File Chart.js sudah ada di folder `vendor/`, jadi tidak perlu install apa-apa.

## Cara menjalankan

Buka link dashboard di atas, atau download repository ini lalu buka `index.html` di browser.
