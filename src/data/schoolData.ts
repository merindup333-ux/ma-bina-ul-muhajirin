import type {
  ExtracurricularItem,
  FacilityItem,
  FaqItem,
  FoundationUnit,
  GalleryItem,
  ManagementUnit,
  NewsItem,
  ProgramItem,
} from '../types';

export const SCHOOL_INFO = {
  shortName: 'MA Bina Ul Muhajirin',
  officialName: 'Madrasah Aliyah (MA) Bina Ul Muhajirin',
  registryName: 'MAS Bina Ul Muhajirin',
  foundation: 'Yayasan Islam Bina Ul Muhajirin',
  orientation: "Ahlussunnah wal Jama'ah An-Nahdliyyah",
  motto: 'Belajar dengan Iman, Berprestasi dengan Taqwa.',
  bismillah: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
  npsn: '30410124',
  nsm: '131264090002',
  accreditation: 'B',
  accreditationNote: 'SK Tahun 2024',
  status: 'Swasta',
  principal: 'A. Dzul Fikri Hadi Wijaya, S.Pd.I',
  addressShort: 'Jl. Rawa Pelita, Desa Rawa Mulia, Kec. Babulu, Kab. Penajam Paser Utara',
  addressFull:
    'Jl. Rawa Pelita, RT. 005 / RW. 002, Desa Rawa Mulia, Kecamatan Babulu, Kabupaten Penajam Paser Utara, Provinsi Kalimantan Timur 76285',
  postalCode: '76285',
  phoneDisplay: '+62 813-3498-2856',
  whatsappNumber: '6281334982856',
  email: 'ma.binaulmuhajirin03@gmail.com',
  websiteRef: 'https://binaulmuhajirin.com',
  mapsEmbedUrl:
    'https://www.google.com/maps?q=Desa+Rawa+Mulia,+Kecamatan+Babulu,+Penajam+Paser+Utara,+Kalimantan+Timur&output=embed',
  mapsOpenUrl:
    'https://www.google.com/maps/search/?api=1&query=MA+Bina+Ul+Muhajirin+Rawa+Mulia+Babulu+Penajam+Paser+Utara',
  serviceHours: [
    { day: 'Senin – Kamis', hours: '07.30 – 14.30 WITA' },
    { day: 'Jumat', hours: '07.30 – 11.30 WITA' },
    { day: 'Sabtu', hours: '07.30 – 13.00 WITA' },
    { day: 'Minggu & Hari Besar', hours: 'Tutup (Khusus janji temu asrama)' },
  ],
};

export const VISION_TEXT =
  'Terwujudnya peserta didik yang berakhlakul karimah, cerdas, terampil dan mampu mengamalkan ilmunya di masyarakat.';

export const MISSION_ITEMS = [
  {
    number: '01',
    title: 'Akhlakul Karimah & Nilai Aswaja',
    text: "Menyiapkan peserta didik yang berakhlakul karimah sesuai dengan Al-Qur'an dan Hadis serta berlandaskan faham Ahlussunnah wal Jama'ah An-Nahdliyyah.",
  },
  {
    number: '02',
    title: 'Layanan Pendidikan Profesional',
    text: 'Memberikan pelayanan peserta didik yang profesional, kreatif, dan inovatif dalam suasana belajar yang kondusif serta humanis.',
  },
  {
    number: '03',
    title: 'Keterampilan Sesuai Bakat & Minat',
    text: 'Menjadikan peserta didik yang memiliki keterampilan sesuai dengan bakat dan minat agar siap melanjutkan studi maupun berkarya.',
  },
  {
    number: '04',
    title: 'Semangat Pengabdian Masyarakat',
    text: 'Membekali peserta didik dengan semangat pengabdian agar mampu mengamalkan ilmunya di tengah keluarga dan masyarakat.',
  },
];

export const IDENTITY_ROWS = [
  { label: 'Nama Resmi Madrasah', value: SCHOOL_INFO.officialName },
  { label: 'Nama Terdaftar (Emis/Data Pokok)', value: SCHOOL_INFO.registryName },
  { label: 'NPSN', value: SCHOOL_INFO.npsn },
  { label: 'NSM (Nomor Statistik Madrasah)', value: SCHOOL_INFO.nsm },
  { label: 'Status & Akreditasi', value: `Swasta · Terakreditasi ${SCHOOL_INFO.accreditation} (${SCHOOL_INFO.accreditationNote})` },
  { label: 'Yayasan Penaung', value: SCHOOL_INFO.foundation },
  { label: 'Haluan Keagamaan', value: SCHOOL_INFO.orientation },
  { label: 'Kepala Madrasah', value: SCHOOL_INFO.principal },
  { label: 'Alamat Lengkap', value: SCHOOL_INFO.addressFull },
  { label: 'Telepon / WhatsApp', value: SCHOOL_INFO.phoneDisplay },
  { label: 'Email Resmi', value: SCHOOL_INFO.email },
];

