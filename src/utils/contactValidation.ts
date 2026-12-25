export interface ContactFormValues {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export interface ContactValidationErrors {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: ContactValidationErrors;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(values: ContactFormValues): ContactValidationResult {
  const errors: ContactValidationErrors = {};

  const name = values.name.trim();
  const email = values.email.trim();
  const subject = values.subject.trim();
  const message = values.message.trim();

  if (!name) {
    errors.name = 'Nama wajib diisi.';
  } else if (name.length < 2) {
    errors.name = 'Nama minimal terdiri dari 2 karakter.';
  }

  if (!email) {
    errors.email = 'Alamat email wajib diisi.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Format email tidak valid (contoh: nama@domain.com).';
  }

  if (!subject) {
    errors.subject = 'Subjek pesan wajib diisi.';
  } else if (subject.length < 3) {
    errors.subject = 'Subjek minimal terdiri dari 3 karakter.';
  }

  if (!message) {
    errors.message = 'Pesan wajib diisi.';
  } else if (message.length < 10) {
    errors.message = 'Tuliskan pesan minimal 10 karakter agar lebih jelas.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildMailtoLink(recipientEmail: string, values: ContactFormValues): string {
  const subject = encodeURIComponent(values.subject.trim());
  const body = encodeURIComponent(
    `Nama: ${values.name.trim()}\n\nEmail Pengirim: ${values.email.trim()}\n\nPesan:\n\n${values.message.trim()}`
  );
  return `mailto:${recipientEmail.trim()}?subject=${subject}&body=${body}`;
}

export function formatDraftMessage(values: ContactFormValues): string {
  return [
    `Subjek: ${values.subject.trim()}`,
    `Dari: ${values.name.trim()} (${values.email.trim()})`,
    '',
    values.message.trim(),
  ].join('\n');
}
