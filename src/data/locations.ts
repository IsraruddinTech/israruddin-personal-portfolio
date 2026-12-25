export type LocationCategory = 'education' | 'work' | 'internship';
export type LocationFilter = 'all' | LocationCategory;
export type LocationAccuracy = 'verified' | 'approximate';

export interface CompanyContactMeta {
  description: string;
  emails: string[];
  phone: string;
}

export interface LocationLogo {
  src: string;
  alt: string;
  badgeLabel?: string;
  orientation?: 'square' | 'horizontal';
  surface?: 'dark' | 'light';
}

export interface PortfolioLocation {
  id: string;
  orderLabel: string;
  recordCode: string;
  name: string;
  additionalName?: string;
  category: LocationCategory;
  categoryLabel: string;
  educationLevel?: string;
  major?: string;
  studyMajorBadge?: string;
  isCurrent?: boolean;
  shortArea: string;
  address: string;
  /**
   * Exact search query for Google Maps search & directions URLs.
   * Defaults to `address` when omitted.
   */
  googleMapsQuery?: string;
  latitude: number | null;
  longitude: number | null;
  description: string;
  accuracy: LocationAccuracy;
  accuracyBadge: string;
  accuracyNote: string;
  displayLabel: string;
  accentColor: string;
  logo?: LocationLogo;
  companyMeta?: CompanyContactMeta;
}

/**
 * Primary Field Investigation location database for Israruddin.
 * All 4 locations use real verified / geocoded coordinates stored locally
 * so the browser never calls live geocoding APIs on render.
 */
