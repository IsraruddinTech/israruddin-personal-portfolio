import {
  cigapProject,
  codepathProject,
  mangaToonProject,
  momoBitesProject,
} from './projects';

export interface ProjectScreenshotSlot {
  id: string;
  label: string;
  src: string;
  expectedPath: string;
  fit?: 'cover' | 'contain';
  frameBg?: string;
}

export interface ProjectMascotConfig {
  name: string;
  role: string;
  src: string;
  expectedPath: string;
  position: 'bottom-right' | 'bottom-left' | 'top-right';
  assetKind?: 'mascot' | 'brand';
  cardTone?: 'auto' | 'cream' | 'warm';
  thumbnailBg?: 'cream' | 'white';
  compactAssetCard?: boolean;
  filename?: string;
  previewTitle?: string;
  hideFilename?: boolean;
}

export interface ProjectContributionGroup {
  area: 'Frontend' | 'Backend' | 'Database' | 'UI/UX' | 'Workflow & Sistem';
  items: string[];
}

export interface ProjectProcessStep {
  step: string;
  title: string;
  description: string;
  status: 'completed' | 'in-progress' | 'pending';
}

export interface ProjectReflection {
  challenges: string[];
  solutionsApplied: string[];
  learnings: string[];
}

export interface ShowcaseProject {
  id: string;
  caseCode: string;
  index: string;
  name: string;
  category: string;
  classificationLabel: string;
  tagline: string;
  description: string | null;
  descriptionPlaceholderNote?: string;
  projectType?: string;
  role: string;
  period?: string;
  status: 'Development' | 'Completed' | 'Deployed';
  deploymentStatus: 'live' | 'pending';
  problem: string;
  solution: string;
  responsibilities: string[];
  contributions: ProjectContributionGroup[];
  features: string[];
  technologies: string[];
  technicalHighlights: string[];
  developmentProcess: ProjectProcessStep[];
  reflection: ProjectReflection;
  yearLabel: string | null;
  /**
   * Bespoke editorial palette per case file so every project owns its distinct visual identity.
   */
  theme: {
    sectionBg: string;
    sectionText: string;
    mutedText: string;
    surfaceBg: string;
    borderColor: string;
    accentBg: string;
    accentText: string;
    mascotGlow: string;
    isDark: boolean;
  };
  screenshots: ProjectScreenshotSlot[];
  mascot: ProjectMascotConfig;
  /**
   * Centralized verified external links. Keep null when deployment or repository URL is unverified.
   */
  links: {
    liveDemo: string | null;
    github: string | null;
  };
  /**
   * Legacy aliases kept in sync with links for compatibility.
   */
  liveUrl: string | null;
  sourceUrl: string | null;
}

export interface ProjectLinkConfig {
  id: 'codepath' | 'momobites' | 'mangatoon' | 'cigap';
  title: string;
  liveDemo: string | null;
  github: string;
  deploymentStatus: 'live' | 'pending';
}

export const projectLinks: Record<ProjectLinkConfig['id'], ProjectLinkConfig> = {
  codepath: {
    id: 'codepath',
    title: 'CodePath',
    liveDemo: 'https://codepath-platform-five.vercel.app',
    github: 'https://github.com/IsraruddinTech/codepath-platform',
    deploymentStatus: 'live',
  },
  momobites: {
    id: 'momobites',
    title: 'MomoBites',
    liveDemo: 'https://momobites-platform.vercel.app',
    github: 'https://github.com/IsraruddinTech/momobites-platform',
    deploymentStatus: 'live',
  },
  mangatoon: {
    id: 'mangatoon',
    title: 'MangaToon',
    liveDemo: 'https://mangatoon-platform.vercel.app',
    github: 'https://github.com/IsraruddinTech/mangatoon-platform',
    deploymentStatus: 'live',
  },
  cigap: {
    id: 'cigap',
    title: 'CIGAP',
    liveDemo: 'https://lapor-warga-cigap-ciputat.vercel.app',
    github: 'https://github.com/IsraruddinTech/lapor-warga-cigap-ciputat',
    deploymentStatus: 'live',
  },
};

export interface GalleryPhotoSlot {
  id: string;
  evidenceCode: string;
  title: string;
  caption: string;
  category: string;
  src: string;
  expectedPath: string;
  aspectClass: string;
  frameStyle: 'editorial' | 'arch' | 'cut' | 'square';
  fit?: 'cover' | 'contain';
  badgeTag?: string;
  naturalHeightInRow?: boolean;
}

export interface SocialChannel {
  id: 'github' | 'instagram' | 'linkedin' | 'email';
  label: string;
  handle: string;
  href: string | null;
}

