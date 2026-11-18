export const companyImages = {
  hero: "https://images.unsplash.com/photo-1738317556117-fcdc31618592?auto=format&fit=crop&w=2200&q=85",
  greenhouse: "https://images.unsplash.com/photo-1774802036115-ce4c6415c88e?auto=format&fit=crop&w=1400&q=85",
  farmer: "https://images.unsplash.com/photo-1761839257946-4616bcfafec7?auto=format&fit=crop&w=1400&q=85",
  melon: "https://images.unsplash.com/photo-1688149656945-09cffc13214a?auto=format&fit=crop&w=1200&q=85",
  produce: "https://images.unsplash.com/photo-1720240123681-87b082d7d627?auto=format&fit=crop&w=1400&q=85",
  melonCut: "https://images.unsplash.com/photo-1646992049387-df88d5b8b638?auto=format&fit=crop&w=1200&q=85",
  plants: "https://images.unsplash.com/photo-1497250681960-ef046c08a56e?auto=format&fit=crop&w=1200&q=85",
} as const;

export const facilities = [
  {
    name: "Greenhouse Tohudan",
    focus: "Pembenihan dan pembesaran varietas melon",
    description: "Fasilitas budidaya yang menjadi bagian dari proses pengembangan dan pemeliharaan tanaman melon Farmhill.",
    image: companyImages.greenhouse,
    tag: "Fasilitas produksi",
  },
  {
    name: "Greenhouse Sawahan",
    focus: "Budidaya dengan sistem irigasi terkontrol",
    description: "Area produksi yang menitikberatkan pada pengelolaan nutrisi dan kebutuhan air tanaman secara terukur.",
    image: companyImages.farmer,
    tag: "Budidaya",
  },
  {
    name: "Greenhouse Colomadu",
    focus: "Pengembangan varietas dan pengamatan tanaman",
    description: "Fasilitas untuk mendukung pengamatan pertumbuhan, evaluasi varietas, dan pengendalian lingkungan tanam.",
    image: companyImages.plants,
    tag: "Pengembangan",
  },
];

export const products = [
  {
    name: "Melon Golden",
    description: "Daging renyah dengan aroma khas dan rasa manis yang merata.",
    image: companyImages.melon,
    segments: ["Modern trade", "Distributor"],
  },
  {
    name: "Melon Sweet Net",
    description: "Kulit bertekstur jaring dengan daging lembut dan rasa segar.",
    image: companyImages.melonCut,
    segments: ["Ritel", "Distributor"],
  },
  {
    name: "Melon Inthanon",
    description: "Varietas premium dengan daging tebal dan karakter rasa manis.",
    image: companyImages.produce,
    segments: ["HORECA", "Modern trade"],
  },
  {
    name: "Melon Honey Globe",
    description: "Bentuk bulat dengan karakter rasa madu yang lembut.",
    image: companyImages.melon,
    segments: ["Distributor", "Pasar tradisional"],
  },
];

export const companyValues = [
  {
    title: "Konsisten",
    description: "Menjaga proses budidaya dan standar mutu pada setiap tahapan produksi.",
    icon: "check",
  },
  {
    title: "Transparan",
    description: "Mengutamakan proses yang dapat dipantau dari pembibitan hingga distribusi.",
    icon: "eye",
  },
  {
    title: "Berkelanjutan",
    description: "Mendorong praktik budidaya yang memperhatikan efisiensi sumber daya.",
    icon: "sprout",
  },
  {
    title: "Kolaboratif",
    description: "Membangun kerja sama dengan mitra, komunitas, dan pelaku usaha.",
    icon: "users",
  },
];

export const articleCategories = ["Semua", "Budidaya", "Panen & Pascapanen", "Kemitraan"];

