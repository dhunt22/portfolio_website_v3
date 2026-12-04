/** @jest-environment node */
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { GET } from '@/app/(card)/card/devin-hunt.vcf/route';
import { CARD, CARD_EVENT, CARD_PHOTO, CONTACT_PHOTO, VCARD_PATH, buildVCard } from '@/lib/card';

const PUBLIC = join(__dirname, '..', '..', 'public');
const unfold = (vcard: string) => vcard.replace(/\r\n /g, '');
const lines = (vcard: string) => unfold(vcard).split('\r\n');

describe('the saved contact', () => {
  const vcard = buildVCard('AAAA');

  test('is a vCard 3.0, the version iPhone Contacts and Android both read', () => {
    expect(vcard.startsWith('BEGIN:VCARD\r\nVERSION:3.0\r\n')).toBe(true);
    expect(vcard.endsWith('END:VCARD\r\n')).toBe(true);
  });

  test('ends every line with CRLF and folds none past 75 octets', () => {
    const long = buildVCard('A'.repeat(500));
    expect(long.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
    for (const line of long.split('\r\n')) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
    expect(lines(long)).toContain(`PHOTO;ENCODING=b;TYPE=JPEG:${'A'.repeat(500)}`);
  });

  test('carries the name, title, email, website, LinkedIn, city, where you met and the photo, and no phone', () => {
    expect(lines(vcard)).toEqual([
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Hunt;Devin;;;',
      'FN:Devin Hunt',
      'TITLE:AI Specialist and Groundwater Modeler',
      'EMAIL;TYPE=INTERNET,PREF:contact@devinhunt.com',
      'URL:https://devinhunt.com',
      'item1.URL:https://www.linkedin.com/in/devinthunt',
      'item1.X-ABLabel:LinkedIn',
      'ADR;TYPE=WORK:;;;Sacramento;CA;;United States',
      `NOTE:Met at the ${CARD_EVENT}.`,
      'PHOTO;ENCODING=b;TYPE=JPEG:AAAA',
      'END:VCARD',
      '',
    ]);
    expect(vcard).not.toMatch(/^TEL/m);
  });

  test('folds by bytes, not letters, so a line of accented words stays inside 75 octets and unfolds intact', () => {
    const event = 'Café Señor, Zürich '.repeat(5).trim();
    const vcard = buildVCard('AAAA', event);
    for (const line of vcard.split('\r\n')) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
    expect(lines(vcard)).toContain(`NOTE:Met at the ${event.replace(/,/g, '\\,')}.`);
  });

  test('escapes commas and semicolons in its words, so an event name cannot split a field', () => {
    expect(lines(buildVCard('AAAA', 'open house, Sacramento; 2026'))).toContain('NOTE:Met at the open house\\, Sacramento\\; 2026.');
    expect(lines(buildVCard('AAAA', 'one\r\ntwo\rthree\nfour'))).toContain('NOTE:Met at the one\\ntwo\\nthree\\nfour.');
  });

  test('is served at /card/devin-hunt.vcf as text/vcard, with the contact photo inside', async () => {
    expect(VCARD_PATH).toBe('/card/devin-hunt.vcf');
    const res = GET();
    expect(res.headers.get('content-type')).toBe('text/vcard; charset=utf-8');
    const photo = (await res.text()).replace(/\r\n /g, '').match(/^PHOTO;ENCODING=b;TYPE=JPEG:(.+)$/m)![1];
    const meta = await sharp(Buffer.from(photo, 'base64')).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual(['jpeg', 600, 600]);
  });
});

describe('the photos', () => {
  test('the page photo is the headshot, square, at its stated size', async () => {
    const meta = await sharp(join(PUBLIC, CARD_PHOTO.src)).metadata();
    expect([meta.format, meta.width, meta.height]).toEqual(['webp', CARD_PHOTO.width, CARD_PHOTO.height]);
    expect(CARD_PHOTO.width).toBe(CARD_PHOTO.height);
  });

  test('the contact photo is small enough that the vCard stays light on a phone', () => {
    const file = join(PUBLIC, CONTACT_PHOTO);
    expect(existsSync(file)).toBe(true);
    expect(statSync(file).size).toBeLessThan(64 * 1024);
  });
});

test('the card’s words are the owner’s', () => {
  expect(CARD.line).toBe('AI specialist and groundwater modeler in Sacramento.');
  expect(CARD.seeking).toBe('Looking for my next role in AI development or water resources.');
  expect(CARD.email).toBe('contact@devinhunt.com');
  expect(CARD.linkedin).toBe('https://www.linkedin.com/in/devinthunt');
  expect(CARD_EVENT).toBe('Buehler open house');
});
