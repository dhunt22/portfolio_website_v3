import { render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import CardLayout from '@/app/(card)/layout';
import CardPage, { metadata } from '@/app/(card)/card/page';
import { findCopyViolations } from '@/test-utils/stanscribe';

const backdrop = jest.fn();
jest.mock('@/components/ui/ContourBackdrop', () => ({
  ContourBackdrop: (props: unknown) => {
    backdrop(props);
    return null;
  },
}));

const renderCard = () => render(<CardLayout>{(<CardPage />) as ReactNode}</CardLayout>).container;

test('a header and nothing else: two ways back to the home page, and no strip or nav', () => {
  const page = renderCard();
  const header = page.querySelector('header')!;
  expect(within(header).getByRole('link', { name: 'Devin Hunt' })).toHaveAttribute('href', '/');
  expect(within(header).getByRole('link', { name: 'devinhunt.com' })).toHaveAttribute('href', '/');
  expect(page.querySelector('nav')).toBeNull();
  expect(page.querySelector('footer')).toBeNull();
  expect(page.querySelector('.site')).not.toBeNull();
  expect(page.querySelector('main#main')).not.toBeNull();
});

test('the card: photo, name, what I do, what I am looking for', () => {
  renderCard();
  const photo = screen.getByRole('img', { name: 'Devin Hunt' });
  expect(photo).toHaveAttribute('src', '/images/card/devin-hunt.webp');
  expect(photo.className).toMatch(/\brounded-/);
  expect(screen.getByRole('heading', { level: 1, name: 'Devin Hunt' })).toBeInTheDocument();
  expect(screen.getByText('AI specialist and groundwater modeler in Sacramento.')).toBeInTheDocument();
  expect(screen.getByText('Looking for my next role in AI development or water resources.')).toBeInTheDocument();
});

test('three big buttons: save the contact, email, LinkedIn', () => {
  renderCard();
  const save = screen.getByRole('link', { name: 'Save contact' });
  expect(save).toHaveAttribute('href', '/card/devin-hunt.vcf');
  // A download attribute would send iPhone Safari to its downloads list instead of straight into Contacts.
  expect(save).not.toHaveAttribute('download');
  expect(screen.getByRole('link', { name: 'Email contact@devinhunt.com' })).toHaveAttribute('href', 'mailto:contact@devinhunt.com');
  const linkedin = screen.getByRole('link', { name: 'LinkedIn in/devinthunt' });
  expect(linkedin).toHaveAttribute('href', 'https://www.linkedin.com/in/devinthunt');
  expect(linkedin).toHaveAttribute('rel', 'noopener noreferrer');
  for (const link of [save, linkedin]) expect(link.className).toMatch(/\bmin-h-14\b/);
});

test('the contours are the home plate as a watermark', () => {
  renderCard();
  expect(backdrop).toHaveBeenCalledWith({ page: 'home', watermark: true });
});

test('below the card: Stan Scribe and the prisons project, then the Say hi form', () => {
  renderCard();
  const work = screen.getByRole('heading', { level: 2, name: 'Some of my work' }).closest('section')!;
  const items = within(work).getAllByRole('listitem');
  expect(items.map((li) => li.querySelector('.entry-name')?.textContent)).toEqual(['Stan Scribe', 'Environmental Justice For Prisons']);
  expect(items[0]).toHaveTextContent(/^Stan ScribeiPhone and iPadAn iOS app I built for my grandpa Stan/);
  expect(screen.getByRole('heading', { level: 2, name: 'Met at the Buehler open house? Say hi.' })).toBeInTheDocument();
  expect(screen.getByText('Leave your name and what we talked about. I’d love to continue the conversation.')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Say hi' })).toBeInTheDocument();
});

test('kept out of search results, since it is for people handed the link', () => {
  expect(metadata.robots).toEqual({ index: false, follow: true });
  expect(metadata.title).toBe('Devin Hunt');
  expect(metadata.openGraph).toMatchObject({ url: 'https://devinhunt.com/card' });
});

test('the words follow the site’s brief', () => {
  expect(findCopyViolations(renderCard().textContent ?? '')).toEqual([]);
});
