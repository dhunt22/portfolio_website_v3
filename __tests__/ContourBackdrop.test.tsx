// Copyright (c) 2026 Devin Hunt contact@devinhunt.com
// __tests__/ContourBackdrop.test.tsx
// The fixed contour plate and the veil over it must reach the bottom of the window on every phone.

import { render } from '@testing-library/react';
import { ContourBackdrop } from '@/components/ui/ContourBackdrop';

beforeEach(() => {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({ matches: false, media: query, addEventListener: jest.fn(), removeEventListener: jest.fn(), addListener: jest.fn(), removeListener: jest.fn() }));
  global.fetch = jest.fn().mockResolvedValue({ ok: true, text: () => Promise.resolve('<svg><g/></svg>') } as unknown as Response);
});

afterEach(() => {
  jest.restoreAllMocks();
});

// The phone pin (--backdrop-h) comes from screen.height. Should a browser report a screen shorter than the
// window, the large viewport height is the floor, so the contours never stop above the bottom edge. On iOS
// 100lvh never exceeds the pin, so the pin still holds the plate steady.
const HEIGHT = 'height: max(var(--backdrop-h, 0px), 100lvh)';

test('the plate is at least as tall as the window, whatever height the phone pin holds', () => {
  const { container } = render(<ContourBackdrop page="interests" />);
  expect(container.querySelector('[data-contour-plate]')?.getAttribute('style')).toContain(HEIGHT);
});

test('the quiet veil is the plate’s height, so no contour shows unveiled below it', () => {
  const { container } = render(<ContourBackdrop page="interests" quiet />);
  const veil = container.querySelector('.bg-background.fixed');
  expect(veil).not.toBeNull();
  expect(veil?.getAttribute('style')).toContain(HEIGHT);
});

test('a watermark draws the plate three times larger inside the layer, so the clearing mask on the layer keeps its place', () => {
  const { container } = render(<ContourBackdrop page="home" watermark />);
  const layer = container.querySelector<HTMLElement>('[data-contour-plate]')!;
  expect(layer.style.transform).toBe('');
  const art = layer.firstElementChild as HTMLElement;
  expect(art.style.transform).toBe('scale(3)');
  expect(art.querySelector('[style*="background-image"]')).not.toBeNull();
});

test('a watermark sits under a heavier veil than a quiet page’s', () => {
  const veil = (props: { quiet?: boolean; watermark?: boolean }) =>
    render(<ContourBackdrop page="home" {...props} />).container.querySelector<HTMLElement>('.bg-background.fixed')!.style.opacity;
  expect(veil({ watermark: true })).toBe('0.75');
  expect(veil({ quiet: true })).toBe('0.6');
});

test('without a watermark the plate is drawn at its own scale', () => {
  const { container } = render(<ContourBackdrop page="home" />);
  expect(container.querySelector<HTMLElement>('[data-contour-plate] > div')!.style.transform).toBe('');
});