export const PROGRAMS: ProgramItem[] = [
  {
    id: 'kurikulum-formal',
    tag: 'Akademik Formal',
    title: 'Kurikulum Madrasah Aliyah',
    shortDesc:
      'Memadukan kurikulum nasional Kementerian Agama dengan penguatan sains, humaniora, Bahasa Arab, dan Pendidikan Agama Islam.',
    fullDesc:
      'Pembelajaran formal tingkat menengah atas yang membekali peserta didik dengan kompetensi akademik komprehensif sebagai fondasi melanjutkan pendidikan ke perguruan tinggi negeri, swasta, maupun PTKIN. Proses belajar dilaksanakan dengan pendampingan guru yang ramah, kreatif, dan adaptif terhadap perkembangan zaman.',
    highlights: [
      'Kelompok mata pelajaran umum & sains-sosial terpadu',
      'Penguatan Pendidikan Agama Islam & Bahasa Arab',
      'Pembinaan literasi, numerasi, dan persiapan studi lanjut',
      'Asesmen karakter dan pembiasaan ibadah harian',
    ],
    image: '/images/library.jpg',
    schedule: 'Senin – Sabtu · Kegiatan Belajar Formal',
    iconName: 'book',
  },
  {
    id: 'pesantren-tahfidz',
    tag: 'Kepesantrenan',
    title: 'Tahfidzul Qur’an & Kajian Kitab',
    shortDesc:
      'Lingkungan belajar terpadu bersama Pondok Pesantren Bina Ul Muhajirin dengan pembinaan Al-Qur’an, akhlak, dan khazanah kitab salaf.',
    fullDesc:
      'Sebagai bagian dari ekosistem Pondok Pesantren Yayasan Islam Bina Ul Muhajirin, peserta didik mendapatkan kesempatan memperdalam hafalan Al-Qur’an, perbaikan bacaan (tahsin), serta kajian kitab kuning berlandaskan faham Ahlussunnah wal Jama’ah An-Nahdliyyah secara berjenjang dan terarah.',
    highlights: [
      'Halaqah tahsin & setoran Tahfidzul Qur’an',
      'Kajian kitab salaf (fiqih, akhlak, dan aqidah Aswaja)',
      'Pembiasaan shalat berjamaah, dzikir, dan shalawat',
      'Pembentukan kemandirian serta adab santri',
    ],
    image: '/images/tahfidz.jpg',
    schedule: 'Terjadwal Pagi & Sore di Lingkungan Pesantren',
    iconName: 'quran',
  },
  {
    id: 'ma-soft-skill',
    tag: 'Keunggulan Vokasi',
    title: 'Program MA Soft Skill & Digital',
    shortDesc:
      'Membekali siswa keterampilan praktis, literasi teknologi digital, komunikasi publik, dan jiwa kewirausahaan.',
    fullDesc:
      'Mengusung semangat MA Soft Skill, madrasah melengkapi pendidikan teori dengan latihan keterampilan hidup nyata agar lulusan tampil percaya diri, mandiri, cakap memanfaatkan teknologi secara bijak, serta siap terjun ke dunia kerja maupun berwirausaha.',
    highlights: [
      'Literasi komputer, aplikasi perkantoran, dan media digital',
      'Public speaking, kepemimpinan, dan manajemen organisasi',
      'Kewirausahaan dan proyek kolaboratif siswa',
      'Penguatan etos kerja, disiplin, dan kolaborasi tim',
    ],
    image: '/images/computer-lab.jpg',
    schedule: 'Praktik Terstruktur & Kelas Pengembangan Bakat',
    iconName: 'cpu',
  },
  {
    id: 'literasi-perpustakaan',
    tag: 'Budaya Akademik',
    title: 'Literasi, Riset & Perpustakaan',
    shortDesc:
      'Menumbuhkan kebiasaan membaca kritis, diskusi ilmiah, dan kecintaan pada khazanah keilmuan Islam maupun modern.',
    fullDesc:
      'Perpustakaan dan ruang diskusi menjadi jantung budaya akademik MA Bina Ul Muhajirin. Peserta didik didorong aktif membaca buku referensi, berdiskusi dalam kelompok kecil, serta menyusun karya tulis maupun proyek sederhana yang melatih nalar kritis.',
    highlights: [
      'Koleksi buku pelajaran, referensi sains, dan literatur Islam',
      'Ruang baca tenang dengan suasana nyaman',
      'Pendampingan penulisan karya & mading madrasah',
      'Budaya literasi rutin sebelum pembelajaran dimulai',
    ],
    image: '/images/library.jpg',
    schedule: 'Terbuka Setiap Jam Layanan Madrasah',
    iconName: 'library',
  },
];

