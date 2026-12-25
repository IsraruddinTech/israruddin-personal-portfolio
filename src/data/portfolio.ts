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
  features: string[];
  technologies: string[];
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
   * Populate only when verified URLs exist.
   */
  liveUrl: string | null;
  sourceUrl: string | null;
}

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
        'CodePath merupakan platform pembelajaran coding untuk pemula yang dirancang agar proses belajar pemrograman lebih mudah, interaktif, dan menyenangkan.',
      features: [
        'Learning Dashboard',
        'Coding Materials',
        'Interactive Playground',
        'Authentication',
        'Gamification',
        'Admin CMS',
      ],
      technologies: ['React', 'TypeScript', 'Node.js', 'Express.js', 'Tailwind CSS'],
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
      liveUrl: null,
      sourceUrl: null,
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
        'MomoBites merupakan platform pemesanan makanan berbasis website yang menghubungkan pelanggan dengan katalog produk, keranjang belanja, checkout, serta pengelolaan pesanan.',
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
      liveUrl: null,
      sourceUrl: null,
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
        'MangaToon merupakan platform digital untuk menikmati manga, manhwa, dan manhua melalui pengalaman membaca yang nyaman dan modern.',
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
      liveUrl: null,
      sourceUrl: null,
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
        'CIGAP merupakan platform pengaduan masyarakat yang membantu warga menyampaikan laporan permasalahan lingkungan dan fasilitas publik, sekaligus memudahkan petugas mengelola, memverifikasi, dan memantau tindak lanjut laporan.',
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
      liveUrl: null,
      sourceUrl: null,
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
