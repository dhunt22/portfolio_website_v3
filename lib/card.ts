// Copyright (c) 2026 Devin Hunt contact@devinhunt.com
// lib/card.ts
// The contact card at /card: its words, its links, the event it was made for, and the vCard it saves.

export const CARD = {
  givenName: 'Devin',
  familyName: 'Hunt',
  title: 'AI Specialist and Groundwater Modeler',
  line: 'AI specialist and groundwater modeler in Sacramento.',
  seeking: 'Looking for my next role in AI development or water resources.',
  email: 'contact@devinhunt.com',
  linkedin: 'https://www.linkedin.com/in/devinthunt',
  site: 'https://devinhunt.com',
} as const;

/** The event the card is handed out at. The next event changes this one line. */
export const CARD_EVENT = 'Buehler open house';

/** The work under the card, by portfolio id (owner, 2026-12-03). */
export const CARD_WORK = ['stan-scribe', 'prison-ej'] as const;

export const CARD_PHOTO = { src: '/images/card/devin-hunt.webp', width: 480, height: 480 } as const;
export const CONTACT_PHOTO = '/images/card/devin-hunt-contact.jpg';
export const VCARD_PATH = '/card/devin-hunt.vcf';

const escapeText = (value: string) => value.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');

/** RFC 2425 folding: no line longer than 75 octets, each continuation starting with a space. */
function fold(line: string): string {
  const parts = [line.slice(0, 75)];
  for (let i = 75; i < line.length; i += 74) parts.push(` ${line.slice(i, i + 74)}`);
  return parts.join('\r\n');
}

/** A vCard 3.0 for the card. `photo` is the contact photo's JPEG, base64. */
export function buildVCard(photo: string, event: string = CARD_EVENT): string {
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${CARD.familyName};${CARD.givenName};;;`,
    `FN:${CARD.givenName} ${CARD.familyName}`,
    `TITLE:${escapeText(CARD.title)}`,
    `EMAIL;TYPE=INTERNET,PREF:${CARD.email}`,
    `URL:${CARD.site}`,
    // Grouped with a label, so Contacts names the link LinkedIn on both iPhone and Android.
    `item1.URL:${CARD.linkedin}`,
    'item1.X-ABLabel:LinkedIn',
    'ADR;TYPE=WORK:;;;Sacramento;CA;;United States',
    `NOTE:${escapeText(`Met at the ${event}.`)}`,
    `PHOTO;ENCODING=b;TYPE=JPEG:${photo}`,
    'END:VCARD',
  ]
    .map(fold)
    .join('\r\n')
    .concat('\r\n');
}
