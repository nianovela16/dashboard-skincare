// Urutan dan warna kategori dibuat tetap supaya sama di semua grafik.
// teks = warna tulisan persentase di atas potongan pie
const KATEGORI = [
  { nama: "Treatment", warna: "#8e2c50", teks: "#ffffff" },
  { nama: "Cleanser", warna: "#e58aa8", teks: "#4a2433" },
  { nama: "Moisturizer", warna: "#b8863f", teks: "#ffffff" },
  { nama: "Face Mask", warna: "#5470ad", teks: "#ffffff" },
  { nama: "Sun Care", warna: "#f0c3a2", teks: "#4a2433" },
  { nama: "Lip Care", warna: "#b48bb4", teks: "#4a2433" },
  { nama: "Eye Care", warna: "#cdb5ae", teks: "#4a2433" },
];

const KANDUNGAN = [
  "Hyaluronic acid",
  "Niacinamide",
  "Panthenol",
  "Centella",
  "Ceramide",
  "Vitamin C",
  "Peptide",
  "Salicylic acid",
  "Retinol",
];

const WARNA_BATANG = "#e3a0b4";
const WARNA_TONJOL = "#8e2c50"; // buat batang yang paling tinggi
const WARNA_TEKS = "#4a2433";
const WARNA_SAMAR = "#7d5564";

// ---------- fungsi bantu ----------

// Format angka gaya Indonesia, contoh 2809 jadi 2.809
function angka(nilai, desimal = 1) {
  return nilai.toLocaleString("id-ID", { maximumFractionDigits: desimal });
}

function ribu(harga) {
  return "Rp" + angka(harga / 1000) + " ribu";
}

function median(daftar) {
  const urut = [...daftar].sort((a, b) => a - b);
  const tengah = Math.floor(urut.length / 2);
  return urut.length % 2 ? urut[tengah] : (urut[tengah - 1] + urut[tengah]) / 2;
}

function rataRating(produk) {
  // rating 0 artinya belum ada yang menilai, jadi tidak dihitung
  const rating = produk.map((p) => p.rating).filter((r) => r > 0);
  return rating.reduce((a, b) => a + b, 0) / rating.length;
}

// Batang pertama (nilai paling tinggi) dibuat lebih gelap
function warnaBatang(jumlah) {
  return Array.from({ length: jumlah }, (_, i) => (i === 0 ? WARNA_TONJOL : WARNA_BATANG));
}

function isiTeks(id, teks) {
  document.getElementById(id).textContent = teks;
}

// Produk dikelompokkan sekali di awal, lalu dipakai semua grafik
const kelompok = KATEGORI.map((k) => {
  const produk = dataSkincare.filter((p) => p.kategori === k.nama);
  return { ...k, produk, hargaTengah: median(produk.map((p) => p.harga)) };
});

// Rentang harga per Rp50 ribu sampai Rp500 ribu
const LEBAR = 50000;
const rentang = Array.from({ length: 10 }, (_, i) => ({
  label: `${i * 50}-${(i + 1) * 50}`,
  bawah: i * LEBAR,
  atas: (i + 1) * LEBAR,
}));

function jumlahPerRentang(produk) {
  return rentang.map((r) => produk.filter((p) => p.harga >= r.bawah && p.harga < r.atas).length);
}

// Plugin kecil buat nulis angka di ujung batang (bar chart)
const labelBatang = {
  id: "labelBatang",
  afterDatasetsDraw(chart, args, opsi) {
    const ctx = chart.ctx;
    ctx.save();
    ctx.font = "500 14px " + Chart.defaults.font.family;
    ctx.fillStyle = WARNA_TEKS;
    ctx.textBaseline = "middle";
    chart.getDatasetMeta(0).data.forEach((batang, i) => {
      const nilai = chart.data.datasets[0].data[i];
      ctx.fillText(angka(nilai) + (opsi.satuan || ""), batang.x + 8, batang.y);
    });
    ctx.restore();
  },
};

