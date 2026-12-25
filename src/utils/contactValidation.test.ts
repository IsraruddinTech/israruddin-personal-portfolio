import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoLink,
  formatDraftMessage,
  validateContactForm,
} from './contactValidation';

test('rejects empty contact form with field errors', () => {
  const res = validateContactForm({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.name);
  assert.ok(res.errors.email);
  assert.ok(res.errors.subject);
  assert.ok(res.errors.message);
});

test('rejects invalid email and short message', () => {
  const res = validateContactForm({
    name: 'Nadia',
    email: 'not-an-email',
    subject: 'Kolaborasi',
    message: 'Halo',
  });
  assert.equal(res.valid, false);
  assert.equal(res.errors.name, undefined);
  assert.ok(res.errors.email);
  assert.ok(res.errors.message);
});

test('accepts valid contact form and builds properly encoded mailto URI', () => {
  const payload = {
    name: 'Nadia Putri',
    email: 'nadia@example.com',
    subject: 'Diskusi Proyek Web',
    message: 'Halo Israruddin, saya tertarik berdiskusi mengenai proyek web.',
  };
  const res = validateContactForm(payload);
  assert.equal(res.valid, true);
  assert.deepEqual(res.errors, {});

  const mailto = buildMailtoLink('israruddin.tech@gmail.com', payload);
  assert.ok(mailto.startsWith('mailto:israruddin.tech@gmail.com?subject='));
  assert.ok(mailto.includes(`subject=${encodeURIComponent('Diskusi Proyek Web')}&body=`));
  assert.ok(mailto.includes(encodeURIComponent('Nama: Nadia Putri')));
  assert.ok(mailto.includes(encodeURIComponent('Email Pengirim: nadia@example.com')));
  assert.ok(
    mailto.includes(
      encodeURIComponent('Pesan:\n\nHalo Israruddin, saya tertarik berdiskusi mengenai proyek web.')
    )
  );

  const draft = formatDraftMessage(payload);
  assert.ok(draft.includes('Nadia Putri'));
  assert.ok(draft.includes('Diskusi Proyek Web'));
});