export const EXTRACURRICULARS: ExtracurricularItem[] = [
  {
    id: 'paskibra',
    name: 'Paskibra & Baris-Berbaris',
    category: 'Kepemimpinan',
    badge: 'Unggulan',
    desc: 'Melatih kedisiplinan, ketangkasan, kepemimpinan lapangan, dan jiwa nasionalisme melalui pembinaan rutin.',
    achievement:
      'Perwakilan siswa terpilih sebagai anggota Paskibra Tingkat Kecamatan Babulu pada HUT RI, termasuk dipercaya sebagai Komandan Pleton (Danton).',
  },
  {
    id: 'mtq-tilawah',
    name: 'MTQ, Tilawah & Tahfidz',
    category: 'Keagamaan',
    badge: 'Pesantren',
    desc: 'Pembinaan seni baca Al-Qur’an, hafalan, serta pemahaman ayat untuk menumbuhkan generasi Qur’ani.',
    achievement:
      'Keikutsertaan aktif santri & peserta didik pada ajang Musabaqah Tilawatil Qur’an (MTQ) tingkat Kabupaten Penajam Paser Utara.',
  },
  {
    id: 'pramuka',
    name: 'Gerakan Pramuka',
    category: 'Kepemimpinan',
    badge: 'Wajib',
    desc: 'Kepanduan yang membangun karakter mandiri, tangguh, peduli sesama, serta keterampilan berkemah dan kerja sama.',
  },
  {
    id: 'osim',
    name: 'OSIM (Organisasi Siswa)',
    category: 'Kepemimpinan',
    badge: 'Organisasi',
    desc: 'Wadah demokrasi siswa untuk merancang kegiatan madrasah, melatih tanggung jawab, dan membangun kepemimpinan.',
  },
  {
    id: 'hadrah',
    name: 'Seni Hadrah & Shalawat',
    category: 'Seni & Olahraga',
    badge: 'Budaya',
    desc: 'Pelestarian seni musik Islami dan tradisi shalawat dalam setiap peringatan Hari Besar Islam dan Hari Santri.',
  },
  {
    id: 'dakwah',
    name: 'Khitabah & Public Speaking',
    category: 'Keagamaan',
    badge: 'Pengabdian',
    desc: 'Latihan ceramah, MC acara keagamaan, dan komunikasi masyarakat agar lulusan siap mengamalkan ilmunya.',
  },
  {
    id: 'digital-media',
    name: 'Keterampilan Digital & Desain',
    category: 'Keterampilan',
    badge: 'MA Soft Skill',
    desc: 'Pengembangan kreativitas pembuatan konten edukasi, publikasi kegiatan madrasah, dan literasi perangkat digital.',
  },
  {
    id: 'olahraga',
    name: 'Olahraga & Kebugaran',
    category: 'Seni & Olahraga',
    badge: 'Minat Bakat',
    desc: 'Kegiatan olahraga bersama untuk menjaga kesehatan jasmani, sportivitas, dan kebersamaan antarsiswa.',
  },
];

