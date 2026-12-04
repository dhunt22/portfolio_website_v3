// Copyright (c) 2026 Devin Hunt contact@devinhunt.com
// app/(card)/layout.tsx
// The contact card's frame (DESIGN.md › Page blueprints › Card): the portfolio's .site scope and type, with
// only a header that leads back to the home page. No readout strip, nav or footer.

import Link from 'next/link';
import type { ReactNode } from 'react';
import { publicSans } from '@/app/fonts/site';

export default function CardLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${publicSans.variable} site`}>
      <a
        href="#main"
        className="sr-only bg-site-strip-ink font-site text-site-body text-site-strip focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-100 focus:px-4 focus:py-2"
      >
        Skip to content
      </a>
      <header className="flex items-center justify-between gap-x-6 px-frame py-[18px] print:hidden">
        <Link href="/" className="whitespace-nowrap font-site text-lg font-bold tracking-[-0.01em] text-ink-strong no-underline">
          Devin Hunt
        </Link>
        <Link href="/" className="font-site text-site-label text-ink-strong underline decoration-1 underline-offset-[0.2em] hover:decoration-2">
          devinhunt.com <span aria-hidden="true">→</span>
        </Link>
      </header>
      <main id="main" className="grow">
        {children}
      </main>
    </div>
  );
}
