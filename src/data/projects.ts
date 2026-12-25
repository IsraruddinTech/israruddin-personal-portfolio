/**
 * Centralized, independent visual asset configuration for portfolio projects.
 * Website screenshots and original mascot characters are kept strictly separate
 * so replacing a website screenshot never affects the mascot asset and vice versa.
 */

export interface ProjectViewAsset {
  id: string;
  title: string;
  image: string;
  expectedPath: string;
}

export interface ProjectBrandAsset {
  name: string;
  role: string;
  image: string;
  filename: string;
  expectedPath: string;
  previewTitle: string;
}

export interface ProjectIndependentAssets {
  id: string;
  title: string;
  images: {
    cover: string;
    coverExpectedPath: string;
    coverLabel: string;
    explore?: string;
    reader?: string;
    dashboard?: string;
    views?: ProjectViewAsset[];
  };
  brand?: ProjectBrandAsset;
  mascot: {
    name: string;
    role: string;
    image: string;
    filename: string;
    expectedPath: string;
    previewTitle: string;
    sectionTitle: string;
    subtitle: string;
    characterLabel: string;
    modalLabel: string;
    uploadPrompt: string;
    bio: string;
  };
}

export const codepathProject: ProjectIndependentAssets = {
  id: 'codepath',
  title: 'CodePath',
  images: {
    cover: '/assets/projects/codepath/codepath-cover.webp',
    coverExpectedPath: 'public/assets/projects/codepath/codepath-cover.webp',
    coverLabel: 'CodePath — Main Website View',
  },
  mascot: {
    name: 'Rara',
    role: 'Original Capybara Mascot',
    image: '/assets/projects/codepath/mascot/rara-mascot.png',
    filename: 'rara-mascot.png',
    expectedPath: 'public/assets/projects/codepath/mascot/rara-mascot.png',
    previewTitle: 'Rara — CodePath Original Mascot',
    sectionTitle: 'MASCOT PROFILE — RARA',
    subtitle: 'The friendly face behind CodePath.',
    characterLabel: 'CODEPATH ORIGINAL CHARACTER',
    modalLabel: 'RARA — CODEPATH MASCOT',
    uploadPrompt: 'UPLOAD ORIGINAL RARA MASCOT',
    bio: 'Karakter capybara asli CodePath yang menemani pemula belajar pemrograman dengan pendekatan yang tenang, ramah, dan terarah.',
  },
};

export const momoBitesProject: ProjectIndependentAssets = {
  id: 'momobites',
  title: 'MomoBites',
  images: {
    cover: '/assets/projects/momobites/momobites-cover.webp',
    coverExpectedPath: 'public/assets/projects/momobites/momobites-cover.webp',
    coverLabel: 'MomoBites — Storefront & Menu',
  },
  mascot: {
    name: 'Momo',
    role: 'Original Bear-Chef Mascot',
    image: '/assets/projects/momobites/mascot/momo-mascot.png',
    filename: 'momo-mascot.png',
    expectedPath: 'public/assets/projects/momobites/mascot/momo-mascot.png',
    previewTitle: 'Momo — MomoBites Original Mascot',
    sectionTitle: 'MASCOT PROFILE — MOMO',
    subtitle: 'The warm bear-chef behind MomoBites Kitchen.',
    characterLabel: 'MOMOBITES ORIGINAL CHARACTER',
    modalLabel: 'MOMO — MOMOBITES MASCOT',
    uploadPrompt: 'UPLOAD ORIGINAL MOMO MASCOT',
    bio: 'Karakter beruang koki asli MomoBites yang menghadirkan nuansa hangat dan ramah pada pengalaman pemesanan makanan.',
  },
};

