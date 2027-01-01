export {
  CERTIFICATE_CATEGORIES,
  certificates as forensicCertificates,
  type CertificateCategory,
  type CertificateCategoryMeta,
  type CertificateRecord as ForensicCertificate,
} from './certificates';

export const CERTIFICATE_LAB_COPY = {
  sectionCode: '07 // FORENSIC LAB',
  unitLabel: 'DOCUMENT EXAMINATION UNIT',
  headlineLine1: 'EVERY CREDENTIAL',
  headlineLine2: 'HAS A STORY.',
  supportingCopy:
    'A curated archive of original electronic certificates documenting industry internship completion and certified short courses.',
  emptyHeadline: 'AWAITING ORIGINAL CERTIFICATE.',
  emptySupporting:
    'Authentic electronic certificates will appear here once added to the archive.',
  investigatorQuote:
    'Authentic documents remain unedited — every proportion, issuer record, and trace is preserved as received.',
} as const;
