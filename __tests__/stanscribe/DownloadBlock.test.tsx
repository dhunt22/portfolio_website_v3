import { render, screen } from '@testing-library/react';
import { DownloadBlock } from '@/components/stanscribe/DownloadBlock';

test.each([
  ['scribe', 'Stan Scribe', 'Free 7-day trial. Pay once. No subscription.', 'https://apps.apple.com/us/app/stan-scribe/id6822377139'],
  ['light', 'Stan Scribe Light', 'Free. The simple edition.', 'https://apps.apple.com/us/app/stan-scribe-light/id6824796578'],
] as const)('%s: its name, its offer and Apple’s badge linking to its App Store page', (app, name, offer, url) => {
  const { container } = render(<DownloadBlock app={app} />);
  expect(screen.getByText(offer)).toBeInTheDocument();
  const link = screen.getByRole('link', { name: `Download ${name} on the App Store` });
  expect(link).toHaveAttribute('href', url);
  expect(link.querySelector('img')).toHaveAttribute('src', '/images/stanscribe/app-store-badge.svg');
  expect(screen.queryByText(/coming soon/i)).toBeNull();
  expect(container.querySelector('a[href*="testflight"]')).toBeNull();
});

test('without its name, the block is the badge alone', () => {
  const { container } = render(<DownloadBlock app="light" withName={false} />);
  expect(screen.queryByText('Stan Scribe Light')).toBeNull();
  expect(screen.queryByText('Free. The simple edition.')).toBeNull();
  expect(container.querySelectorAll('a')).toHaveLength(1);
});

test('a long offer wraps into even lines, and the badge sits at the foot of the tile, so two tiles’ badges stay level', () => {
  const { container } = render(<DownloadBlock app="scribe" />);
  expect(screen.getByText('Free 7-day trial. Pay once. No subscription.').className).toMatch(/\btext-balance\b/);
  const tile = container.firstElementChild!;
  expect(tile.className).toMatch(/\bflex\b/);
  expect(tile.className).toMatch(/\bflex-col\b/);
  const badge = container.querySelector('a')!.parentElement!;
  expect(badge.parentElement).toBe(tile);
  expect(badge.className).toMatch(/\bmt-auto\b/);
  // A flex wrapper, so the inline badge gets no line box under it.
  expect(badge.className).toMatch(/\bflex\b/);
});
