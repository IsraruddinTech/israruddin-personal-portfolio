import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  Github,
  Instagram,
  Linkedin,
  Mail,
} from 'lucide-react';
import { useState } from 'react';
import { portfolioData } from '../data/portfolio';
import {
  buildMailtoLink,
  validateContactForm,
  type ContactFormValues,
  type ContactValidationErrors,
} from '../utils/contactValidation';
import { DigitalStamp } from './motion/DigitalStamp';
import { EvidenceReveal } from './motion/EvidenceReveal';
import { PoliceLine } from './motion/PoliceLine';
import { StaggeredHeading } from './motion/StaggeredHeading';

const INITIAL_FORM: ContactFormValues = {
  name: '',
  email: '',
  subject: '',
  message: '',
};

export function ContactSection() {
  const [values, setValues] = useState<ContactFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<ContactValidationErrors>({});
  const [submitMode, setSubmitMode] = useState<'idle' | 'mailto'>('idle');
  const [lastMailtoHref, setLastMailtoHref] = useState<string>('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleChange = (field: keyof ContactFormValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitMode !== 'idle') setSubmitMode('idle');
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validation = validateContactForm(values);
    if (!validation.valid) {
      setErrors(validation.errors);
      setSubmitMode('idle');
      return;
    }

    setErrors({});
    const mailtoHref = buildMailtoLink(portfolioData.contact.email, values);
    setLastMailtoHref(mailtoHref);
    setSubmitMode('mailto');
    window.location.href = mailtoHref;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(portfolioData.contact.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      setCopiedEmail(false);
    }
  };

  const renderIcon = (id: string) => {
    switch (id) {
      case 'github':
        return <Github className="h-5 w-5" aria-hidden="true" />;
      case 'instagram':
        return <Instagram className="h-5 w-5" aria-hidden="true" />;
      case 'linkedin':
        return <Linkedin className="h-5 w-5" aria-hidden="true" />;
      default:
        return <Mail className="h-5 w-5" aria-hidden="true" />;
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-connect-heading"
      className="relative bg-[#111315] pt-20 pb-24 sm:pt-24 sm:pb-28 lg:pt-28 lg:pb-36 text-[#F1EEE4] bg-forensic-grid-dark border-t border-[#F1EEE4]/10"
    >
      {/* Subtle PoliceLine Caution Divider Accent at Top of Contact */}
      <div className="mb-14 sm:mb-16">
        <PoliceLine
          text="OPEN CHANNEL — CASE ISR-001 — READY FOR COLLABORATION"
          variant="divider"
          slow
        />
      </div>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <EvidenceReveal>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-[#F5D52A]">
              08 // DIRECT DISPATCH
            </span>
            <DigitalStamp label="OPEN FOR WORK" tone="red" tilted={false} size="sm" />
          </div>

          <StaggeredHeading
            as="h2"
            id="contact-connect-heading"
            lines={['CASE STILL OPEN?', "LET'S TALK."]}
            className="mt-4 font-display text-[clamp(2.5rem,6.8vw,5.5rem)] font-extrabold leading-[0.95] tracking-[-0.04em] text-[#F1EEE4]"
          />

          <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#A4B0A0]">
            {portfolioData.contact.description}
          </p>
        </EvidenceReveal>

        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Verified Contact Channels */}
          <div className="lg:col-span-5 divide-y divide-[#F1EEE4]/12 border-y border-[#F1EEE4]/12">
            {portfolioData.contact.socials.map((social) => {
              const resolvedHref =
                social.id === 'email' && portfolioData.contact.email
                  ? `mailto:${portfolioData.contact.email}`
                  : social.id === 'linkedin' && portfolioData.contact.linkedinUrl
                    ? portfolioData.contact.linkedinUrl
                    : social.href;

              const resolvedHandle =
                social.id === 'email' && portfolioData.contact.email
                  ? portfolioData.contact.email
                  : social.id === 'linkedin' && portfolioData.contact.linkedinUrl
                    ? portfolioData.contact.linkedinUrl.replace(/^https?:\/\/(www\.)?/, '')
                    : social.handle;

              if (resolvedHref) {
                const external = resolvedHref.startsWith('http');
                return (
                  <a
                    key={social.id}
                    href={resolvedHref}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                    className="group flex items-center justify-between gap-4 py-5 transition-colors hover:text-[#F5D52A] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5D52A]"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="text-[#F5D52A]">{renderIcon(social.id)}</span>
                      <div className="min-w-0">
                        <p className="font-display text-lg font-bold">{social.label}</p>
                        <p className="truncate font-mono text-xs text-[#A4B0A0] group-hover:text-[#F1EEE4]">
                          {resolvedHandle}
                        </p>
                      </div>
                    </div>
                    <ArrowUpRight
                      className="h-5 w-5 shrink-0 text-[#88908A] transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[#F5D52A]"
                      aria-hidden="true"
                    />
                  </a>
                );
              }

              return (
                <div
                  key={social.id}
                  className="flex items-center justify-between gap-4 py-5 opacity-75"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <span className="text-[#88908A]">{renderIcon(social.id)}</span>
                    <div className="min-w-0">
                      <p className="font-display text-lg font-bold">{social.label}</p>
                      <p className="font-mono text-xs text-[#88908A]">{resolvedHandle}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Contact Form with Honest Validation & Delivery */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="connect-name"
                    className="block font-mono text-xs uppercase tracking-wider text-[#A4B0A0]"
                  >
                    Nama
                  </label>
                  <input
                    id="connect-name"
                    type="text"
                    value={values.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    placeholder="Nama lengkap kamu"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'connect-name-err' : undefined}
                    className={`mt-2 w-full rounded-xl border bg-[#191C20] px-4 py-3.5 text-sm text-[#F1EEE4] placeholder:text-[#7A817C] focus:outline-none focus:ring-2 focus:ring-[#F5D52A]/40 ${
                      errors.name ? 'border-[#C94040]' : 'border-[#F1EEE4]/14 focus:border-[#F5D52A]'
                    }`}
                  />
                  {errors.name && (
                    <p
                      id="connect-name-err"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#E36B6B]"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="connect-email"
                    className="block font-mono text-xs uppercase tracking-wider text-[#A4B0A0]"
                  >
                    Email
                  </label>
                  <input
                    id="connect-email"
                    type="email"
                    value={values.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="kamu@domain.com"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'connect-email-err' : undefined}
                    className={`mt-2 w-full rounded-xl border bg-[#191C20] px-4 py-3.5 text-sm text-[#F1EEE4] placeholder:text-[#7A817C] focus:outline-none focus:ring-2 focus:ring-[#F5D52A]/40 ${
                      errors.email ? 'border-[#C94040]' : 'border-[#F1EEE4]/14 focus:border-[#F5D52A]'
                    }`}
                  />
                  {errors.email && (
                    <p
                      id="connect-email-err"
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-[#E36B6B]"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="connect-subject"
                  className="block font-mono text-xs uppercase tracking-wider text-[#A4B0A0]"
                >
                  Subjek
                </label>
                <input
                  id="connect-subject"
                  type="text"
                  value={values.subject}
                  onChange={(e) => handleChange('subject', e.target.value)}
                  placeholder="Ide kolaborasi, proyek web, atau peluang kerja sama"
                  aria-invalid={Boolean(errors.subject)}
                  aria-describedby={errors.subject ? 'connect-subject-err' : undefined}
                  className={`mt-2 w-full rounded-xl border bg-[#191C20] px-4 py-3.5 text-sm text-[#F1EEE4] placeholder:text-[#7A817C] focus:outline-none focus:ring-2 focus:ring-[#F5D52A]/40 ${
                    errors.subject ? 'border-[#C94040]' : 'border-[#F1EEE4]/14 focus:border-[#F5D52A]'
                  }`}
                />
                {errors.subject && (
                  <p
                    id="connect-subject-err"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-[#E36B6B]"
                  >
                    {errors.subject}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="connect-message"
                  className="block font-mono text-xs uppercase tracking-wider text-[#A4B0A0]"
                >
                  Pesan
                </label>
                <textarea
                  id="connect-message"
                  rows={4}
                  value={values.message}
                  onChange={(e) => handleChange('message', e.target.value)}
                  placeholder="Ceritakan ide, proyek, atau kesempatan yang ingin kita diskusikan..."
                  aria-invalid={Boolean(errors.message)}
                  aria-describedby={errors.message ? 'connect-message-err' : undefined}
                  className={`mt-2 w-full resize-y rounded-xl border bg-[#191C20] px-4 py-3.5 text-sm text-[#F1EEE4] placeholder:text-[#7A817C] focus:outline-none focus:ring-2 focus:ring-[#F5D52A]/40 ${
                    errors.message ? 'border-[#C94040]' : 'border-[#F1EEE4]/14 focus:border-[#F5D52A]'
                  }`}
                />
                {errors.message && (
                  <p
                    id="connect-message-err"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-[#E36B6B]"
                  >
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="pt-2 space-y-3">
                <button
                  type="submit"
                  className="group inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl bg-[#F5D52A] px-7 py-4 font-mono text-xs font-extrabold uppercase tracking-wider text-[#111315] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#FCE254] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5D52A] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{portfolioData.contact.ctaLabel}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>

                <p className="text-xs leading-relaxed text-[#88908A]">
                  Let&apos;s turn ideas into something meaningful. I&apos;ll be happy to hear from
                  you.
                </p>
              </div>

              {submitMode === 'mailto' && (
                <div
                  role="status"
                  data-testid="contact-mailto-status"
                  className="rounded-xl border border-[#F5D52A]/35 bg-[#191C20] p-4 space-y-3 text-sm text-[#F1EEE4]"
                >
                  <p className="leading-relaxed">
                    Aplikasi email perangkat kamu sedang dibuka dengan pesan yang sudah disusun
                    menuju{' '}
                    <span className="font-mono text-xs text-[#F5D52A]">
                      {portfolioData.contact.email}
                    </span>
                    . Silakan lanjutkan pengiriman melalui aplikasi email tersebut.
                  </p>
                  <p className="text-xs leading-relaxed text-[#A4B0A0]">
                    Jika aplikasi email tidak tersedia atau tidak terbuka otomatis, kamu dapat
                    menyalin alamat email secara manual di bawah ini.
                  </p>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5D52A] px-4 py-2 font-mono text-xs font-extrabold uppercase tracking-wider text-[#111315] transition-colors hover:bg-[#FCE254] cursor-pointer"
                    >
                      {copiedEmail ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Email Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Salin Email</span>
                        </>
                      )}
                    </button>
                    {lastMailtoHref && (
                      <a
                        href={lastMailtoHref}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#F1EEE4]/20 px-4 py-2 font-mono text-xs font-bold text-[#F1EEE4] transition-colors hover:border-[#F5D52A] hover:text-[#F5D52A]"
                      >
                        <span>Buka Aplikasi Email</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