export const portfolioLocations: PortfolioLocation[] = [
  {
    id: 'smk-letris',
    orderLabel: '01',
    recordCode: 'REC-001',
    name: 'SMK Letris Indonesia 2',
    category: 'education',
    categoryLabel: 'Education',
    educationLevel: 'Vocational High School (SMK)',
    major: 'Rekayasa Perangkat Lunak (RPL)',
    studyMajorBadge: 'REKAYASA PERANGKAT LUNAK (RPL)',
    isCurrent: false,
    shortArea: 'Pondok Benda, Pamulang, Tangerang Selatan',
    address:
      'Jl. Raya Siliwangi No. 55, Pondok Benda, Kecamatan Pamulang, Kota Tangerang Selatan, Banten 15416, Indonesia',
    latitude: -6.345418030945,
    longitude: 106.716058328748,
    description:
      'Tempat saya menempuh pendidikan sekolah menengah kejuruan dengan mengambil jurusan Rekayasa Perangkat Lunak (RPL). Di sini saya mulai mengenal dunia pemrograman, pengembangan perangkat lunak, dan proses membangun aplikasi sebagai fondasi perjalanan saya di bidang teknologi.',
    accuracy: 'verified',
    accuracyBadge: 'VERIFIED COORDINATE',
    accuracyNote: 'Koordinat terverifikasi — SMK Letris Indonesia 2, Pamulang',
    displayLabel: 'SMK EDUCATION',
    accentColor: '#CBE63D',
    logo: {
      src: '/assets/locations/smk-letris-logo.webp',
      alt: 'Official logo of SMK Letris Indonesia 2 (Letris School)',
      badgeLabel: 'EDUCATION RECORD',
    },
  },
  {
    id: 'uin-jakarta',
    orderLabel: '02',
    recordCode: 'REC-002',
    name: 'UIN Syarif Hidayatullah Jakarta',
    category: 'education',
    categoryLabel: 'Education',
    educationLevel: 'University',
    major: 'Sistem Informasi',
    isCurrent: true,
    shortArea: 'Ciputat, Tangerang Selatan, Banten',
    address:
      'Jl. Ir. H. Djuanda No. 95, Ciputat, Kota Tangerang Selatan, Banten 15412, Indonesia',
    latitude: -6.306785,
    longitude: 106.756075,
    description:
      'Tempat saya melanjutkan pendidikan tinggi dan mengembangkan pengetahuan di bidang Sistem Informasi, teknologi, dan pengembangan produk digital.',
    accuracy: 'verified',
    accuracyBadge: 'VERIFIED COORDINATE',
    accuracyNote: 'Koordinat terverifikasi — Kampus UIN Syarif Hidayatullah Jakarta',
    displayLabel: 'UNIVERSITY',
    accentColor: '#CBE63D',
    logo: {
      src: '/assets/locations/uin-jakarta-logo.png',
      alt: 'Official logo of UIN Syarif Hidayatullah Jakarta',
      badgeLabel: 'UNIVERSITY RECORD',
    },
  },
  {
    id: 'apotek-parakan',
    orderLabel: '03',
    recordCode: 'REC-003',
    name: 'Apotek Parakan',
    additionalName: 'Apotek Inofarma Parakan',
    category: 'work',
    categoryLabel: 'Work Experience',
    shortArea: 'Pondok Benda, Pamulang, Tangerang Selatan',
    address:
      'Jl. Parakan No. 101e, RT.1/RW.1, Pondok Benda, Kecamatan Pamulang, Kota Tangerang Selatan, Banten 15416, Indonesia',
    googleMapsQuery:
      'Apotek Inofarma Parakan, Jl. Parakan No. 101e, RT.1/RW.1, Pondok Benda, Kecamatan Pamulang, Kota Tangerang Selatan, Banten 15416, Indonesia',
    // Geocoded via OpenStreetMap Nominatim for Jalan Parakan, Pondok Benda, Pamulang
    latitude: -6.3409271,
    longitude: 106.710356,
    description:
      'Pengalaman saya dalam mendukung kebutuhan IT dan operasional, sekaligus memahami bagaimana teknologi membantu aktivitas bisnis sehari-hari.',
    accuracy: 'approximate',
    accuracyBadge: 'STREET-LEVEL GEOCODED',
    accuracyNote:
      'Titik geocoding OpenStreetMap pada ruas Jl. Parakan, Pondok Benda, Pamulang. Buka Google Maps untuk titik ruko No. 101e yang paling presisi.',
    displayLabel: 'WORK EXPERIENCE',
    accentColor: '#FF9E64',
    logo: {
      src: '/assets/locations/apotek-parakan-logo.webp',
      alt: 'Official logo of Apotek Parakan (Apotek Inofarma Parakan)',
      badgeLabel: 'WORK RECORD',
      orientation: 'horizontal',
      surface: 'light',
    },
  },
  {
    id: 'digital-hasanah-alamanda',
    orderLabel: '04',
    recordCode: 'REC-004',
    name: 'PT Digital Hasanah Indonesia',
    category: 'internship',
    categoryLabel: 'Internship',
    shortArea: 'Alamanda Tower, Cilandak Barat, Jakarta Selatan',
    address:
      'Alamanda Tower Lantai 2 Unit H1, Jl. TB. Simatupang No. 23–24, Cilandak Barat, Kecamatan Cilandak, Jakarta Selatan, DKI Jakarta 12430, Indonesia',
    googleMapsQuery:
      'Alamanda Tower, Jl. TB. Simatupang No. 23-24, Cilandak Barat, Cilandak, Jakarta Selatan, DKI Jakarta 12430, Indonesia',
    // Verified building coordinates for Alamanda Tower, Jl. TB Simatupang Kav. 23-24, Cilandak Barat
    latitude: -6.2909,
    longitude: 106.8039,
    description:
      'Bagian dari perjalanan profesional saya untuk mendapatkan pengalaman magang, memahami lingkungan kerja industri teknologi, dan mengembangkan kemampuan di bidang produk digital.',
    accuracy: 'verified',
    accuracyBadge: 'VERIFIED BUILDING',
    accuracyNote: 'Koordinat terverifikasi — Alamanda Tower, Jl. TB. Simatupang, Cilandak Barat, Jakarta Selatan',
    displayLabel: 'INTERNSHIP',
    accentColor: '#4F7CFF',
    logo: {
      src: '/assets/locations/digital-hasanah-logo.webp',
      alt: 'Official logo of PT Digital Hasanah Indonesia (DHI)',
      badgeLabel: 'INTERNSHIP RECORD',
      orientation: 'horizontal',
      surface: 'light',
    },
    companyMeta: {
      description:
        'PT Digital Hasanah Indonesia bergerak dalam layanan Managed Services, Data Center, Keamanan Siber, dan Pengembangan Aplikasi.',
      emails: ['info@digitalhasanah.co.id', 'noc@digitalhasanah.co.id'],
      phone: '+62 877 777 577 470',
    },
  },
];

export const educationLocations: PortfolioLocation[] = portfolioLocations.filter(
  (loc) => loc.category === 'education'
);
