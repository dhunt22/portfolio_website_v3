import { render, within } from '@testing-library/react';
import StanScribeLightPage from '@/app/(stanscribe)/stanscribe-light/page';
import StanScribePage from '@/app/(stanscribe)/stanscribe/page';
import { LANGUAGES } from '@/lib/stanscribe';
import { findCopyViolations } from '@/test-utils/stanscribe';

jest.mock('@/components/ui/ContourBackdrop', () => ({ ContourBackdrop: () => null }));
jest.mock('@/components/ui/HeroLoadIn', () => ({ HeroLoadIn: ({ children }: { children: unknown }) => children }));

interface FaqEntity {
  '@type': string;
  name: string;
  acceptedAnswer: { '@type': string; text: string };
}

const faqOf = (page: HTMLElement) => {
  const section = page.querySelector<HTMLElement>('#questions')!;
  const items = Array.from(section.querySelectorAll('details')).map((row) => ({
    question: row.querySelector('summary h3')!.textContent ?? '',
    answer: row.querySelector('summary + div p')!.textContent ?? '',
    row,
  }));
  const scripts = page.querySelectorAll('script[type="application/ld+json"]');
  const data = JSON.parse(scripts[0]?.textContent ?? '{}') as { '@context'?: string; '@type'?: string; mainEntity?: FaqEntity[] };
  return { section, items, scripts, data };
};

