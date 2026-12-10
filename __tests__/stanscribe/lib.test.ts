/** @jest-environment node */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { APP_ICONS, APP_STORE_BADGE, APPS, BOTH_APPS_SHARE, FAVICONS, LANGUAGES, LIGHT_NOT_SURE, LIGHT_SUMMARY, SHOTS, SITE_NAME, SOCIAL_IMAGE } from '@/lib/stanscribe';
import { answerText, faq } from '@/lib/stanscribe-faq';
import { findCopyViolations } from '@/test-utils/stanscribe';

const PUBLIC = join(__dirname, '..', '..', 'public');

describe('lib/stanscribe', () => {
  test.each(Object.entries(SHOTS))('%s exists at its stated size', async (_key, shot) => {
    const file = join(PUBLIC, shot.src);
    expect(existsSync(file)).toBe(true);
    const meta = await sharp(file).metadata();
    expect([meta.width, meta.height]).toEqual([shot.width, shot.height]);
  });

  test('the themes picture says what it shows: five themes, two of them paintings', () => {
    expect(SHOTS.themes.src).toBe('/images/stanscribe/stan-scribe-painted-themes.webp');
    expect(SHOTS.themes.alt).toBe(
      "Five iPhones showing Stan Scribe's live captions in five themes, two of them paintings. Each shows the same conversation, Alex, Rosa and a third speaker planning dinner on Saturday.",
    );
  });

  test('no alt text describes a theme that does not ship', () => {
    // Forest, Mallards, Birches, Windmill and Seashell wait on their artists' permission.
    for (const shot of Object.values(SHOTS)) expect(shot.alt).not.toMatch(/forest|mallard|duck|birch|windmill|seashell/i);
  });

  test('no picture reads 4:20 (owner, 2026-11-18), and the live screens say who is talking', () => {
    for (const shot of Object.values(SHOTS)) expect(shot.alt).not.toMatch(/4:20|4 minutes 20/);
    for (const shot of [SHOTS.hero, SHOTS.liveGraphite, SHOTS.liveLarge]) expect(shot.alt).toMatch(/Alex, Rosa/);
  });

  test('alt text and file names follow the brief', () => {
    for (const shot of Object.values(SHOTS)) {
      expect(shot.alt.length).toBeGreaterThan(20);
      expect(findCopyViolations(`${shot.alt} ${shot.src}`)).toEqual([]);
    }
    expect(findCopyViolations(`${SOCIAL_IMAGE.alt} ${SOCIAL_IMAGE.url}`)).toEqual([]);
  });

  test('the social card is on Stan Scribe’s own address, with a version so previews fetch the redrawn card', () => {
    expect(SOCIAL_IMAGE.url).toBe('https://stanscribe.devinhunt.com/images/stanscribe/stan-scribe-social.jpg?v=3');
  });

  test('the social card is 1200×630', async () => {
    const file = join(PUBLIC, new URL(SOCIAL_IMAGE.url).pathname);
    const meta = await sharp(file).metadata();
    expect([meta.width, meta.height]).toEqual([1200, 630]);
  });

  test('link previews name the site Stan Scribe, and the card’s alt text says what it shows', () => {
    expect(SITE_NAME).toBe('Stan Scribe');
    expect(SOCIAL_IMAGE.alt).toBe('The name Stan Scribe and its tagline beside three iPhones showing live captions in color.');
  });

  test.each([
    [APP_ICONS.scribe.src, 512],
    [APP_ICONS.light.src, 512],
    [FAVICONS.apple, 180],
    [FAVICONS.icon, 32],
  ])('%s is a square icon of %i pixels', async (src, size) => {
    const meta = await sharp(join(PUBLIC, src)).metadata();
    expect([meta.width, meta.height]).toEqual([size, size]);
  });

  test('the shared lines are short and follow the brief', () => {
    expect(BOTH_APPS_SHARE).toBe('Both caption offline, with speaker colors and names. Stan Scribe captions 30 languages and Stan Scribe Light 25.');
    expect(LIGHT_NOT_SURE).toBe('Start with Light.');
    expect(LIGHT_SUMMARY).toBe('The same live captions and speaker colors as Stan Scribe, made simpler: one speech model, a black or a white page, and a smaller download.');
    expect(findCopyViolations(`${BOTH_APPS_SHARE} ${LIGHT_NOT_SURE} ${LIGHT_SUMMARY}`)).toEqual([]);
  });

  test('Stan Scribe captions 30 languages and Light 25, the same less five, in alphabetical order', () => {
    expect(LANGUAGES.scribe).toHaveLength(30);
    expect(LANGUAGES.light).toHaveLength(25);
    expect(LANGUAGES.scribe.filter((language) => !LANGUAGES.light.includes(language))).toEqual(['Arabic', 'Chinese', 'Japanese', 'Korean', 'Vietnamese']);
    expect(LANGUAGES.light.every((language) => LANGUAGES.scribe.includes(language))).toBe(true);
    for (const list of Object.values(LANGUAGES)) expect(list).toEqual([...list].sort());
  });

  test('Apple’s badge ships at its stated size', () => {
    const svg = readFileSync(join(PUBLIC, APP_STORE_BADGE.src), 'utf8');
    expect(svg).toMatch(/Download_on_the_App_Store_Badge/);
    expect(svg).toMatch(/viewBox="0 0 119\.66407 40"/);
    expect([APP_STORE_BADGE.width, APP_STORE_BADGE.height]).toEqual([120, 40]);
  });
});