export const mangaToonProject: ProjectIndependentAssets = {
  id: 'mangatoon',
  title: 'MangaToon',
  images: {
    cover: '/assets/projects/mangatoon/mangatoon-cover.webp',
    coverExpectedPath: 'public/assets/projects/mangatoon/mangatoon-cover.webp',
    coverLabel: 'MangaToon — Homepage',
    explore: '/assets/projects/mangatoon/screenshots/mangatoon-explore.webp',
    reader: '/assets/projects/mangatoon/screenshots/mangatoon-reader.webp',
    views: [
      {
        id: 'mangatoon-cover',
        title: 'MangaToon — Homepage',
        image: '/assets/projects/mangatoon/mangatoon-cover.webp',
        expectedPath: 'public/assets/projects/mangatoon/mangatoon-cover.webp',
      },
      {
        id: 'mangatoon-explore',
        title: 'MangaToon — Explore & Genre Filter',
        image: '/assets/projects/mangatoon/screenshots/mangatoon-explore.webp',
        expectedPath: 'public/assets/projects/mangatoon/screenshots/mangatoon-explore.webp',
      },
      {
        id: 'mangatoon-reader',
        title: 'MangaToon — Vertical Comic Reader',
        image: '/assets/projects/mangatoon/screenshots/mangatoon-reader.webp',
        expectedPath: 'public/assets/projects/mangatoon/screenshots/mangatoon-reader.webp',
      },
    ],
  },
  brand: {
    name: 'MangaToon',
    role: 'Official MangaToon Wordmark',
    image: '/assets/projects/mangatoon/brand/mangatoon-wordmark.webp',
    filename: 'mangatoon-wordmark.webp',
    expectedPath: 'public/assets/projects/mangatoon/brand/mangatoon-wordmark.webp',
    previewTitle: 'MangaToon — Official Wordmark',
  },
  mascot: {
    name: 'MangaToon Mascot',
    role: 'Original Character Asset · MangaToon',
    image: '/assets/projects/mangatoon/mascot/mangatoon-mascot.png',
    filename: 'mangatoon-mascot.png',
    expectedPath: 'public/assets/projects/mangatoon/mascot/mangatoon-mascot.png',
    previewTitle: 'MangaToon — Original Mascot',
    sectionTitle: 'MASCOT PROFILE — MANGATOON',
    subtitle: 'Original character asset for MangaToon.',
    characterLabel: 'MANGATOON ORIGINAL CHARACTER',
    modalLabel: 'MANGATOON MASCOT',
    uploadPrompt: 'UPLOAD ORIGINAL MANGATOON MASCOT',
    bio: 'Aset karakter orisinal MangaToon yang terpisah dari screenshot halaman aplikasi.',
  },
};

export const cigapProject: ProjectIndependentAssets = {
  id: 'cigap',
  title: 'CIGAP',
  images: {
    cover: '/assets/projects/cigap/cigap-cover.webp',
    coverExpectedPath: 'public/assets/projects/cigap/cigap-cover.webp',
    coverLabel: 'CIGAP — Homepage',
    dashboard: '/assets/projects/cigap/cigap-dashboard.webp',
    views: [
      {
        id: 'cigap-cover',
        title: 'CIGAP — Homepage',
        image: '/assets/projects/cigap/cigap-cover.webp',
        expectedPath: 'public/assets/projects/cigap/cigap-cover.webp',
      },
      {
        id: 'cigap-dashboard',
        title: 'CIGAP — Officer Dashboard',
        image: '/assets/projects/cigap/cigap-dashboard.webp',
        expectedPath: 'public/assets/projects/cigap/cigap-dashboard.webp',
      },
    ],
  },
  brand: {
    name: 'CIGAP',
    role: 'Official CIGAP Logo',
    image: '/assets/projects/cigap/brand/cigap-logo.webp',
    filename: 'cigap-logo.webp',
    expectedPath: 'public/assets/projects/cigap/brand/cigap-logo.webp',
    previewTitle: 'CIGAP — Official Brand Logo',
  },
  mascot: {
    name: 'Min Ci',
    role: 'Original CIGAP Mascot',
    image: '/assets/projects/cigap/mascot/min-ci-mascot.png',
    filename: 'min-ci-mascot.png',
    expectedPath: 'public/assets/projects/cigap/mascot/min-ci-mascot.png',
    previewTitle: 'Min Ci — CIGAP Original Mascot',
    sectionTitle: 'MASCOT PROFILE — MIN CI',
    subtitle: 'The helpful assistant mascot of CIGAP.',
    characterLabel: 'CIGAP ORIGINAL CHARACTER',
    modalLabel: 'MIN CI — CIGAP MASCOT',
    uploadPrompt: 'UPLOAD ORIGINAL MIN CI MASCOT',
    bio: 'Karakter maskot asli CIGAP yang membantu warga menyampaikan pengaduan dan memantau status tiket laporan.',
  },
};