export const portfolioData = {
  brand: {
    wordmark: 'ISRARUDDIN',
    caseNumber: 'ISR-001',
    name: 'Israruddin',
    conceptTitle: 'THE DIGITAL CRIME SCENE — CASE ISR-001',
    tagline: 'Every project has a story. Every solution leaves evidence.',
    caption: 'CLASSIFICATION: CREATIVE DEVELOPER',
  },

  intro: {
    header: 'RESTRICTED AREA',
    division: 'DIGITAL INVESTIGATION DIVISION',
    fileAccess: 'FILE ACCESS: ISR-001',
    subject: 'SUBJECT: ISRARUDDIN',
    status: 'STATUS: ACCESS GRANTED',
  },

  hero: {
    headlineLine1: 'THIS IS NOT JUST ANOTHER PORTFOLIO.',
    headlineLine2: "IT'S MY STORY IN CODE.",
    name: 'ISRARUDDIN',
    description:
      'An Information Systems student, web developer, and digital product builder who enjoys turning ideas into meaningful digital experiences.',
    metadata: {
      subject: 'SUBJECT: ISRARUDDIN',
      classification: 'CLASSIFICATION: CREATIVE DEVELOPER',
      status: 'CURRENT STATUS: BUILDING SOMETHING NEW',
    },
    identities: [
      'Information Systems Student',
      'Web Developer',
      'Digital Product Builder',
      'Indonesia',
    ],
    primaryCta: 'Explore Evidence',
    secondaryCta: 'Contact Me',
    portrait: {
      src: '/assets/profile/israruddin-main.webp',
      expectedPath: 'public/assets/profile/israruddin-main.webp',
      alt: 'Portrait of Israruddin wearing a black formal suit in an office meeting room',
    },
  },

  about: {
    sectionNumber: '01',
    heading: 'SUBJECT PROFILE',
    stampText: 'PERSONAL PROFILE',
    leadStatement:
      'Perjalanan saya di dunia teknologi berawal dari rasa penasaran terhadap bagaimana website, aplikasi, dan sistem digital bekerja.',
    narrative: [
      'Sejak menempuh pendidikan di SMK Letris Indonesia 2 hingga melanjutkan studi Sistem Informasi di UIN Syarif Hidayatullah Jakarta, ketertarikan saya terhadap dunia teknologi terus berkembang. Saya senang mempelajari bagaimana teknologi dapat menjawab berbagai permasalahan nyata melalui solusi digital yang fungsional, intuitif, dan bermanfaat.',
      'Bagi saya, membangun sebuah produk digital bukan sekadar menulis kode, tetapi juga memahami kebutuhan pengguna dan menerjemahkan ide menjadi solusi yang tepat. Saya menikmati setiap prosesnya, mulai dari merancang antarmuka, mengembangkan frontend interaktif, membangun sistem backend, mengelola database, hingga mengimplementasikan produk digital agar dapat digunakan secara nyata.',
    ],
    dossierFields: [
      { label: 'Name', value: 'Israruddin' },
      { label: 'Field', value: 'Information Systems' },
      { label: 'Identity', value: 'Web Developer' },
      { label: 'Location', value: 'Indonesia' },
      {
        label: 'Interests',
        value: 'Technology, Web Development, Digital Product Design',
      },
    ],
    secondaryPortrait: {
      src: '/assets/profile/israruddin-professional.webp',
      expectedPath: 'public/assets/profile/israruddin-professional.webp',
      alt: 'Formal portrait of Israruddin wearing a black suit, white shirt, and black tie',
    },
  },

  /**
   * EVIDENCE ARCHIVE — Each case file owns a unique visual identity, real screenshot slots,
   * and original mascot PNG foreground slot.
   */
  projects: [
    {
      id: 'codepath',
      caseCode: 'CASE 001',
      index: '01',
      name: 'CodePath',
      category: 'Educational Coding Platform',
      classificationLabel: 'DIGITAL PRODUCT',
      tagline: 'Cozy interactive coding space built for beginners.',
      description:
        'Platform pembelajaran coding untuk pemula dengan pengalaman belajar interaktif, materi pemrograman, playground, dan gamification.',
      role: 'Full-Stack Web Developer',
      status: 'Deployed',
      deploymentStatus: projectLinks.codepath.deploymentStatus,
      problem:
        'Pemula yang baru mempelajari pemrograman sering menghadapi materi teknis yang terlalu padat, alur belajar yang tidak terstruktur, serta kurangnya ruang praktik langsung yang membuat proses awal belajar terasa berat dan mudah terhenti.',
      solution:
        'CodePath menyusun pengalaman belajar coding yang tenang dan terarah melalui jalur belajar bertahap, materi dasar pemrograman, interactive coding playground, learning dashboard, sistem gamification, serta kehadiran karakter capybara Rara yang membantu membangun suasana belajar lebih ramah.',
      responsibilities: [
        'Mengembangkan antarmuka pembelajaran responsif menggunakan React, TypeScript, dan Tailwind CSS.',
        'Membangun halaman utama, jalur belajar, Learning Dashboard, dan Interactive Coding Playground.',
        'Mengimplementasikan alur autentikasi pengguna, fitur gamification, dan pengelolaan konten Admin CMS.',
        'Mengembangkan integrasi layanan backend berbasis Node.js dan Express.js.',
        'Merancang interaksi dan presentasi karakter Rara agar pengalaman belajar pemula terasa lebih personal.',
      ],
      contributions: [
        {
          area: 'Frontend',
          items: [
            'Membangun arsitektur komponen React dan TypeScript untuk halaman Beranda, Jalur Belajar, Coding Playground, dan Learning Dashboard.',
            'Menyusun tata letak responsif dengan Tailwind CSS serta interaksi sapaan karakter Rara.',
          ],
        },
        {
          area: 'Backend',
          items: [
            'Mengembangkan API dan logika server menggunakan Node.js dan Express.js untuk autentikasi, penyajian materi, serta fitur Admin CMS.',
            'Menghubungkan alur pencatatan progres belajar dan elemen gamification antara client dan server.',
          ],
        },
        {
          area: 'UI/UX',
          items: [
            'Merancang alur belajar pemula yang bertahap dengan hierarki visual yang ringan dipindai.',
            'Mengintegrasikan karakter asli Rara sebagai elemen pemandu untuk menjaga suasana belajar tetap tenang.',
          ],
        },
      ],
      features: [
        'Learning Dashboard',
        'Coding Materials',
        'Interactive Playground',
        'Authentication',
        'Gamification',
        'Admin CMS',
      ],
      technologies: ['React', 'TypeScript', 'JavaScript', 'Node.js', 'Express.js', 'Tailwind CSS'],
      technicalHighlights: [
        'Arsitektur frontend berbasis komponen dengan React, TypeScript, dan Tailwind CSS.',
        'Interactive Coding Playground dan peta jalur belajar terstruktur bagi pemula.',
        'Integrasi backend REST API menggunakan Node.js dan Express.js.',
        'Sistem autentikasi pengguna, Learning Dashboard, dan mekanisme gamification.',
        'Modul Admin CMS untuk pengelolaan materi serta interaksi karakter maskot Rara.',
      ],
      developmentProcess: [
        {
          step: '01',
          title: 'Planning & Requirements',
          description:
            'Memetakan hambatan pemula saat belajar pemrograman dan menentukan kebutuhan inti seperti materi dasar, playground, dashboard, dan gamification.',
          status: 'completed',
        },
        {
          step: '02',
          title: 'UI/UX & Architecture',
          description:
            'Merancang alur belajar bertahap, identitas visual yang ramah bersama karakter Rara, serta struktur pemisahan frontend dan backend.',
          status: 'completed',
        },
        {
          step: '03',
          title: 'Development',
          description:
            'Mengembangkan antarmuka React/TypeScript, halaman jalur belajar, Interactive Playground, autentikasi, gamification, Admin CMS, dan layanan Express.js.',
          status: 'completed',
        },
        {
          step: '04',
          title: 'Integration',
          description:
            'Menghubungkan komponen antarmuka dengan endpoint backend untuk alur autentikasi pengguna, materi pemrograman, dan penyimpanan progres.',
          status: 'completed',
        },
        {
          step: '05',
          title: 'Testing & Refinement',
          description:
            'Memeriksa kelancaran navigasi antar modul belajar, responsivitas tampilan, dan kenyamanan interaksi untuk pengguna pemula.',
          status: 'completed',
        },
        {
          step: '06',
          title: 'Deployment',
          description:
            'Dipublikasikan secara publik melalui Vercel pada codepath-platform-five.vercel.app dengan backend Express, database PostgreSQL (Neon), dan terhubung ke repository GitHub resmi.',
          status: 'completed',
        },
      ],
      reflection: {
        challenges: [
          'Menyatukan beberapa modul penting (materi, playground, dashboard, dan gamification) dalam satu pengalaman belajar tanpa membuat tampilan terasa rumit bagi pemula.',
        ],
        solutionsApplied: [
          'Menyederhanakan navigasi utama menjadi empat area inti (Beranda, Jalur Belajar, Playground, Dashboard) dan menghadirkan karakter Rara untuk memberi konteks ramah di titik masuk.',
        ],
        learnings: [
          'Memahami pentingnya desain alur bertahap pada produk edukasi serta struktur komponen React dan Express.js yang rapi agar mudah dikembangkan kembali.',
        ],
      },
      yearLabel: null,
      theme: {
        sectionBg: '#163126',
        sectionText: '#F4F0E3',
        mutedText: '#BFD1C5',
        surfaceBg: '#1E4234',
        borderColor: 'rgba(244, 240, 227, 0.16)',
        accentBg: '#F5D52A',
        accentText: '#111315',
        mascotGlow: 'rgba(245, 213, 42, 0.22)',
        isDark: true,
      },
      screenshots: [
        {
          id: 'codepath-cover',
          label: codepathProject.images.coverLabel,
          src: codepathProject.images.cover,
          expectedPath: codepathProject.images.coverExpectedPath,
          fit: 'contain',
          frameBg: '#FAF6EE',
        },
      ],
      mascot: {
        name: codepathProject.mascot.name,
        role: codepathProject.mascot.role,
        src: codepathProject.mascot.image,
        expectedPath: codepathProject.mascot.expectedPath,
        filename: codepathProject.mascot.filename,
        previewTitle: codepathProject.mascot.previewTitle,
        position: 'bottom-left',
        cardTone: 'cream',
        compactAssetCard: true,
        hideFilename: true,
      },
      links: {
        liveDemo: projectLinks.codepath.liveDemo,
        github: projectLinks.codepath.github,
      },
      liveUrl: projectLinks.codepath.liveDemo,
      sourceUrl: projectLinks.codepath.github,
    },
    {
      id: 'momobites',
      caseCode: 'CASE 002',
      index: '02',
      name: 'MomoBites',
      category: 'Food Ordering Platform',
      classificationLabel: 'DIGITAL PRODUCT',
      tagline: 'Warm web storefront & full order management experience.',
      description:
        'Platform pemesanan makanan berbasis website dengan katalog produk, keranjang belanja, checkout, authentication, dan dashboard pengelolaan pesanan.',
      role: 'Full-Stack Web Developer',
      status: 'Deployed',
      deploymentStatus: projectLinks.momobites.deploymentStatus,
      problem:
        'Pemesanan makanan secara manual melalui pesan teks kerap menyebabkan catatan pesanan tercecer, menyulitkan pelanggan memantau status pesanan, dan membuat pengelola dapur kesulitan merekap produk serta penjualan secara terpusat.',
      solution:
        'MomoBites menyediakan platform pemesanan makanan web yang menyatukan storefront katalog menu, keranjang belanja, checkout delivery maupun pickup, autentikasi pelanggan, pelacakan riwayat pesanan, serta Admin Dashboard untuk pengelolaan pesanan, manajemen produk, dan laporan penjualan berbasis Recharts.',
      responsibilities: [
        'Mengembangkan antarmuka storefront pelanggan meliputi katalog menu, keranjang belanja, checkout, Order Tracking, dan Order History.',
        'Mengimplementasikan autentikasi pelanggan serta pemisahan akses untuk Admin Dashboard.',
        'Membangun modul Admin Dashboard untuk manajemen produk, pembaruan status pesanan, dan visualisasi Sales Reports menggunakan Recharts.',
        'Mengembangkan backend Express.js serta pengelolaan database PostgreSQL menggunakan Drizzle ORM.',
      ],
      contributions: [
        {
          area: 'Frontend',
          items: [
            'Membangun katalog produk, state keranjang belanja, formulir checkout, dan halaman riwayat serta pelacakan pesanan menggunakan React, TypeScript, dan Tailwind CSS.',
            'Menyusun tampilan Admin Dashboard lengkap dengan grafik laporan penjualan menggunakan Recharts.',
          ],
        },
        {
          area: 'Backend',
          items: [
            'Mengembangkan REST API Express.js untuk autentikasi pelanggan, pemrosesan pesanan, manajemen katalog produk, dan rekap data transaksi.',
          ],
        },
        {
          area: 'Database',
          items: [
            'Merancang skema tabel relasional pada PostgreSQL untuk pengguna, produk, pesanan, dan detail transaksi.',
            'Mengimplementasikan query dan integrasi tipe data menggunakan Drizzle ORM.',
          ],
        },
        {
          area: 'UI/UX',
          items: [
            'Merancang pengalaman storefront bernuansa hangat bersama karakter Chef Momo dengan alur eksplorasi menu hingga checkout yang ringkas.',
          ],
        },
      ],
      features: [
        'Product Catalog',
        'Cart & Checkout',
        'Customer Authentication',
        'Order Tracking',
        'Order History',
        'Admin Dashboard',
        'Product Management',
        'Sales Reports',
      ],
      technologies: [
        'React',
        'TypeScript',
        'Tailwind CSS',
        'Express.js',
        'PostgreSQL',
        'Drizzle ORM',
        'Recharts',
      ],
      technicalHighlights: [
        'Alur pemesanan menyeluruh di sisi pelanggan: Product Catalog, Cart, Checkout, dan Order Tracking.',
        'Autentikasi pelanggan terhubung dengan pencatatan Order History.',
        'Admin Dashboard terpusat untuk pengelolaan pesanan dan Product Management.',
        'Visualisasi Sales Reports yang mudah dipantau menggunakan Recharts.',
        'Integrasi backend Express.js dengan database relasional PostgreSQL melalui Drizzle ORM.',
        'Antarmuka responsif dan konsisten berbasis React, TypeScript, dan Tailwind CSS.',
      ],
      developmentProcess: [
        {
          step: '01',
          title: 'Planning & Requirements',
          description:
            'Menentukan kebutuhan dua sisi pengguna: alur belanja cepat bagi pelanggan serta pengelolaan pesanan dan rekap penjualan bagi admin.',
          status: 'completed',
        },
        {
          step: '02',
          title: 'UI/UX & Architecture',
          description:
            'Merancang tampilan storefront hangat dengan karakter Chef Momo, user flow checkout, skema database relasional, dan struktur endpoint API.',
          status: 'completed',
        },
        {
          step: '03',
          title: 'Development',
          description:
            'Mengembangkan antarmuka React/TypeScript, API Express.js, skema PostgreSQL dengan Drizzle ORM, serta dashboard admin dengan Recharts.',
          status: 'completed',
        },
        {
          step: '04',
          title: 'Integration',
          description:
            'Menghubungkan alur keranjang, checkout, autentikasi, pembaruan status pesanan, dan agregasi laporan penjualan ke database.',
          status: 'completed',
        },
        {
          step: '05',
          title: 'Testing & Refinement',
          description:
            'Menguji konsistensi alur pemesanan pelanggan hingga pembaruan pesanan di Admin Dashboard serta menyempurnakan tata letak responsif.',
          status: 'completed',
        },
        {
          step: '06',
          title: 'Deployment',
          description:
            'Dipublikasikan secara publik melalui Vercel pada momobites-platform.vercel.app dan terhubung dengan repository GitHub resmi.',
          status: 'completed',
        },
      ],
      reflection: {
        challenges: [
          'Menjaga konsistensi data pesanan antara sisi pelanggan (keranjang, checkout, pelacakan status) dan sisi operasional admin (pengelolaan pesanan serta laporan penjualan).',
        ],
        solutionsApplied: [
          'Menyusun relasi tabel yang jelas di PostgreSQL melalui Drizzle ORM sehingga pembaruan status pesanan di dashboard langsung tercermin pada pelacakan pelanggan dan ringkasan penjualan.',
        ],
        learnings: [
          'Memperdalam penerapan TypeScript end-to-end dengan Drizzle ORM dan penyajian data transaksi menjadi grafik yang mudah dibaca menggunakan Recharts.',
        ],
      },
      yearLabel: null,
      theme: {
        sectionBg: '#F7E7D8',
        sectionText: '#231610',
        mutedText: '#6A4B3D',
        surfaceBg: '#FFF8F1',
        borderColor: 'rgba(35, 22, 16, 0.14)',
        accentBg: '#C94040',
        accentText: '#FFF8F1',
        mascotGlow: 'rgba(255, 158, 100, 0.34)',
        isDark: false,
      },
      screenshots: [
        {
          id: 'momobites-cover',
          label: momoBitesProject.images.coverLabel,
          src: momoBitesProject.images.cover,
          expectedPath: momoBitesProject.images.coverExpectedPath,
          fit: 'contain',
          frameBg: '#FFFBF4',
        },
      ],
      mascot: {
        name: momoBitesProject.mascot.name,
        role: momoBitesProject.mascot.role,
        src: momoBitesProject.mascot.image,
        expectedPath: momoBitesProject.mascot.expectedPath,
        filename: momoBitesProject.mascot.filename,
        previewTitle: momoBitesProject.mascot.previewTitle,
        position: 'bottom-left',
        cardTone: 'warm',
        compactAssetCard: true,
        hideFilename: true,
      },
      links: {
        liveDemo: projectLinks.momobites.liveDemo,
        github: projectLinks.momobites.github,
      },
      liveUrl: projectLinks.momobites.liveDemo,
      sourceUrl: projectLinks.momobites.github,
    },
    {
      id: 'mangatoon',
      caseCode: 'CASE 003',
      index: '03',
      name: 'MangaToon',
      category: 'Digital Comic Platform',
      classificationLabel: 'DIGITAL PRODUCT',
      tagline: 'Dark cinematic reading space for manga, manhwa & manhua.',
      description:
        'Platform digital untuk menikmati manga, manhwa, dan manhua dengan fitur eksplorasi komik, pencarian, genre filtering, bookmark, reading progress, dan vertical comic reader.',
      role: 'Full-Stack Web Developer',
      status: 'Deployed',
      deploymentStatus: projectLinks.mangatoon.deploymentStatus,
      problem:
        'Pembaca komik digital membutuhkan satu ruang katalog yang rapi untuk menemukan judul manga, manhwa, maupun manhua berdasarkan pencarian, status rilis, dan genre, sekaligus menyediakan reader vertikal yang nyaman tanpa kehilangan jejak chapter terakhir yang dibaca.',
      solution:
        'MangaToon menghadirkan pengalaman membaca komik digital terpadu melalui halaman utama kurasi, halaman Explore dengan pencarian dan filter jenis/status/genre, detail komik, Vertical Comic Reader bernuansa gelap yang fokus pada panel cerita, serta fitur bookmark, reading progress, autentikasi pengguna, dan Admin Dashboard.',
      responsibilities: [
        'Mengembangkan antarmuka Homepage, Explore & Genre Filter, Comic Details, dan Vertical Comic Reader dengan React, TypeScript, dan Vite.',
        'Mengimplementasikan pencarian judul/author, penyaringan multi-kriteria (jenis, status, genre), bookmark, serta penyimpanan reading progress.',
        'Membangun alur autentikasi pengguna dan Admin Dashboard untuk pengelolaan katalog komik.',
        'Mengintegrasikan backend Express.js dengan database PostgreSQL di Neon melalui Drizzle ORM.',
      ],
      contributions: [
        {
          area: 'Frontend',
          items: [
            'Membangun antarmuka katalog dark-mode berbasis React, TypeScript, dan Vite untuk halaman Homepage, Explore & Genre Filter, serta Comic Details.',
            'Mengembangkan Vertical Comic Reader dengan fokus keterbacaan panel vertikal yang bersih dan responsif.',
          ],
        },
        {
          area: 'Backend',
          items: [
            'Membangun layanan API Express.js untuk pencarian katalog, filter genre, autentikasi akun, penyimpanan bookmark, reading progress, dan operasi Admin Dashboard.',
          ],
        },
        {
          area: 'Database',
          items: [
            'Merancang skema relasional pada PostgreSQL (Neon) menggunakan Drizzle ORM untuk data komik, kategori/genre, bookmark, dan riwayat progres membaca.',
          ],
        },
        {
          area: 'UI/UX',
          items: [
            'Merancang alur eksplorasi ke sesi baca yang cepat dengan kontras gelap nyaman untuk mata pada layar desktop maupun mobile.',
          ],
        },
      ],
      features: [
        'Explore & Search',
        'Genre Filtering',
        'Comic Details',
        'Vertical Comic Reader',
        'Bookmark',
        'Reading Progress',
        'User Authentication',
        'Admin Dashboard',
      ],
      technologies: [
        'React',
        'TypeScript',
        'Vite',
        'Express.js',
        'PostgreSQL',
        'Drizzle ORM',
        'Neon',
      ],
      technicalHighlights: [
        'Eksplorasi manga, manhwa, dan manhua dengan pencarian serta filter jenis, status, dan genre.',
        'Vertical Comic Reader bernuansa gelap yang dioptimalkan untuk sesi membaca berkesinambungan.',
        'Penyimpanan Bookmark dan Reading Progress yang terhubung ke akun pembaca.',
        'Autentikasi pengguna serta Admin Dashboard untuk pengelolaan data komik.',
        'Arsitektur full-stack React, TypeScript, Vite, dan Express.js.',
        'Pengelolaan database serverless PostgreSQL di Neon menggunakan Drizzle ORM.',
      ],
      developmentProcess: [
        {
          step: '01',
          title: 'Planning & Requirements',
          description:
            'Menentukan kebutuhan inti pembaca komik digital mulai dari penemuan judul, penyaringan katalog, bookmark, hingga kenyamanan vertical reader.',
          status: 'completed',
        },
        {
          step: '02',
          title: 'UI/UX & Architecture',
          description:
            'Merancang antarmuka dark cinematic, tata letak kartu katalog di Explore, tampilan Vertical Comic Reader, dan skema database relasional.',
          status: 'completed',
        },
        {
          step: '03',
          title: 'Development',
          description:
            'Mengembangkan frontend React/TypeScript/Vite, endpoint Express.js, integrasi Drizzle ORM ke Neon PostgreSQL, serta fitur bookmark dan reading progress.',
          status: 'completed',
        },
        {
          step: '04',
          title: 'Integration',
          description:
            'Menghubungkan fitur pencarian, filter genre, autentikasi, bookmark, dan pembaruan progres membaca ke server dan database.',
          status: 'completed',
        },
        {
          step: '05',
          title: 'Testing & Refinement',
          description:
            'Memeriksa tampilan tiga alur utama (Homepage, Explore & Genre Filter, Vertical Comic Reader) serta kenyamanan navigasi pada berbagai layar.',
          status: 'completed',
        },
        {
          step: '06',
          title: 'Deployment',
          description:
            'Dipublikasikan secara publik melalui Vercel pada mangatoon-platform.vercel.app dan terhubung dengan repository GitHub resmi.',
          status: 'completed',
        },
      ],
      reflection: {
        challenges: [
          'Menjaga alur pencarian dan penyaringan katalog multi-kriteria (jenis, status, genre) tetap cepat sekaligus mempertahankan keterbacaan visual pada Vertical Comic Reader.',
        ],
        solutionsApplied: [
          'Memisahkan tampilan katalog, detail komik, dan layar baca vertikal yang minim distraksi serta mengoptimalkan struktur query relasional menggunakan Drizzle ORM.',
        ],
        learnings: [
          'Memperkuat pengalaman membangun aplikasi berbasis konten visual dengan PostgreSQL serverless di Neon serta pengelolaan state eksplorasi dan progres pengguna.',
        ],
      },
      yearLabel: null,
      theme: {
        sectionBg: '#13151D',
        sectionText: '#F1EEE4',
        mutedText: '#A4B0A0',
        surfaceBg: '#1C1F2B',
        borderColor: 'rgba(241, 238, 228, 0.14)',
        accentBg: '#F5D52A',
        accentText: '#111315',
        mascotGlow: 'rgba(245, 213, 42, 0.2)',
        isDark: true,
      },
      screenshots: (mangaToonProject.images.views ?? []).map((view) => ({
        id: view.id,
        label: view.title,
        src: view.image,
        expectedPath: view.expectedPath,
        fit: 'contain' as const,
        frameBg: view.id === 'mangatoon-reader' ? '#020202' : '#0E1015',
      })),
      mascot: {
        name: mangaToonProject.brand!.name,
        role: mangaToonProject.brand!.role,
        src: mangaToonProject.brand!.image,
        expectedPath: mangaToonProject.brand!.expectedPath,
        filename: mangaToonProject.brand!.filename,
        previewTitle: mangaToonProject.brand!.previewTitle,
        position: 'bottom-left',
        assetKind: 'brand',
        cardTone: 'cream',
        compactAssetCard: true,
        hideFilename: true,
      },
      links: {
        liveDemo: projectLinks.mangatoon.liveDemo,
        github: projectLinks.mangatoon.github,
      },
      liveUrl: projectLinks.mangatoon.liveDemo,
      sourceUrl: projectLinks.mangatoon.github,
    },
    {
      id: 'cigap',
      caseCode: 'CASE 004',
      index: '04',
      name: 'CIGAP',
      category: 'Digital Public Complaint Platform',
      classificationLabel: 'DIGITAL PRODUCT',
      tagline: 'Public complaint reporting, ticket tracking & officer dashboard.',
      description:
        'Platform pengaduan masyarakat untuk melaporkan permasalahan lingkungan dan fasilitas publik serta membantu petugas mengelola, memverifikasi, dan memantau tindak lanjut laporan.',
      role: 'Web Application Developer',
      status: 'Deployed',
      deploymentStatus: projectLinks.cigap.deploymentStatus,
      problem:
        'Warga membutuhkan saluran pelaporan masalah lingkungan dan fasilitas publik yang mudah diakses tanpa proses registrasi yang menghambat, sementara petugas operasional memerlukan alur kerja terstruktur untuk menyaring aduan masuk, melakukan verifikasi, mendisposisikan ke dinas terkait, dan memantau perkembangan tindak lanjut.',
      solution:
        'CIGAP (Ciputat Sigap) membangun dua sisi layanan dalam satu platform: portal warga dengan formulir pengaduan berdasarkan kategori dan pelacakan resi tiket mandiri, serta Officer Dashboard (CiGap Posko) bagi petugas untuk mengelola pengaduan baru, verifikasi, karantina, disposisi dinas, hingga pemantauan status dan statistik penyelesaian.',
      responsibilities: [
        'Mengembangkan portal pengaduan warga dengan pemilihan kategori aduan dan alur pelaporan yang ringkas tanpa kewajiban registrasi akun.',
        'Membangun fitur Lacak Tiket Aduan Mandiri agar warga dapat memeriksa status laporan menggunakan nomor tiket.',
        'Mengembangkan Officer Dashboard (CiGap Posko) untuk antrean pengaduan baru, verifikasi laporan, disposisi dinas, dan pemantauan tindak lanjut.',
        'Menyusun pemisahan alur navigasi antara Mode Warga dan Sesi Petugas beserta tampilan statistik pengaduan.',
      ],
      contributions: [
        {
          area: 'Frontend',
          items: [
            'Mengimplementasikan tampilan portal warga meliputi formulir pengaduan, kategori masalah publik, pencarian tiket aduan mandiri, dan elemen bantuan Min Ci.',
            'Membangun antarmuka Officer Dashboard dengan daftar antrean aduan, panel detail laporan, informasi prioritas, dokumentasi bukti, dan aksi cetak disposisi.',
          ],
        },
        {
          area: 'Workflow & Sistem',
          items: [
            'Menyusun alur pengelolaan laporan dua sisi antara masyarakat sebagai pelapor dan petugas posko sebagai pengelola tindak lanjut.',
            'Mengelompokkan tahapan penanganan laporan secara terstruktur mulai dari Pengaduan Baru, Verifikasi, Karantina/Ditolak, Disposisi Dinas, Dalam Penanganan, Terlambat, hingga Selesai.',
          ],
        },
        {
          area: 'UI/UX',
          items: [
            'Merancang hierarki informasi layanan publik yang mudah diakses warga serta panel operasional petugas yang cepat dipindai saat menangani banyak laporan.',
          ],
        },
      ],
      features: [
        'Public Complaint Submission',
        'Complaint Categories',
        'Ticket Tracking',
        'Officer Dashboard',
        'New Complaint Management',
        'Complaint Verification',
        'Report Status Management',
        'Follow-up Monitoring',
        'Statistics Dashboard',
      ],
      technologies: [],
      technicalHighlights: [
        'Pengiriman pengaduan masyarakat berbasis kategori tanpa mengharuskan registrasi akun.',
        'Pelacakan status laporan mandiri berbasis nomor resi tiket (Ticket Tracking).',
        'Officer Dashboard (CiGap Posko) untuk manajemen pengaduan baru, verifikasi, dan karantina laporan.',
        'Panel detail operasional dengan prioritas, bukti foto pelapor, disposisi dinas, dan cetak disposisi.',
        'Pemisahan jelas antara Mode Warga dan Akses Petugas beserta ringkasan statistik tindak lanjut.',
      ],
      developmentProcess: [
        {
          step: '01',
          title: 'Planning & Requirements',
          description:
            'Memetakan alur pelaporan masyarakat (kategori aduan dan pelacakan tiket) serta kebutuhan operasional petugas dalam memverifikasi dan menindaklanjuti laporan.',
          status: 'completed',
        },
        {
          step: '02',
          title: 'UI/UX & Architecture',
          description:
            'Merancang dua antarmuka utama—Public Homepage untuk warga dan CiGap Posko untuk petugas—serta tahapan status penanganan pengaduan.',
          status: 'completed',
        },
        {
          step: '03',
          title: 'Development',
          description:
            'Mengembangkan halaman pelaporan publik, fitur lacak tiket mandiri, kategori pengaduan, Officer Dashboard, dan alur verifikasi hingga pemantauan status.',
          status: 'completed',
        },
        {
          step: '04',
          title: 'Integration',
          description:
            'Menghubungkan alur pengiriman tiket dari portal warga dengan antrean manajemen, verifikasi, dan pembaruan status pada panel petugas.',
          status: 'completed',
        },
        {
          step: '05',
          title: 'Testing & Refinement',
          description:
            'Memeriksa kejelasan dua tampilan utama (Public Homepage dan Officer Dashboard) serta kelancaran alur status laporan dari pelaporan hingga tindak lanjut.',
          status: 'completed',
        },
        {
          step: '06',
          title: 'Deployment',
          description:
            'Dipublikasikan secara publik melalui Vercel pada lapor-warga-cigap-ciputat.vercel.app dan terhubung dengan repository GitHub resmi.',
          status: 'completed',
        },
      ],
      reflection: {
        challenges: [
          'Menyelaraskan kebutuhan dua jenis pengguna yang berbeda: warga membutuhkan formulir cepat dan pelacakan sederhana, sementara petugas membutuhkan rincian verifikasi, prioritas, dan disposisi yang lengkap.',
        ],
        solutionsApplied: [
          'Memisahkan pengalaman aplikasi ke dalam Mode Warga yang ringkas (lapor cepat & resi tiket) dan Panel Operasional Petugas yang terstruktur berdasarkan tahapan status laporan.',
        ],
        learnings: [
          'Memperoleh pemahaman praktis dalam merancang aplikasi layanan publik yang transparan bagi pelapor sekaligus sistematis untuk alur kerja verifikasi petugas.',
        ],
      },
      yearLabel: null,
      theme: {
        sectionBg: '#E6E2D6',
        sectionText: '#111315',
        mutedText: '#4F5357',
        surfaceBg: '#F8F6F0',
        borderColor: 'rgba(17, 19, 21, 0.14)',
        accentBg: '#111315',
        accentText: '#F5D52A',
        mascotGlow: 'rgba(245, 213, 42, 0.24)',
        isDark: false,
      },
      screenshots: (cigapProject.images.views ?? []).map((view) => ({
        id: view.id,
        label: view.title,
        src: view.image,
        expectedPath: view.expectedPath,
        fit: 'contain' as const,
        frameBg: '#F8FAFC',
      })),
      mascot: {
        name: cigapProject.brand!.name,
        role: cigapProject.brand!.role,
        src: cigapProject.brand!.image,
        expectedPath: cigapProject.brand!.expectedPath,
        filename: cigapProject.brand!.filename,
        previewTitle: cigapProject.brand!.previewTitle,
        position: 'bottom-left',
        assetKind: 'brand',
        cardTone: 'cream',
        thumbnailBg: 'white',
        compactAssetCard: true,
        hideFilename: true,
      },
      links: {
        liveDemo: projectLinks.cigap.liveDemo,
        github: projectLinks.cigap.github,
      },
      liveUrl: projectLinks.cigap.liveDemo,
      sourceUrl: projectLinks.cigap.github,
    },
  ] as ShowcaseProject[],

  gallery: [
    {
      id: 'main-portrait',
      evidenceCode: 'EV-01',
      title: 'Main Portrait',
      caption: 'Primary subject portrait — Israruddin.',
      category: 'Portrait',
      src: '/assets/profile/israruddin-main.webp',
      expectedPath: 'public/assets/profile/israruddin-main.webp',
      aspectClass: 'aspect-[4/5]',
      frameStyle: 'editorial',
    },
    {
      id: 'casual-portrait',
      evidenceCode: 'EV-02',
      title: 'Casual Portrait',
      caption: 'Momen kebersamaan bersama teman-teman dalam kegiatan teknologi dan komunitas di DevFest Jakarta.',
      category: 'Personal',
      src: '/assets/profile/israruddin-casual.webp',
      expectedPath: 'public/assets/profile/israruddin-casual.webp',
      aspectClass: 'aspect-[4/5]',
      frameStyle: 'square',
      fit: 'contain',
    },
    {
      id: 'professional-portrait',
      evidenceCode: 'EV-03',
      title: 'Professional Portrait',
      caption: 'Formal portrait representing my professional identity, readiness to collaborate, and interest in building digital products.',
      category: 'Professional',
      src: '/assets/profile/israruddin-professional.webp',
      expectedPath: 'public/assets/profile/israruddin-professional.webp',
      aspectClass: 'aspect-[4/5]',
      frameStyle: 'cut',
    },
    {
      id: 'campus-life',
      evidenceCode: 'EV-04',
      title: 'Campus Activities',
      caption: 'Kegiatan kampus bersama teman-teman di lingkungan UIN Syarif Hidayatullah Jakarta.',
      category: 'Campus',
      src: '/assets/profile/israruddin-campus.webp',
      expectedPath: 'public/assets/profile/israruddin-campus.webp',
      aspectClass: 'aspect-square',
      frameStyle: 'square',
      fit: 'contain',
    },
    {
      id: 'working-study',
      evidenceCode: 'EV-05',
      title: 'Work Activities',
      caption: 'Momen aktivitas kerja di lingkungan apotek, dengan penggunaan teknologi untuk mendukung kebutuhan operasional.',
      category: 'Work',
      src: '/assets/profile/israruddin-working.webp',
      expectedPath: 'public/assets/profile/israruddin-working.webp',
      aspectClass: 'aspect-[4/5]',
      frameStyle: 'editorial',
      fit: 'contain',
    },
    {
      id: 'tech-activity',
      evidenceCode: 'EV-06',
      title: 'Personal Creative Activities',
      caption: 'Dokumentasi momen personal dalam mengeksplorasi teknologi, kreativitas, dan berbagai hal baru di luar aktivitas sehari-hari.',
      category: 'Creative',
      src: '/assets/profile/israruddin-tech.webp',
      expectedPath: 'public/assets/profile/israruddin-tech.webp',
      aspectClass: 'aspect-square',
      frameStyle: 'square',
      fit: 'contain',
    },
    {
      id: 'it-career-compass',
      evidenceCode: 'EV-07',
      title: 'IT Career Compass',
      caption:
        'Dokumentasi kebersamaan bersama rekan-rekan dalam kegiatan IT Career Compass: Navigating Journey in the Digital Era, sebagai bagian dari pengalaman dan eksplorasi saya di lingkungan teknologi.',
      category: 'Event / Community',
      src: '/assets/profile/israruddin-it-career-compass.webp',
      expectedPath: 'public/assets/profile/israruddin-it-career-compass.webp',
      aspectClass: 'aspect-[4/3]',
      frameStyle: 'square',
      fit: 'contain',
    },
    {
      id: 'esports-caster',
      evidenceCode: 'EV-08',
      title: 'Esports Caster Experience',
      caption:
        'Dokumentasi pengalaman saya sebagai caster dalam sebuah event game online, membawakan jalannya pertandingan serta membangun interaksi dan suasana bersama audiens.',
      category: 'Esports / Event',
      badgeTag: 'LIVE EVENT',
      src: '/assets/profile/israruddin-caster.webp',
      expectedPath: 'public/assets/profile/israruddin-caster.webp',
      aspectClass: 'aspect-[4/3]',
      frameStyle: 'square',
      fit: 'contain',
    },
    {
      id: 'event-community',
      evidenceCode: 'EV-09',
      title: 'Event & Community Moments',
      caption:
        'Momen kebersamaan bersama rekan dalam sebuah kegiatan, mengabadikan pengalaman berinteraksi, membangun relasi, dan menikmati perjalanan di lingkungan komunitas.',
      category: 'Event / Community',
      src: '/assets/profile/israruddin-event-community.webp',
      expectedPath: 'public/assets/profile/israruddin-event-community.webp',
      aspectClass: 'aspect-[5/7]',
      frameStyle: 'square',
      fit: 'contain',
      naturalHeightInRow: true,
    },
  ] as GalleryPhotoSlot[],

  contact: {
    heading: "CASE STILL OPEN? LET'S TALK.",
    description:
      "Have an idea, project, or opportunity? Let's turn it into something meaningful.",
    ctaLabel: 'Open Communication Channel',
    email: 'israruddin.tech@gmail.com',
    linkedinUrl: 'https://www.linkedin.com/in/israruddin-1b03032a6',
    socials: [
      {
        id: 'github',
        label: 'GitHub',
        handle: 'github.com/IsraruddinTech',
        href: 'https://github.com/IsraruddinTech',
      },
      {
        id: 'instagram',
        label: 'Instagram',
        handle: '@sra_ajaa',
        href: 'https://instagram.com/sra_ajaa',
      },
      {
        id: 'linkedin',
        label: 'LinkedIn',
        handle: 'linkedin.com/in/israruddin-1b03032a6',
        href: 'https://www.linkedin.com/in/israruddin-1b03032a6',
      },
      {
        id: 'email',
        label: 'Email',
        handle: 'israruddin.tech@gmail.com',
        href: 'mailto:israruddin.tech@gmail.com',
      },
    ] as SocialChannel[],
  },
};