// Plugin kecil buat nulis persentase di dalam pie chart
const labelPie = {
  id: "labelPie",
  afterDatasetsDraw(chart) {
    const ctx = chart.ctx;
    ctx.save();
    ctx.font = "500 15px " + Chart.defaults.font.family;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    chart.getDatasetMeta(0).data.forEach((potongan, i) => {
      const p = persenKategori(i);
      if (p < 6) return; // potongan terlalu kecil, angkanya ada di daftar legenda
      const sudut = (potongan.startAngle + potongan.endAngle) / 2;
      const jarak = potongan.outerRadius * 0.7;
      const x = potongan.x + Math.cos(sudut) * jarak;
      const y = potongan.y + Math.sin(sudut) * jarak;
      ctx.fillStyle = kelompok[i].teks;
      ctx.fillText(angka(p) + "%", x, y);
    });
    ctx.restore();
  },
};

function persenKategori(i) {
  return (kelompok[i].produk.length / dataSkincare.length) * 100;
}

// ---------- pengaturan umum Chart.js ----------

Chart.defaults.font.family = '"Jost", "Segoe UI", Arial, sans-serif';
Chart.defaults.font.size = 14;
Chart.defaults.color = WARNA_SAMAR;
Chart.defaults.borderColor = "#f1dade";
Chart.defaults.maintainAspectRatio = false;
Chart.defaults.plugins.tooltip.padding = 12;
Chart.defaults.plugins.tooltip.backgroundColor = WARNA_TEKS;
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  Chart.defaults.animation = false;
}

function judulSumbu(teks) {
  return { display: true, text: teks, color: WARNA_SAMAR };
}

// ---------- bar chart harga ----------

const urutHarga = [...kelompok].sort((a, b) => b.hargaTengah - a.hargaTengah);

new Chart(document.getElementById("barChart"), {
  type: "bar",
  data: {
    labels: urutHarga.map((k) => k.nama),
    datasets: [
      {
        data: urutHarga.map((k) => k.hargaTengah / 1000),
        backgroundColor: warnaBatang(urutHarga.length),
        maxBarThickness: 18,
      },
    ],
  },
  options: {
    indexAxis: "y",
    layout: { padding: { right: 40 } },
    scales: {
      x: { title: judulSumbu("Harga tengah (ribu rupiah)"), beginAtZero: true, ticks: { maxRotation: 0 } },
      y: { grid: { display: false }, ticks: { color: WARNA_TEKS } },
    },
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (c) => " " + ribu(c.parsed.x * 1000) } },
    },
  },
  plugins: [labelBatang],
});

// ---------- pie chart ----------

new Chart(document.getElementById("pieChart"), {
  type: "pie",
  data: {
    labels: kelompok.map((k) => k.nama),
    datasets: [
      {
        data: kelompok.map((k) => k.produk.length),
        backgroundColor: kelompok.map((k) => k.warna),
        borderColor: "#fbecee",
        borderWidth: 3,
      },
    ],
  },
  options: {
    plugins: {
      legend: { display: false }, // legendanya dibuat sendiri di HTML
      tooltip: { callbacks: { label: (c) => ` ${angka(c.parsed)} produk` } },
    },
  },
  plugins: [labelPie],
});

document.getElementById("legendaPie").innerHTML = kelompok
  .map((k, i) => `<li><i style="background:${k.warna}"></i>${k.nama}<b>${angka(persenKategori(i))}%</b></li>`)
  .join("");

// ---------- line chart ----------

new Chart(document.getElementById("lineChart"), {
  type: "line",
  data: {
    labels: rentang.map((r) => r.label),
    // cuma 4 kategori terbesar supaya garisnya tidak numpuk
    datasets: kelompok.slice(0, 4).map((k) => ({
      label: k.nama,
      data: jumlahPerRentang(k.produk),
      borderColor: k.warna,
      backgroundColor: k.warna,
      borderWidth: 2,
      cubicInterpolationMode: "monotone",
      pointRadius: 3,
      pointHoverRadius: 6,
    })),
  },
  options: {
    interaction: { mode: "index", intersect: false },
    scales: {
      x: { title: judulSumbu("Rentang harga (ribu rupiah)"), grid: { display: false }, ticks: { maxRotation: 45 } },
      y: { title: judulSumbu("Jumlah produk"), beginAtZero: true },
    },
    plugins: {
      legend: { align: "start", labels: { usePointStyle: true, pointStyle: "circle", boxHeight: 8, padding: 20 } },
      tooltip: {
        callbacks: {
          title: (c) => `Rp${c[0].label} ribu`,
          label: (c) => ` ${c.dataset.label}: ${c.parsed.y} produk`,
        },
      },
    },
  },
});