export const FACILITIES: FacilityItem[] = [
  {
    id: 'gedung-kelas',
    name: 'Gedung & Ruang Kelas Madrasah',
    category: 'Akademik',
    desc: 'Ruang belajar formal yang bersih, teduh, dan kondusif bagi kegiatan belajar mengajar harian.',
    image: '/images/hero-campus.jpg',
  },
  {
    id: 'perpustakaan',
    name: 'Perpustakaan & Ruang Literasi',
    category: 'Akademik',
    desc: 'Sarana membaca, berdiskusi, dan mengakses buku referensi keagamaan maupun pelajaran umum.',
    image: '/images/library.jpg',
  },
  {
    id: 'lab-keterampilan',
    name: 'Laboratorium Komputer & Soft Skill',
    category: 'Akademik',
    desc: 'Fasilitas praktik literasi digital, asesmen berbasis komputer, dan pembinaan keterampilan siswa.',
    image: '/images/computer-lab.jpg',
  },
  {
    id: 'sarana-ibadah',
    name: 'Sarana Ibadah & Pembinaan Qur’an',
    category: 'Pesantren',
    desc: 'Pusat ibadah berjamaah, kajian kitab, serta halaqah tahfidz terpadu di lingkungan yayasan.',
    image: '/images/mosque-courtyard.jpg',
  },
  {
    id: 'lapangan-upacara',
    name: 'Halaman & Lapangan Kegiatan',
    category: 'Umum',
    desc: 'Ruang terbuka untuk upacara bendera, latihan Paskibra, Pramuka, olahraga, dan acara bersama.',
    image: '/images/paskibra.jpg',
  },
  {
    id: 'asrama-pesantren',
    name: 'Lingkungan Pondok Pesantren',
    category: 'Pesantren',
    desc: 'Dukungan pembinaan akhlak, adab, serta kedisiplinan santri dalam ekosistem yayasan terpadu.',
    image: '/images/tahfidz.jpg',
  },
];

export const FOUNDATION_UNITS: FoundationUnit[] = [
  {
    level: 'Jenjang Dini',
    name: 'RA Bina Ul Muhajirin',
    desc: 'Pendidikan anak usia dini bernuansa Islami untuk menanamkan cinta belajar sejak kecil.',
  },
  {
    level: 'Jenjang Dasar',
    name: 'MIT-NU Bina Ul Muhajirin',
    desc: 'Madrasah Ibtidaiyah Terpadu-NU sebagai fondasi literasi, numerasi, dan adab.',
  },
  {
    level: 'Jenjang Menengah',
    name: 'MTs Bina Ul Muhajirin',
    desc: 'Penguatan ilmu pengetahuan umum, bahasa, dan pembinaan keagamaan remaja.',
  },
  {
    level: 'Jenjang Atas',
    name: 'MA Bina Ul Muhajirin',
    desc: 'Madrasah Aliyah terakreditasi B dengan integrasi pesantren dan MA Soft Skill.',
    current: true,
  },
  {
    level: 'Non-Formal',
    name: 'Pondok Pesantren & Tahfidz',
    desc: 'Pembinaan Al-Qur’an, kajian kitab salaf, serta penguatan karakter Aswaja.',
  },
];

export const MANAGEMENT_UNITS: ManagementUnit[] = [
  {
    role: 'Kepala Madrasah',
    person: SCHOOL_INFO.principal,
    focus: 'Memimpin penyelenggaraan pendidikan, penguatan visi-misi, dan mutu kelembagaan.',
    verified: true,
  },
  {
    role: 'Bidang Kurikulum & Akademik',
    focus: 'Mengelola struktur pembelajaran formal Kemenag, evaluasi belajar, dan inovasi kelas.',
  },
  {
    role: 'Bidang Kesiswaan & Karakter',
    focus: 'Membina OSIM, Pramuka, Paskibra, disiplin positif, serta layanan bakat dan minat.',
  },
  {
    role: 'Koordinator Pesantren & Tahfidz',
    focus: 'Menyelaraskan program kajian kitab, tahfidzul Qur’an, dan pembiasaan ibadah santri.',
  },
  {
    role: 'Program MA Soft Skill',
    focus: 'Merancang pelatihan keterampilan praktis, digital, kewirausahaan, dan kesiapan karier.',
  },
  {
    role: 'Tata Usaha & Layanan PPDB',
    focus: 'Melayani administrasi akademik, informasi wali murid, dan pendaftaran peserta didik baru.',
  },
];