describe.each([
  ['Stan Scribe', StanScribePage, 16, 'What is Stan Scribe?', '/stanscribe/acknowledgements/', /^The captions come from open speech models that run on/],
  ['Stan Scribe Light', StanScribeLightPage, 9, 'What is Stan Scribe Light?', '/stanscribe-light/acknowledgements/', /^The captions come from an open speech model that runs on/],
] as const)('%s', (name, Page, count, first, credits, source) => {
  const renderPage = () => render(<Page />).container;

  test('its questions are the last section but Help, each a row that opens, with only the accuracy answer open', () => {
    const page = renderPage();
    const { section, items } = faqOf(page);
    expect(within(section).getByRole('heading', { level: 2, name: 'Questions and answers' })).toBeInTheDocument();
    expect(items).toHaveLength(count);
    expect(items[0].question).toBe(first);
    // "Captions can be wrong" must never be hidden, and this answer is where the line is.
    expect(items.filter(({ row }) => row.open).map(({ question }) => question)).toEqual(['How accurate are the captions?']);
    expect(items[0].row.parentElement?.className).toMatch(/\bmax-w-2xl\b/);
    const after = Array.from(page.querySelectorAll('section')).filter((other) => section.compareDocumentPosition(other) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(after.map((other) => other.id).filter((id) => id !== 'help')).toEqual([]);
    expect(page.querySelector('#help')).not.toBeNull();
  });

  test('the structured data says exactly what the page shows', () => {
    const { items, scripts, data } = faqOf(renderPage());
    expect(scripts).toHaveLength(1);
    expect(data['@context']).toBe('https://schema.org');
    expect(data['@type']).toBe('FAQPage');
    expect(data.mainEntity?.map((q) => [q['@type'], q.name, q.acceptedAnswer['@type'], q.acceptedAnswer.text])).toEqual(
      items.map(({ question, answer }) => ['Question', question, 'Answer', answer]),
    );
  });

  test('the accuracy answer keeps "they can be wrong" and credits the speech models without naming them', () => {
    const { items } = faqOf(renderPage());
    const accuracy = items.find(({ question }) => question === 'How accurate are the captions?')!;
    expect(accuracy.answer).toMatch(source);
    expect(accuracy.answer).toMatch(/they can be wrong/);
    expect(accuracy.answer).toMatch(new RegExp(`${name} is not a medical device`));
    expect(within(accuracy.row).getByRole('link', { name: 'Acknowledgements page' })).toHaveAttribute('href', credits);
  });

  test('says to ask people before starting captions', () => {
    const { items } = faqOf(renderPage());
    expect(items.find(({ question }) => question === 'Do I need to ask people before I start captions?')?.answer).toMatch(/^Yes\. Tell people the app is on\./);
  });

  test('every question and answer follows the brief, and none says how long sound is held', () => {
    const { items } = faqOf(renderPage());
    for (const { question, answer } of items) {
      expect(findCopyViolations(`${question} ${answer}`)).toEqual([]);
      for (const sentence of answer.split(/(?<=[.?!])\s+/).filter((s) => /sound|audio|record/i.test(s))) expect(sentence).not.toMatch(/\b(seconds?|minutes?|hours?)\b/);
    }
  });

  test('says how to get the best captions in your language, in the words of the app’s own support page', () => {
    const { items } = faqOf(renderPage());
    expect(items.find(({ question }) => question === 'How do I get the best captions in my language?')?.answer).toBe(
      `In ${name}, open More, then Settings, and pick the language being spoken under Language. Auto suits conversations that switch between languages. If the captions come out in the wrong language or as wrong words, pick the language.`,
    );
  });
});

test('the main page answers the three situations the owner named, then the practical questions', () => {
  const { items } = faqOf(render(<StanScribePage />).container);
  expect(items.slice(1, 4).map(({ question }) => question)).toEqual([
    'I have trouble following my family’s conversations. Will Stan Scribe help?',
    'My hearing makes it hard to stay part of a conversation. Is this for me?',
    'Can I use it at a doctor’s appointment?',
  ]);
  const doctor = items[3].answer;
  expect(doctor).toMatch(/Ask the doctor first/);
  expect(doctor).toMatch(/not to make medical decisions/);
});

test('each page lists its own app’s languages, and the main page names the five Light lacks', () => {
  const answerOn = (Page: () => React.JSX.Element) =>
    faqOf(render(<Page />).container).items.find(({ question }) => question === 'Which languages does it caption?')!.answer;
  const scribe = answerOn(StanScribePage);
  expect(scribe).toBe(
    'Arabic, Bulgarian, Chinese, Croatian, Czech, Danish, Dutch, English, Estonian, Finnish, French, German, Greek, Hungarian, Italian, Japanese, Korean, Latvian, Lithuanian, Maltese, Polish, Portuguese, Romanian, Russian, Slovak, Slovenian, Spanish, Swedish, Ukrainian and Vietnamese. Stan Scribe Light captions the same languages except Arabic, Chinese, Japanese, Korean and Vietnamese.',
  );
  const light = answerOn(StanScribeLightPage);
  expect(light).toBe(`${LANGUAGES.light.slice(0, -1).join(', ')} and ${LANGUAGES.light.at(-1)}.`);
});

test('the first caption after installing or updating can take a few minutes, on Stan Scribe’s page', () => {
  const { items } = faqOf(render(<StanScribePage />).container);
  expect(items.find(({ question }) => question === 'Does it need the internet?')?.answer).toBe(
    'No. The speech models are built into the app, so captions work in airplane mode. The first time you start captions after installing or updating the app, it can take a few minutes while your iPhone or iPad prepares the speech model.',
  );
});

test.each([
  [StanScribePage, 'What is the difference between Stan Scribe and Stan Scribe Light?', 'Both have live captions that work offline, speaker colors and names, and big text. Stan Scribe adds the Advanced speech model, focus on one voice, 23 color themes including painted ones, and themes from your own photos. Stan Scribe Light has one speech model and a black or a white page, and it is a smaller download. Stan Scribe captions 30 languages and Stan Scribe Light 25.'],
  [StanScribeLightPage, 'How is it different from Stan Scribe?', 'Light has one speech model and a black or a white page, and it is a smaller download. Stan Scribe adds the Advanced speech model, focus on one voice, 23 color themes including painted ones, and themes from your own photos. Both have the same live captions and speaker colors. Light captions 25 languages and Stan Scribe 30.'],
])('the difference answer gives both language counts and names focus on one voice (%#)', (Page, question, answer) => {
  const { items } = faqOf(render(<Page />).container);
  expect(items.find((item) => item.question === question)?.answer).toBe(answer);
});

test('the price answer says how the trial and the unlock work, and that earlier buyers keep everything', () => {
  const { items } = faqOf(render(<StanScribePage />).container);
  expect(items.find(({ question }) => question === 'Is there a subscription?')?.answer).toBe(
    'No. Stan Scribe is free to download, with a free 7-day trial of everything. After the trial, one payment unlocks it all for good, or captions keep working with the Default theme and the Basic speech model. If you bought Stan Scribe before, you keep everything. Stan Scribe Light is free. Neither has ads or a subscription.',
  );
});