// ---------- bar chart kandungan ----------

const kandunganChart = new Chart(document.getElementById("kandunganChart"), {
  type: "bar",
  data: { labels: [], datasets: [{ data: [], backgroundColor: [], maxBarThickness: 16 }] },
  options: {
    indexAxis: "y",
    layout: { padding: { right: 44 } },
    scales: {
      // batas sumbu dibuat tetap supaya antar kategori bisa dibandingkan
      x: { title: judulSumbu("Persentase produk (%)"), min: 0, max: 60, ticks: { stepSize: 10, maxRotation: 0 } },
      y: { grid: { display: false }, ticks: { color: WARNA_TEKS, autoSkip: false } },
    },
    plugins: {
      legend: { display: false },
      labelBatang: { satuan: "%" },
      tooltip: { callbacks: { label: (c) => ` ${angka(c.parsed.x)}% produk` } },
    },
  },
  plugins: [labelBatang],
});

// ---------- ganti kategori ----------

function tampilkanKategori(nama) {
  const semua = nama === "Semua";
  const produk = semua ? dataSkincare : dataSkincare.filter((p) => p.kategori === nama);

  isiTeks("angkaProduk", angka(produk.length));
  isiTeks("angkaMerek", angka(new Set(produk.map((p) => p.merek)).size));
  isiTeks("angkaHarga", ribu(median(produk.map((p) => p.harga))));
  isiTeks("angkaRating", angka(rataRating(produk), 2) + " dari 5");

  // hitung persentase produk yang memakai tiap kandungan, lalu urutkan
  const hasil = KANDUNGAN.map((k) => ({
    nama: k,
    persen: (produk.filter((p) => p.bahan.includes(k)).length / produk.length) * 100,
  })).sort((a, b) => b.persen - a.persen);

  kandunganChart.data.labels = hasil.map((h) => h.nama);
  kandunganChart.data.datasets[0].data = hasil.map((h) => h.persen);
  kandunganChart.data.datasets[0].backgroundColor = warnaBatang(hasil.length);
  kandunganChart.update();
  isiTeks("ketKandungan", `${hasil[0].nama} paling banyak dipakai, lalu ${hasil[1].nama}. Satu produk bisa punya beberapa kandungan.`);
}

const pilihKategori = document.getElementById("pilihKategori");

["Semua", ...KATEGORI.map((k) => k.nama)].forEach((nama) => {
  const tombol = document.createElement("button");
  tombol.type = "button";
  tombol.textContent = nama;
  tombol.addEventListener("click", () => {
    pilihKategori.querySelectorAll("button").forEach((t) => t.setAttribute("aria-pressed", t === tombol));
    tampilkanKategori(nama);
  });
  tombol.setAttribute("aria-pressed", nama === "Semua");
  pilihKategori.append(tombol);
});

isiTeks("totalProduk", angka(dataSkincare.length));
isiTeks("totalMerek", angka(new Set(dataSkincare.map((p) => p.merek)).size));
tampilkanKategori("Semua");

// ---------- tabel ----------

function isiTabel(id, judul, baris) {
  const kepala = judul.map((j) => `<th scope="col">${j}</th>`).join("");
  const isi = baris.map((b) => "<tr>" + b.map((s) => `<td>${s}</td>`).join("") + "</tr>").join("");
  document
    .getElementById(id)
    .insertAdjacentHTML("beforeend", `<thead><tr>${kepala}</tr></thead><tbody>${isi}</tbody>`);
}

isiTabel(
  "tabelKategori",
  ["Kategori", "Jumlah produk", "Porsi", "Harga tengah", "Rata-rata rating"],
  kelompok.map((k, i) => [
    k.nama,
    angka(k.produk.length),
    angka(persenKategori(i)) + "%",
    ribu(k.hargaTengah),
    angka(rataRating(k.produk), 2),
  ])
);

isiTabel(
  "tabelHarga",
  ["Kategori", ...rentang.map((r) => r.label), "500 ke atas"],
  kelompok.map((k) => [
    k.nama,
    ...jumlahPerRentang(k.produk),
    k.produk.filter((p) => p.harga >= 500000).length,
  ])
);

// Font dari Google bisa telat masuk, jadi grafik digambar ulang setelah siap
document.fonts.ready.then(() => Object.values(Chart.instances).forEach((c) => c.update("none")));