export const NEWS_ITEMS: NewsItem[] = [
  {
    id: 'paskibra-babulu',
    title: 'Siswa MA Bina Ul Muhajirin Terpilih Menjadi Anggota & Danton Paskibra Kecamatan Babulu',
    category: 'Prestasi',
    date: 'Dokumentasi Kegiatan',
    readTime: '3 menit baca',
    featured: true,
    image: '/images/paskibra.jpg',
    excerpt:
      'Kedisiplinan dan semangat juang perwakilan siswa kembali mengharumkan nama madrasah dalam tugas pengibaran bendera peringatan HUT RI tingkat Kecamatan Babulu.',
    content: [
      'Perwakilan peserta didik Madrasah Aliyah (MA) Bina Ul Muhajirin berhasil mengemban amanah membanggakan sebagai anggota Pasukan Pengibar Bendera (Paskibra) pada peringatan Hari Ulang Tahun Kemerdekaan Republik Indonesia tingkat Kecamatan Babulu, Kabupaten Penajam Paser Utara.',
      'Lebih membanggakan lagi, salah satu siswa MA Bina Ul Muhajirin dipercaya memegang peran penting sebagai Komandan Pleton (Danton) berkat konsistensi latihan, ketegasan sikap, serta kepemimpinan yang baik selama masa pemusatan latihan.',
      'Pencapaian ini mencerminkan komitmen madrasah dalam menumbuhkan keseimbangan antara penguatan iman-taqwa, kecakapan akademik, serta jiwa nasionalisme dan kedisiplinan pemuda.',
    ],
  },
  {
    id: 'mtq-kabupaten-ppu',
    title: 'Semangat Qur’ani Santri Bina Ul Muhajirin pada Ajang MTQ Tingkat Kabupaten PPU',
    category: 'Prestasi',
    date: 'Dokumentasi Kegiatan',
    readTime: '2 menit baca',
    image: '/images/tahfidz.jpg',
    excerpt:
      'Melalui ekosistem pondok pesantren dan madrasah, peserta didik aktif berpartisipasi dalam Musabaqah Tilawatil Qur’an tingkat Kabupaten Penajam Paser Utara.',
    content: [
      'Pembinaan Al-Qur’an menjadi salah satu pilar utama di bawah naungan Yayasan Islam Bina Ul Muhajirin. Melalui kegiatan halaqah, tahsin, dan tahfidz harian, siswa dilatih untuk akrab dan mencintai Al-Qur’an.',
      'Partisipasi aktif dalam ajang Musabaqah Tilawatil Qur’an (MTQ) tingkat Kabupaten Penajam Paser Utara menjadi ruang berharga untuk mengasah mental, memperdalam penguasaan ilmu Al-Qur’an, serta mempererat silaturahmi antargenerasi Qur’ani.',
      'Madrasah terus mendorong lahirnya kader-kader yang tidak hanya fasih membaca, tetapi juga mampu mengamalkan nilai Al-Qur’an dalam kehidupan bermasyarakat.',
    ],
  },
  {
    id: 'penguatan-ma-soft-skill',
    title: 'Penguatan Program MA Soft Skill untuk Kemandirian & Kesiapan Masa Depan Siswa',
    category: 'Berita',
    date: 'Program Unggulan',
    readTime: '3 menit baca',
    image: '/images/computer-lab.jpg',
    excerpt:
      'Menjawab tantangan zaman, MA Bina Ul Muhajirin memadukan pendidikan agama dengan kecakapan digital, komunikasi, dan kewirausahaan praktis.',
    content: [
      'Sebagai lembaga pendidikan tingkat menengah atas berbasis pesantren, MA Bina Ul Muhajirin memahami pentingnya keseimbangan antara fondasi spiritual dan kesiapan keterampilan abad ke-21.',
      'Program MA Soft Skill dirancang agar peserta didik memiliki keahlian praktis sesuai bakat dan minatnya—mulai dari literasi komputer, keterampilan komunikasi publik, kepemimpinan organisasi, hingga pembekalan jiwa kewirausahaan.',
      'Dengan bekal tersebut, lulusan diharapkan percaya diri untuk melanjutkan ke jenjang perguruan tinggi maupun langsung berkarya dan memberi manfaat bagi masyarakat.',
    ],
  },
  {
    id: 'hari-santri-nasional',
    title: 'Peringatan Hari Santri Nasional: Meneguhkan Khidmat, Ilmu, dan Akhlak Mulia',
    category: 'Agenda',
    date: 'Agenda Tahunan',
    readTime: '2 menit baca',
    image: '/images/mosque-courtyard.jpg',
    excerpt:
      'Keluarga besar Yayasan Islam Bina Ul Muhajirin menyelenggarakan rangkaian apel, doa bersama, dan kegiatan keagamaan dalam rangka Hari Santri.',
    content: [
      'Setiap tahunnya, keluarga besar MA Bina Ul Muhajirin bersama seluruh unit pendidikan di bawah Yayasan Islam Bina Ul Muhajirin turut memeriahkan peringatan Hari Santri Nasional.',
      'Momentum ini menjadi pengingat bagi seluruh peserta didik untuk meneladani semangat keilmuan, kerendahan hati, serta kecintaan tanah air sebagaimana diwariskan para ulama Ahlussunnah wal Jama’ah.',
      'Rangkaian kegiatan diisi dengan apel bersama, lantunan shalawat, pembacaan doa, serta berbagai lomba edukatif yang membangun kekompakan antarsiswa.',
    ],
  },
  {
    id: 'informasi-ppdb',
    title: 'Informasi Penerimaan Peserta Didik Baru (PPDB) MA Bina Ul Muhajirin',
    category: 'Pengumuman',
    date: 'Info Pendaftaran',
    readTime: '2 menit baca',
    image: '/images/hero-campus.jpg',
    excerpt:
      'Pendaftaran calon peserta didik baru lulusan MTs/SMP sederajat dapat diajukan secara daring melalui formulir PPDB atau langsung di sekretariat madrasah.',
    content: [
      'MA Bina Ul Muhajirin membuka kesempatan seluas-luasnya bagi lulusan MTs, SMP, maupun sederajat untuk bergabung dalam lingkungan pendidikan yang religius, kreatif, dan berprestasi.',
      'Calon peserta didik dapat memilih layanan belajar reguler (non-mukim) maupun terintegrasi dengan Pondok Pesantren Bina Ul Muhajirin (mukim).',
      'Untuk kemudahan informasi jadwal gelombang, rincian berkas, dan konsultasi pendaftaran, silakan mengisi formulir PPDB Online pada website ini atau menghubungi panitia melalui WhatsApp resmi di +62 813-3498-2856.',
    ],
    isIllustrative: true,
  },
  {
    id: 'budaya-literasi-library',
    title: 'Menumbuhkan Budaya Baca dan Diskusi Ilmiah di Ruang Literasi Madrasah',
    category: 'Berita',
    date: 'Kehidupan Kampus',
    readTime: '2 menit baca',
    image: '/images/library.jpg',
    excerpt:
      'Pemanfaatan perpustakaan yang nyaman mendorong siswa gemar membaca referensi pelajaran umum maupun literatur keislaman.',
    content: [
      'Kebiasaan membaca merupakan gerbang utama terwujudnya peserta didik yang cerdas dan berwawasan luas. MA Bina Ul Muhajirin senantiasa mendorong pemanfaatan ruang baca secara aktif di sela jam pembelajaran.',
      'Melalui sesi diskusi kelompok dan pendampingan tugas literasi, siswa belajar menyampaikan gagasan secara runtut, santun, dan berbasis sumber terpercaya.',
      'Sinergi antara budaya baca ilmiah dan adab mencari ilmu ala pesantren menjadi ciri khas pembelajaran di lingkungan Bina Ul Muhajirin.',
    ],
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'g1',
    title: 'Lingkungan Madrasah yang Asri',
    caption: 'Suasana halaman dan gedung pendidikan bernuansa hijau, tenang, dan nyaman untuk kegiatan belajar mengajar.',
    category: 'Kampus',
    image: '/images/hero-campus.jpg',
    tall: true,
  },
  {
    id: 'g2',
    title: 'Pembinaan Pasukan Paskibra',
    caption: 'Latihan kedisiplinan dan kepemimpinan baris-berbaris peserta didik di halaman madrasah.',
    category: 'Kegiatan',
    image: '/images/paskibra.jpg',
  },
  {
    id: 'g3',
    title: 'Ruang Literasi & Perpustakaan',
    caption: 'Aktivitas membaca dan diskusi kelompok siswa dalam suasana ruang literasi yang teduh dan modern.',
    category: 'Akademik',
    image: '/images/library.jpg',
  },
  {
    id: 'g4',
    title: 'Halaqah & Kajian Al-Qur’an',
    caption: 'Nuansa pembinaan keagamaan dan tadarus Al-Qur’an dalam ekosistem Pondok Pesantren Bina Ul Muhajirin.',
    category: 'Pesantren',
    image: '/images/tahfidz.jpg',
    tall: true,
  },
  {
    id: 'g5',
    title: 'Laboratorium Digital & Soft Skill',
    caption: 'Kolaborasi peserta didik mengasah kecakapan teknologi informasi pada program MA Soft Skill.',
    category: 'Akademik',
    image: '/images/computer-lab.jpg',
  },
  {
    id: 'g6',
    title: 'Serambi Masjid & Kawasan Pesantren',
    caption: 'Arsitektur hangat dan teduh yang menunjang ketenangan ibadah serta pembinaan akhlakul karimah.',
    category: 'Pesantren',
    image: '/images/mosque-courtyard.jpg',
  },
];

