// Copyright (c) 2026 Devin Hunt contact@devinhunt.com
// test-utils/stanscribe.ts
// The Stan Scribe brief's word rules (transcript_stan/docs/marketing/stanscribe-page/README.md) as
// checks the page tests run over rendered text, alt text and metadata. Lives outside __tests__ so
// Jest doesn't collect it as a suite.

const BANNED: [RegExp, string][] = [
  [/whisper/i, 'never name the speech model'],
  [/\b(nvidia|moondream|m87|parakeet|sortformer|fluidinference|fluid inference|fluidaudio|openai|cohere)\b/i, 'no model or model-company names'],
  [/transcri/i, 'say "captions", not transcription'],
  [/[$€£]|\b\d+[.,]\d\d\b|\bdollars?\b/i, 'no prices'],
  [/\b(tip|tips|tipping|donate|donation)\b/i, 'never "tip" or "donate"'],
  [/\b(lite|crippled)\b/i, 'Light is "the simple edition"'],
  [/\bLight(?:’s|'s)?[\s,:]+(?:\S+\s+){0,2}trial\b|\bLight is an? (?:\S+ )?trial\b|\btrial (?:version|edition)\b/i, 'Light is "the simple edition", never a trial'],
  [/nothing ever leaves/i, 'that privacy claim needs its qualifier'],
  [/—/, 'no em dashes: end the sentence or use a comma'],
];

/** Every way `text` breaks the brief's word rules; empty when it follows them. */
export function findCopyViolations(text: string): string[] {
  const found = BANNED.filter(([re]) => re.test(text)).map(([re, why]) => `${why}: "${text.match(re)?.[0]}"`);
  // "subscription" only as a denial ("No subscription", "Neither has ... subscriptions") or the FAQ question.
  for (const sentence of text.split(/[.?!]\s+/)) {
    if (/subscription/i.test(sentence) && !/\b(no|neither|is there)\b/i.test(sentence)) {
      found.push(`"subscription" outside a denial: "${sentence.trim()}"`);
    }
  }
  return found;
}

/** Text nodes plus alt / aria-label / title, space-separated so sentences stay apart. */
export function pageText(root: HTMLElement): string {
  const parts: string[] = [];
  const walker = root.ownerDocument.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) parts.push(node.textContent ?? '');
  Array.from(root.querySelectorAll('[alt], [aria-label], [title]')).forEach((el) => {
    ['alt', 'aria-label', 'title'].forEach((attr) => {
      const value = el.getAttribute(attr);
      if (value) parts.push(value);
    });
  });
  return parts.join(' ').replace(/\s+/g, ' ');
}

/** Classes that break the pages' type scale (two faces, no mono, tracked caps or italics). */
export function findTypeViolations(root: HTMLElement): string[] {
  return Array.from(root.querySelectorAll('[class]'))
    .flatMap((el) => (el.getAttribute('class') ?? '').split(/\s+/))
    .filter((c) => /^(font-mono|eyebrow.*|italic|uppercase|tracking-caps|tracking-mono)$/.test(c));
}

/** Heading levels in document order, e.g. [1, 2, 3, 3, 2]. */
export function headingLevels(root: HTMLElement): number[] {
  return Array.from(root.querySelectorAll('h1, h2, h3, h4, h5, h6')).map((h) => Number(h.tagName[1]));
}
