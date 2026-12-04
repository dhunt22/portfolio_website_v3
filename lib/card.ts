// Copyright (c) 2026 Devin Hunt contact@devinhunt.com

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

export const CARD_EVENT = 'Buehler open house';

export const CARD_WORK = ['stan-scribe', 'prison-ej'] as const;

export const CARD_PHOTO = { src: '/images/card/devin-hunt.webp', width: 480, height: 480 } as const;
export const CONTACT_PHOTO = '/images/card/devin-hunt-contact.jpg';
export const VCARD_PATH = '/card/devin-hunt.vcf';

const escapeText = (value: string) => value.replace(/[\\,;]/g, (c) => `\\${c}`).replace(/\r\n|\r|\n/g, '\\n');

const utf8Bytes = (text: string) => new TextEncoder().encode(text).length;

/** Folds a content line so no physical line passes 75 octets, breaking only between characters. */
function fold(line: string): string {
  const parts: string[] = [];
  let part = '';
  let size = 0;
  for (const char of line) {
    const bytes = utf8Bytes(char);
    if (size + bytes > 75) {
      parts.push(part);
      part = ' ';
      size = 1;
    }
    part += char;
    size += bytes;
  }
  return [...parts, part].join('\r\n');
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
    // Apple's item grouping, so iPhone Contacts labels this link LinkedIn rather than homepage.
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