export const PPDB_STEPS = [
  {
    step: '01',
    title: 'Isi Formulir Online',
    desc: 'Lengkapi biodata calon peserta didik dan orang tua/wali melalui formulir PPDB pada halaman ini atau langsung di sekretariat.',
  },
  {
    step: '02',
    title: 'Konfirmasi Panitia',
    desc: 'Kirim ringkasan nomor pendaftaran ke WhatsApp Panitia PPDB untuk verifikasi awal dan informasi jadwal layanan.',
  },
  {
    step: '03',
    title: 'Penyerahan Berkas',
    desc: 'Serahkan berkas persyaratan fisik di sekretariat Jl. Rawa Pelita, Desa Rawa Mulia, Babulu pada jam kerja.',
  },
  {
    step: '04',
    title: 'Daftar Ulang & Orientasi',
    desc: 'Setelah dinyatakan diterima, peserta didik mengikuti daftar ulang dan pengenalan lingkungan madrasah/pesantren.',
  },
];

export const PPDB_REQUIREMENTS = [
  'Fotokopi Ijazah / Surat Keterangan Lulus (SKL) MTs / SMP sederajat',
  'Fotokopi Kartu Keluarga (KK) dan Akta Kelahiran',
  'Fotokopi KTP Orang Tua / Wali murid',
  'Nomor Induk Siswa Nasional (NISN) aktif',
  'Pas foto terbaru berwarna ukuran 3×4 (latar menyesuaikan ketentuan panitia)',
  'Fotokopi Kartu Indonesia Pintar (KIP) / PKH (jika memiliki)',
];