export const articles = [
  {
    slug: "mengenal-budidaya-melon-hidroponik",
    category: "Budidaya",
    title: "Mengenal proses budidaya melon hidroponik di greenhouse",
    excerpt: "Mengenal tahapan budidaya melon, mulai dari pembibitan, perawatan tanaman, pengelolaan nutrisi, hingga persiapan panen.",
    image: companyImages.greenhouse,
    date: "Artikel contoh",
    readTime: "4 menit baca",
    body: [
      "Budidaya melon di dalam greenhouse memungkinkan proses pertumbuhan tanaman diamati dan dikelola secara lebih terukur. Lingkungan tanam, kebutuhan air, serta nutrisi menjadi beberapa aspek yang perlu diperhatikan sepanjang siklus budidaya.",
      "Tahapan budidaya umumnya dimulai dari pemilihan benih dan pembibitan, dilanjutkan dengan pemindahan tanaman, pemeliharaan, pengamatan buah, hingga persiapan panen. Setiap tahapan membutuhkan pencatatan agar evaluasi siklus berikutnya dapat dilakukan dengan baik.",
      "Artikel ini merupakan materi contoh untuk prototipe website. Detail praktik dan dokumentasi resmi perlu disesuaikan dengan standar operasional PT Kebun Bumi Lestari."
    ],
  },
  {
    slug: "standar-grading-melon",
    category: "Panen & Pascapanen",
    title: "Mengapa proses grading penting sebelum melon didistribusikan?",
    excerpt: "Grading membantu mengelompokkan hasil panen berdasarkan karakteristik buah dan kebutuhan saluran distribusi.",
    image: companyImages.melon,
    date: "Artikel contoh",
    readTime: "3 menit baca",
    body: [
      "Grading merupakan salah satu tahapan pascapanen untuk mengelompokkan buah berdasarkan kriteria mutu yang telah ditentukan. Kriteria tersebut dapat mencakup ukuran, bobot, kondisi kulit, bentuk, dan karakteristik lain sesuai standar perusahaan.",
      "Pengelompokan yang konsisten membantu proses penanganan produk dan komunikasi spesifikasi dengan buyer. Standar grading sebaiknya terdokumentasi dan diterapkan secara konsisten.",
      "Artikel ini merupakan materi contoh. Kriteria grading final perlu mengikuti standar resmi perusahaan."
    ],
  },
  {
    slug: "greenhouse-dan-kualitas-panen",
    category: "Budidaya",
    title: "Peran pengelolaan greenhouse dalam menjaga kualitas panen",
    excerpt: "Pengamatan lingkungan tanam dan pencatatan budidaya menjadi bagian penting dari pengelolaan greenhouse.",
    image: companyImages.farmer,
    date: "Artikel contoh",
    readTime: "4 menit baca",
    body: [
      "Greenhouse menyediakan lingkungan budidaya yang lebih terlindungi dibandingkan lahan terbuka. Pengelolaannya tetap membutuhkan pemantauan suhu, kelembapan, sirkulasi udara, air, dan nutrisi.",
      "Catatan harian membantu tim memahami perubahan kondisi tanaman dan mengambil tindakan yang sesuai. Evaluasi rutin juga dapat menjadi dasar perbaikan pada siklus tanam berikutnya.",
      "Artikel ini merupakan materi contoh untuk prototipe website."
    ],
  },
  {
    slug: "kolaborasi-rantai-pasok-segar",
    category: "Kemitraan",
    title: "Membangun kolaborasi dalam rantai pasok produk segar",
    excerpt: "Kolaborasi antara produsen, distributor, ritel, dan pelaku HORECA membantu menyelaraskan kebutuhan produk.",
    image: companyImages.produce,
    date: "Artikel contoh",
    readTime: "3 menit baca",
    body: [
      "Rantai pasok produk segar melibatkan banyak pihak dengan kebutuhan yang berbeda. Komunikasi mengenai spesifikasi, volume, jadwal, dan penanganan produk membantu setiap pihak menyusun perencanaan.",
      "Kemitraan yang baik dibangun melalui kejelasan informasi, konsistensi mutu, serta evaluasi bersama. Kebutuhan setiap buyer dapat dibahas agar penanganan produk sesuai dengan tujuan distribusi.",
      "Artikel ini merupakan materi contoh untuk prototipe website."
    ],
  },
  {
    slug: "menjaga-kualitas-buah-setelah-panen",
    category: "Panen & Pascapanen",
    title: "Hal yang perlu diperhatikan dalam penanganan buah setelah panen",
    excerpt: "Penanganan yang tepat membantu menjaga kondisi produk selama proses sortasi, penyimpanan, dan pengiriman.",
    image: companyImages.melonCut,
    date: "Artikel contoh",
    readTime: "3 menit baca",
    body: [
      "Penanganan pascapanen dimulai sejak buah dipetik. Proses pemindahan, sortasi, pengemasan, dan penyimpanan perlu dilakukan dengan memperhatikan kondisi fisik produk.",
      "Prosedur yang terstandar membantu mengurangi risiko kerusakan selama distribusi. Penyesuaian penanganan dilakukan berdasarkan karakter produk dan kebutuhan saluran penjualan.",
      "Artikel ini merupakan materi contoh untuk prototipe website."
    ],
  },
  {
    slug: "belajar-hidroponik-dari-greenhouse",
    category: "Kemitraan",
    title: "Belajar hidroponik melalui pengamatan langsung di greenhouse",
    excerpt: "Pengalaman lapangan dapat membantu peserta memahami proses budidaya dan pengelolaan tanaman.",
    image: companyImages.plants,
    date: "Artikel contoh",
    readTime: "3 menit baca",
    body: [
      "Pembelajaran budidaya akan lebih mudah dipahami ketika konsep dan praktik lapangan saling melengkapi. Pengamatan langsung membantu peserta mengenali tahapan pertumbuhan dan kebutuhan tanaman.",
      "Materi pembelajaran dapat mencakup pengenalan sistem tanam, nutrisi, irigasi, pemeliharaan, dan penanganan hasil panen.",
      "Artikel ini merupakan materi contoh. Informasi mengenai program kunjungan dan pelatihan resmi perlu dikonfirmasi kepada perusahaan."
    ],
  },
];

export const contactEmail = "halo@thefarmhill.co.id";
