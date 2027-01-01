export type CertificateCategory = 'internship' | 'short-courses';

export interface CertificateCategoryMeta {
  id: CertificateCategory;
  code: string;
  title: string;
  shortLabel: string;
  description: string;
}

/**
 * Centralized E-Certificate record schema for Section 07 — Forensic Lab.
 *
 * STRICT AUTHENTICITY POLICY:
 * Only append genuine, owned electronic certificates backed by real files in
 * `public/assets/certificates/`. Use `null` whenever a field is not printed on
 * the original document. Never invent credential numbers, dates, or URLs.
 */
export interface CertificateRecord {
  /** Unique local record identifier */
  id: string;
  /** Official certificate title */
  title: string;
  /** Official issuing organization */
  issuer: string;
  /** E-certificate classification */
  category: CertificateCategory;
  /** Official program / track name printed on the certificate, or null */
  program: string | null;
  /** Official issue date printed on the certificate, or null */
  issueDate: string | null;
  /** Official completion / internship period printed on the certificate, or null */
  completionPeriod: string | null;
  /** Official predicate / grade printed on the certificate (e.g. 'BAIK'), or null */
  predicate: string | null;
  /** Official certificate number ONLY when explicitly printed on the document, else null */
  certificateNumber: string | null;
  /** High-resolution first-page preview image rendered from the original PDF, or null */
  previewImage: string | null;
  /** Direct path to the original certificate PDF in `public/assets/certificates/` */
  documentUrl: string | null;
  /** Official HTTPS verification URL from the issuing organization, or null */
  credentialUrl: string | null;
  /** Clean filename used when downloading the original PDF */
  downloadFilename?: string;
  /** Optional explicit priority for the Featured Examination Table (lowest positive wins) */
  featuredPriority?: number;
}

/**
 * Active certificate classifications matching the actual uploaded archive.
 * Additional categories (e.g. bootcamp, technical-training) can be appended
 * once authentic certificates for those tracks are added.
 */
export const CERTIFICATE_CATEGORIES: readonly CertificateCategoryMeta[] = [
  {
    id: 'internship',
    code: '01',
    title: 'INTERNSHIP',
    shortLabel: 'Internship',
    description:
      'Original industry internship completion certificate issued by the host organization.',
  },
  {
    id: 'short-courses',
    code: '02',
    title: 'SHORT COURSES',
    shortLabel: 'Short Courses',
    description:
      'Certified short classes and mini courses covering backend engineering, data analysis, UI/UX design, and digital marketing.',
  },
] as const;

/**
 * Single source of truth for all authentic e-certificates in Section 07.
 * Note: `documentUrl` references the exact unmodified PDF files stored in
 * `public/assets/certificates/`, while `previewImage` stores uncropped first-page
 * WebP previews rendered directly from those original PDFs.
 */
export const certificates: readonly CertificateRecord[] = [
  {
    id: 'pt-digital-hasanah-indonesia-internship-2024',
    title: 'Internship Certificate — PT Digital Hasanah Indonesia',
    issuer: 'PT Digital Hasanah Indonesia',
    category: 'internship',
    program: 'Praktek Kerja Lapangan (Industrial Internship)',
    issueDate: null,
    completionPeriod: 'January 2024 – March 2024',
    predicate: 'BAIK',
    certificateNumber: '001/DHI-SERT/IV/2024',
    previewImage:
      '/assets/certificates/previews/pt-digital-hasanah-indonesia-internship-2024.webp',
    documentUrl:
      '/assets/certificates/internship/pt-digital-hasanah-indonesia-internship-2024.pdf.pdf',
    credentialUrl: null,
    downloadFilename: 'pt-digital-hasanah-indonesia-internship-2024.pdf',
    featuredPriority: 1,
  },
  {
    id: 'myskill-introduction-to-backend-engineering-2023',
    title: 'Introduction to Backend Engineering',
    issuer: 'MySkill',
    category: 'short-courses',
    program: 'MySkill Short Class — Software Engineering',
    issueDate: 'May 19, 2023',
    completionPeriod: null,
    predicate: null,
    certificateNumber: '41688/WEB/LM/05/2023',
    previewImage:
      '/assets/certificates/previews/myskill-introduction-to-backend-engineering-2023.webp',
    documentUrl:
      '/assets/certificates/short-courses/myskill-introduction-to-backend-engineering-2023.pdf.pdf',
    credentialUrl: null,
    downloadFilename: 'myskill-introduction-to-backend-engineering-2023.pdf',
  },
  {
    id: 'myskill-introduction-to-data-analysis-2023',
    title: 'Introduction to Data Analysis',
    issuer: 'MySkill',
    category: 'short-courses',
    program: 'MySkill Short Class — Data Analysis',
    issueDate: 'May 16, 2023',
    completionPeriod: null,
    predicate: null,
    certificateNumber: '40318/DTA/LM/05/2023',
    previewImage:
      '/assets/certificates/previews/myskill-introduction-to-data-analysis-2023.webp',
    documentUrl:
      '/assets/certificates/short-courses/myskill-introduction-to-data-analysis-2023.pdf.pdf',
    credentialUrl: null,
    downloadFilename: 'myskill-introduction-to-data-analysis-2023.pdf',
  },
  {
    id: 'myskill-intro-to-ui-ux-design-2023',
    title: 'Intro to UI/UX Design',
    issuer: 'MySkill',
    category: 'short-courses',
    program: 'MySkill Short Class — UI/UX Design',
    issueDate: 'May 11, 2023',
    completionPeriod: null,
    predicate: null,
    certificateNumber: '39508/UIX/LM/05/2023',
    previewImage:
      '/assets/certificates/previews/myskill-intro-to-ui-ux-design-2023.webp',
    documentUrl:
      '/assets/certificates/short-courses/myskill-intro-to-ui-ux-design-2023.pdf.pdf',
    credentialUrl: null,
    downloadFilename: 'myskill-intro-to-ui-ux-design-2023.pdf',
  },
  {
    id: 'revou-intro-to-digital-marketing-2023',
    title: 'Intro to Digital Marketing',
    issuer: 'RevoU',
    category: 'short-courses',
    program: 'RevoU Mini Course — Two-week Certified Online Course',
    issueDate: 'May 12, 2023',
    completionPeriod: null,
    predicate: null,
    certificateNumber: null,
    previewImage:
      '/assets/certificates/previews/revou-intro-to-digital-marketing-2023.webp',
    documentUrl:
      '/assets/certificates/short-courses/revou-intro-to-digital-marketing-2023.pdf.pdf',
    credentialUrl: null,
    downloadFilename: 'revou-intro-to-digital-marketing-2023.pdf',
  },
] as const;
