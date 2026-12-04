// Copyright (c) 2026 Devin Hunt contact@devinhunt.com
// app/(card)/card/page.tsx
// The contact card handed out at events (DESIGN.md › Page blueprints › Card): photo, name, one line, three big
// buttons on the first screen; two projects and the Say hi form below it.

import type { Metadata } from 'next';
import Link from 'next/link';
import { SayHiForm } from '@/components/card/SayHiForm';
import { HighlightList } from '@/components/site/Highlights';
import { HERO, SITE_BUTTON, SITE_LINK, SITE_TYPE } from '@/components/site/type';
import { ContourBackdrop } from '@/components/ui/ContourBackdrop';
import { CARD, CARD_EVENT, CARD_PHOTO, CARD_WORK, VCARD_PATH } from '@/lib/card';
import { pageMetadata } from '@/lib/site/metadata';
import { entriesFor } from '@/lib/site/work';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  ...pageMetadata('Devin Hunt', CARD.line, '/card'),
  robots: { index: false, follow: true },
};

const ROW = 'flex min-h-14 w-full items-center justify-between gap-3 px-5 font-site text-site-body font-medium no-underline';
const OUTLINE = 'border border-ink-strong bg-background text-ink-strong transition-colors duration-150 hover:bg-ink-strong/5';
const VALUE = 'text-right text-site-label font-normal';

export default function CardPage() {
  return (
    <>
      <ContourBackdrop page="home" watermark />

      <section aria-labelledby="name" className={cn(HERO, 'gap-0 pb-16 pt-4 min-[861px]:pt-10')}>
        {/* A plain img: the photo is already cropped and sized (scripts/build-card-photo.mjs). */}
        <img
          src={CARD_PHOTO.src}
          alt="Devin Hunt"
          width={CARD_PHOTO.width}
          height={CARD_PHOTO.height}
          className="size-32 rounded-[20px] object-cover min-[861px]:size-40 min-[861px]:rounded-3xl"
        />
        <h1 id="name" className={cn(SITE_TYPE.display, 'halo mt-7')}>Devin Hunt</h1>
        <p className={cn(SITE_TYPE.lead, 'halo mt-4 max-w-[30ch]')}>{CARD.line}</p>
        <p className={cn(SITE_TYPE.body, 'halo mt-2.5 max-w-[34ch] text-ink-muted')}>{CARD.seeking}</p>
        <div className="mt-7 grid w-full max-w-104 gap-2.5">
          <a href={VCARD_PATH} className={cn(SITE_BUTTON, ROW)}>
            Save contact <span aria-hidden="true" className="text-2xl font-normal leading-none">+</span>
          </a>
          <a href={`mailto:${CARD.email}`} className={cn(ROW, OUTLINE)}>
            Email <span className={VALUE}>{CARD.email}</span>
          </a>
          <a href={CARD.linkedin} target="_blank" rel="noopener noreferrer" className={cn(ROW, OUTLINE)}>
            LinkedIn{' '}
            <span className={VALUE}>
              in/devinthunt <span aria-hidden="true">↗</span>
            </span>
          </a>
        </div>
      </section>

      <section aria-labelledby="work-title" className="band px-frame">
        <h2 id="work-title" className={SITE_TYPE.headline}>Some of my work</h2>
        <p className={cn(SITE_TYPE.label, 'mt-2')}>
          More on the <Link href="/portfolio" className={SITE_LINK}>portfolio</Link>.
        </p>
        <HighlightList entries={entriesFor(CARD_WORK)} />

        <h2 id="say-hi" className={cn(SITE_TYPE.headline, 'mt-20 max-w-[24ch]')}>Met at the {CARD_EVENT}? Say hi.</h2>
        <p className={cn(SITE_TYPE.body, 'mt-3 max-w-[56ch]')}>
          Leave your name and what we talked about. I’d love to continue the conversation.
        </p>
        <SayHiForm event={CARD_EVENT} />
      </section>
    </>
  );
}