export const PPDB_FAQS: FaqItem[] = [
  {
    question: 'Apakah siswa MA Bina Ul Muhajirin wajib tinggal di pondok pesantren?',
    answer:
      'Tidak wajib. Calon peserta didik dapat memilih jalur Non-Mukim (pulang pergi) maupun jalur Mukim (terintegrasi dengan asrama Pondok Pesantren Bina Ul Muhajirin). Keduanya tetap memperoleh pembinaan akhlak dan keagamaan di madrasah.',
  },
  {
    question: 'Apakah ijazah MA Bina Ul Muhajirin diakui untuk kuliah atau melamar kerja?',
    answer:
      'Ya. MA Bina Ul Muhajirin terdaftar resmi dengan NPSN 30410124, NSM 131264090002, serta Terakreditasi B (SK Tahun 2024). Ijazah diakui secara nasional untuk melanjutkan ke PTN, PTS, PTKIN, maupun dunia kerja.',
  },
  {
    question: 'Bagaimana cara mengetahui jadwal gelombang dan rincian biaya pendaftaran?',
    answer:
      'Jadwal gelombang dan rincian administrasi terbaru dikonfirmasi langsung oleh panitia PPDB agar informasi selalu akurat. Anda dapat menghubungi WhatsApp resmi +62 813-3498-2856 atau mengunjungi sekretariat di Jl. Rawa Pelita, Desa Rawa Mulia, Kec. Babulu.',
  },
  {
    question: 'Apa saja keunggulan Program MA Soft Skill di madrasah ini?',
    answer:
      'Program MA Soft Skill membekali siswa dengan keterampilan tambahan di luar teori kelas, seperti literasi komputer dan digital, public speaking, kepemimpinan organisasi (OSIM/Pramuka/Paskibra), serta dasar kewirausahaan agar lulusan lebih mandiri dan siap masa depan.',
  },
  {
    question: 'Di mana lokasi tepat MA Bina Ul Muhajirin?',
    answer:
      'Berlokasi di Jl. Rawa Pelita, RT. 005 / RW. 002, Desa Rawa Mulia, Kecamatan Babulu, Kabupaten Penajam Paser Utara, Provinsi Kalimantan Timur 76285.',
  },
];