describe('findCopyViolations', () => {
  test.each([
    'Built on Whisper.',
    'Built on Cohere’s model.',
    'Captions by Transcribe 2.',
    'Only $4.99.',
    'Fast transcription.',
    'Leave a tip.',
    'Monthly subscription.',
    'Thanks — Devin',
    'Stan Scribe Light is a trial.',
    'A Light trial.',
    'Stan Scribe Light is a free trial.',
    'Light’s trial.',
    'Light: a 7-day trial.',
    'Light, a trial edition.',
    'A trial version of Stan Scribe Light.',
    'Only €9,99.',
    'Under 10 dollars.',
    'Built with FluidAudio.',
    'A model by M87 Labs.',
  ])(
    'flags %p',
    (text) => expect(findCopyViolations(text)).not.toEqual([]),
  );

  test('allows the copy’s own denials and the FAQ question', () => {
    expect(findCopyViolations('Pay once. No subscription. Is there a subscription? No.')).toEqual([]);
  });

  test('allows the comparison table, where Light’s column follows Stan Scribe’s price', () => {
    expect(findCopyViolations('Stan Scribe Stan Scribe Light Price Free 7-day trial, then pay once Free')).toEqual([]);
  });

  test('allows Stan Scribe’s 7-day trial, the one trial there is', () => {
    expect(findCopyViolations('Free 7-day trial. Pay once. No subscription.')).toEqual([]);
    expect(findCopyViolations('Stan Scribe is free to download, with a free 7-day trial of everything. After the trial, one payment unlocks it all.')).toEqual([]);
  });
});

describe('what 1.2 changes', () => {
  test('Light’s own words never mention a trial', () => {
    const light = [APPS.light.offer, LIGHT_SUMMARY, ...faq('light').map((item) => `${item.question} ${answerText(item.answer)}`)];
    for (const words of light) expect(words).not.toMatch(/trial/i);
  });

  test('no sentence ties a language to the trial, the unlock or the Advanced model', () => {
    const words = [...faq('scribe'), ...faq('light')].map((item) => answerText(item.answer)).join(' ');
    for (const sentence of words.split(/(?<=[.?!])\s+/)) {
      if (LANGUAGES.scribe.some((language) => sentence.includes(language))) expect(sentence).not.toMatch(/trial|unlock|Advanced/);
    }
  });

  // Fails until the app repo's 1.2 legal pages are synced (npm run sync:stanscribe-legal), which happens only once
  // 1.2 is on its origin/main. That is the merge gate: the page and its Terms must describe the same version.
  test('the price words on the page and the synced Terms describe the same version', () => {
    const terms = readFileSync(join(__dirname, '..', '..', 'content', 'stanscribe-legal', 'stanscribe', 'terms.html'), 'utf8');
    expect(/7-day trial/.test(terms)).toBe(/7-day trial/.test(APPS.scribe.offer));
  });
});
