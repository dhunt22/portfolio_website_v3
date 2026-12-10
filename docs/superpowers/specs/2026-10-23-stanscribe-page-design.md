# Stan Scribe product pages — design

Date: 2026-10-23. Approved in chat by the owner the same day.

Source brief and copy (authoritative for every word and rule):
`/Users/dhunt/dev/transcript_stan/docs/marketing/stanscribe-page/README.md` and `copy.md`.
Mockups: `…/stanscribe-page/mockups/`. Generated legal pages: `/Users/dhunt/dev/transcript_stan/site/`.

## Goal

Ship `/stanscribe/` (Stan Scribe + Light, the Support and Marketing URL in App Store Connect) and
`/stanscribe-light/` (Light's Support and Marketing URL) on devinhunt.com, plus the six generated
legal pages, plus a featured panel on the homepage linking to `/stanscribe/`. The pages adopt the
site's design language (contour backdrop, Newsreader display, mono eyebrows, hairline panels) at
larger reading sizes for an older, hard-of-hearing audience.

## Owner decisions (2026-10-23)

- Pre-launch: "Coming soon to the App Store" for both apps, plus Stan Scribe's public TestFlight
  link (`https://testflight.apple.com/join/ejNyaGqJ`). Light shows Coming soon only (its beta link
  is not live).
- Homepage: a featured panel between the hero and Professional Expertise. No nav changes.
- Type: the site's fonts (Newsreader headings, Hanken body), body at 18–20px.
- FAQ: omit the optional EU-availability answer.

## Architecture

- Next routes `app/stanscribe/page.tsx` and `app/stanscribe-light/page.tsx`, inside the root layout
  (site header, footer, theme toggle).
- `trailingSlash` stays `false`. A post-export script `scripts/stanscribe-index.mjs` copies
  `out/stanscribe.html` → `out/stanscribe/index.html` and `out/stanscribe-light.html` →
  `out/stanscribe-light/index.html`, so the trailing-slash URLs App Store Connect uses resolve to
  real files on Netlify (which otherwise falls through `/* /index.html 200` to the homepage).
  Wired into both `build` and `netlify-build`. The script fails the build if a source file is
  missing.
- `scripts/sync-stanscribe-legal.mjs` copies only `privacy/`, `terms/`, `acknowledgements/` for each
  app from `../transcript_stan/site/` into `public/stanscribe/` and `public/stanscribe-light/`. It
  never copies the generated `index.html`. Files are copied byte-for-byte (never hand-edited).
  Re-run whenever the app session regenerates legal text. The copied files are committed.
- `lib/stanscribe.ts`: `RELEASED` flag (false), App Store URLs, TestFlight URL, support email,
  legal link sets per app, the language list, image metadata (src, width, height, alt from copy.md).
- `components/stanscribe/`: `DownloadBlock` (Coming soon / beta link, or App Store badge when
  `RELEASED`), `ComparisonTable`, `HelpBlock`, `LegalLinks`, `PhoneShot` (plain `next/image` with
  intrinsic width/height so there is no layout shift).
- Images: copy only the mockups used into `public/images/stanscribe/`, plus a 1200×630 JPEG social
  card made from `both-apps.webp`.
- When `RELEASED` flips to true, the download block links to the App Store pages with Apple's
  official badge (`public/images/stanscribe/app-store-badge-{black,white}.svg`, fetched from Apple's
  marketing tools; if unreachable now, the flag stays false and the launch-day steps say to add it).

## `/stanscribe/` sections (copy.md order, words unchanged)

1. Hero — eyebrow "For iPhone and iPad", h1 "Stan Scribe", tagline, intro, two download tiles, hero
   image (eager, the only non-lazy image).
2. Story — large serif quote panel, "— Devin".
3. How it works — three numbered steps beside `stan-scribe-live-graphite`.
4. What you get — feature cards interleaved with `stan-scribe-live-large`, `stan-scribe-conversation`
   + `stan-scribe-library`, and the full-width `stan-scribe-painted-themes` (painted art only inside
   the app frame).
5. Privacy — checklist panel, a separate accent-edged consent callout, Privacy Policy link.
6. Stan Scribe Light (`id="light"`) — `light-black-and-white`, copy, Coming soon, comparison table
   (real `<th scope>`; "Yes" text), "Not sure?" line.
7. Languages — 25 chips beside `stan-scribe-languages`; Apple Intelligence line.
8. Questions — all answers visible (no accordions), two columns on desktop.
9. Help and fine print — support email large, legal links for both apps, © line, Apple trademark line.

## `/stanscribe-light/`

Light hero (h1 "Stan Scribe Light", "The simple edition. Free.", Light copy, Coming soon), the Help
block directly after the hero (App Review must find a contact without scrolling past unrelated
content), `light-black-and-white`, the comparison table, a link to `/stanscribe/`, and Light's three
legal links plus the support email in the fine print.

## Homepage panel

Between the hero and Professional Expertise, `.panel`, two columns on md+: eyebrow "An app for my
grandpa", h2 "Stan Scribe", one sentence, "Meet Stan Scribe →" link (`/stanscribe/`), `both-apps`
image (lazy).

## Rules carried from the brief (enforced by tests where possible)

- Required on `/stanscribe/`: `stanscribe@devinhunt.com` (mailto), links to `/stanscribe/privacy/`,
  `/stanscribe/terms/`, `/stanscribe/acknowledgements/`; same for Light on `/stanscribe-light/`.
- Visible: "captions can be wrong" (FAQ, always open) and "Ask before you caption people".
- Banned anywhere (text, alt, metadata, file names): "Whisper" (any case); model or model-company
  names (NVIDIA, Moondream, Parakeet, Sortformer, and since 1.2 Cohere, "Transcribe" and Fluid Inference);
  prices / `$`; "tip", "donate"; "subscription" except as "No subscription"/"no … subscriptions";
  "transcription"/"transcribe" in headings; "lite", "crippled" for Light. Since 1.2 (2026-12-10) Stan Scribe
  has a free 7-day trial and a one-time unlock, so "trial" is allowed for Stan Scribe and banned within two
  words after "Light". Never say which speech model a language runs on, and give each app its own language
  count (30 and 25).
- Accessibility: alt text from copy.md on every image; body ≥18px using `text-ink-body` or stronger
  (≥7:1 in both themes, verified: light 10.3:1, dark 9.5:1 on page / 7.8:1 on card); muted text only
  for small print (≥4.5:1); one h1, headings in order; visible focus ring (existing global);
  reduced motion (existing global); works at 320px and 200% zoom with no horizontal scroll.
- Privacy of the web page: no analytics, cookies, third-party requests. Fonts are already self-hosted
  by `next/font`. No new external origins.

## Testing

- Jest (`__tests__/stanscribe/`): render both pages; assert required elements, alt text, table
  headers, heading order, `#light`; scan rendered text + alt + exported metadata for banned terms.
- Script test: the legal sync copies exactly the six folders and never an `index.html`.
- Build check: `npm run build`; `out/stanscribe/index.html` contains "Live captions for every voice."
  and all six `out/stanscribe*/{privacy,terms,acknowledgements}/index.html` exist.
- Browser: 320px, 200% zoom, light/dark, keyboard, network tab shows only the local origin.

## Out of scope

Header/footer nav changes, new contour plates, editing generated legal text, the EU FAQ line.

## Layout update (2026-10-28)

The owner asked for a polish of these pages with less left-anchoring. The words, the two faces, the
18px floor and the 7:1 rule are unchanged. The pages now have their own header (Stan Scribe, Stan
Scribe Light, Help, theme toggle) and a one-line footer ("Made by Devin Hunt") instead of the portfolio's
chrome. Each page is one centred sheet with centred section headings; the hero is centred, the download
tiles lost their boxes, the consent note lost its accent edge, and the comparison table lost its frame.
On `/stanscribe-light/` the download line shows only the status, since the h1 and tagline already name
the app and its offer. DESIGN.md › Scope has the details.

## Colour and URL update (2026-11-01)

The warm paper palette is gone: the pages take the Working Map's colours through the root tokens in
`app/globals.css`, on a white (night #1c2429) sheet, and keep their own type. The 7:1 rule still holds
(`__tests__/stanscribe/palette.test.ts`). The header gains a "Devin Hunt" link to the portfolio, beside
the name that leads back to the main Stan Scribe page. The pages stay at `devinhunt.com/stanscribe/` and
`/stanscribe-light/`; there is no separate subdomain.

## Legal pages move here (2026-11-01)

The six legal pages are no longer byte-for-byte copies of the app repo's generated HTML in `public/`. They are
routes on the Stan Scribe sheet, with its header, footer and theme toggle, at the same URLs. Their words stay
written in the app repo, because the apps bundle the same text. `npm run sync:stanscribe-legal` fetches that
repo's `origin/main`, drops each generated page's styles and nav, and writes the words to
`content/stanscribe-legal/`. This replaces the sync described under Architecture.

## The pages move to stanscribe.devinhunt.com (2026-11-11)

The owner chose the subdomain as Stan Scribe's address, which replaces "there is no separate subdomain" above.

| Page | Address | Exported file |
|---|---|---|
| Stan Scribe | `https://stanscribe.devinhunt.com/` | `stanscribe/index.html` |
| Its legal pages | `/privacy/`, `/terms/`, `/acknowledgements/` | `stanscribe/<page>/index.html` |
| Stan Scribe Light | `https://stanscribe.devinhunt.com/light/` | `stanscribe-light/index.html` |
| Its legal pages | `/light/privacy/` and so on | `stanscribe-light/<page>/index.html` |

- The routes in this repo do not move. `stanscribe.devinhunt.com` is a domain alias of the same Netlify
  site, and `netlify.toml` has one host-scoped rewrite for each address in the table.
- `devinhunt.com/stanscribe/...` and `/stanscribe-light/...` answer 301 to the matching address, so the links
  in the apps, in App Store Connect and in the legal words keep working.
- `lib/stanscribe.ts` holds the addresses. `pageUrl` gives a page's canonical URL, always on the subdomain.
  `pageHref` gives the link for this build. The production build sets `NEXT_PUBLIC_STANSCRIBE_SUBDOMAIN`
  (in `netlify.toml`) and links to the subdomain. `next dev` and deploy previews link to the routes in this
  repo, so their pages can be clicked through.
- The header reads its place from the path with `locate`, which takes both shapes. A page is built at
  `/stanscribe-light/terms` and opened at `/light/terms`, and the header must render the same at both.
- The pages link with plain `<a>`, not Next's `Link`. Next's router does not know the subdomain's paths.
- The subdomain redirects `/portfolio`, `/resume` and `/interests` to `devinhunt.com`. A test fails when a
  new route in `app/(site)/` has no such rule.

## Copy revision (2026-11-11)

The owner reviewed the page's words passage by passage and approved these changes. They replace "words
unchanged" above: the page is now ahead of `copy.md` in the app repo until the same changes land there.

- **The story** uses details the owner gave: what changed at the first dinner with captions, what the other
  app charged for, where Stan uses the app now, and what comes next (more languages, smaller and faster
  speech models, a live translation app). The owner's calls: the other app has no name and no price, the
  doctor's appointment stays, and the page has no line about funding.
- **Reworded for plain sentences:** the hero's intro, step 2, "Keeps listening", two privacy points, "What
  do I need?" and the Light page's intro. The claims are the same.
- **Headings:** "Private by design" is now "Privacy", and "Make it yours" is "Choose how it looks".
- **Cut:** "because something you use every day should be a pleasure to look at", and "keep using AI for good".
- **New rule:** no em dashes on these pages. `findCopyViolations` flags one.
- The portfolio's Stan Scribe entry tells the same story in three sentences and was reworded to match.

## Questions and answers, with structured data (2026-11-12)

The owner asked for a FAQ at the end of both pages for search and answer engines, and approved the questions
and answers. This replaces "say it once" for this section only: an answer engine quotes one answer without
the rest of the page, so three answers repeat points from Privacy.

- `lib/stanscribe-faq.ts` holds each page's list. `components/stanscribe/Faq.tsx` renders it as the
  "Questions and answers" section, every answer open, and writes the same words as schema.org `FAQPage`
  JSON-LD. A test fails if the two differ.
- The main page has 15 questions, in place of the 4 it had, still just above Help. Questions 2 to 4 are three
  situations the owner named (family conversations, staying part of a conversation, a doctor's appointment).
  The Light page has 7, after its comparison. They give it the accuracy and consent lines it lacked.
- The owner's calls: the accuracy answer credits the speech models through the Acknowledgements page and
  does not name them. The consent question reads "before I start captions". No questions about Android,
  the release date or countries.
- No answer says how long sound is held in memory. The Privacy Policy sets that figure and changed it on
  November 1. A test fails on "seconds" or "minutes" in an answer.
- Google shows FAQ rich results only for government and health sites since August 2023, so the markup is
  there for other search and answer engines, not for a change in Google's listing.

## Every address is the subdomain's (2026-11-12)

The owner asked for the proper `stanscribe.devinhunt.com` addresses everywhere. The app repo's
`legal/site.json` and `legal/site-light.json` now give them, so the legal words pulled by
`npm run sync:stanscribe-legal` link the subdomain, and a test fails if a first address comes back in them.
The link-preview image is served from the subdomain too. The first addresses still redirect: builds on
TestFlight link them.

The themes feature says why it is there again, in the owner's words for the App Store listing: "Something
you use every day should not look clinical."
Since 2026-11-16 the page counts 23 themes, and since 2026-11-17 `stan-scribe-painted-themes` is a new
picture of five themes that ship. `2026-11-12-stanscribe-listing-design.md` says why.

## Bands in place of the sheet (2026-11-12)

The owner found two things hard about reading the pages: sections ran together, and the bordered sheet
competed with the words. He chose bands with soft breaks from three options and asked for the blends at
half the height shown. Seeing it built, he asked for the gap under the hero to go, and then for the soft
side edges of the first hero to run down every section, in place of bands the full width of the window.

- Every section is a band. `Section` renders one, and the two heroes and the legal page use the same
  `BAND` padding and `BAND_COLUMN` (64rem) so their words line up.
- `.bands` in `globals.css` gives the bands two solid tones in turn, the card colour and the page ground,
  and blends each in from the tone above it over 80px (`--band-blend`). Text clears 7:1 on both tones.
- Each band's fill is its own layer (`::before`), masked so it is solid for 72rem (`--band-solid`) and
  fades out over 12rem on each side (`--band-fade`). The veiled contours show in the side margins all the
  way down. Below 72rem wide there are no margins, and the bands are solid from edge to edge. The mask is
  on the fill only, so it never touches the words.
- The hero is the first band and is filled like the rest. Its fill fades in under the header.
- Help lands on a white band on both pages, where its fine print reads best, and each page ends on a white
  band, which the footer blends from. Tests fail if a new section breaks either.
- A legal page is one white band (`band-only`), at least a window tall, so no contours show between it and
  the footer. The footer (`band-foot`) blends from white to the ground.
- The header row is as wide as a band's column, so the name lines up with the words below it.
- Checked at 320, 390, 768, 1440 and 1920 wide in both themes: no sideways scroll.

## The listing-style page (2026-11-12)

The owner asked for the pages to read as an extension of the App Store listing, and for one full-width
card in place of the bands with faded sides. `2026-11-12-stanscribe-listing-design.md` is the spec. It
replaces these parts of this file:

- "Bands in place of the sheet (2026-11-12)": the bands are plain see-through backgrounds on one card,
  with no masks and no side fades. Since 2026-11-16 the card is one flat tone with a hard top edge, so
  the two tones, the blends and the white-band rules for Help and the page's end are gone too.
- The section list under "`/stanscribe/` sections" and the layout notes after it: the order is hero, How
  it works, the story, Features, Privacy, the comparison, Questions and answers, Help.
- "every answer open" under "Questions and answers, with structured data": each question is a row that
  opens, and only the accuracy answer starts open.
- "Visible: 'captions can be wrong' (FAQ, always open) and 'Ask before you caption people'": the first
  is in the answer that starts open, and the second is the label of a Privacy row.
- "A legal page is one white band (`band-only`)": a legal page sets its title and the line under it on
  the contours, and the rest of its words on the card, as the other pages do (owner, 2026-11-12).

The copy rules, the required links and the accessibility rules in this file all stand.

## Labels and Markings page (2026-11-19)

The owner is putting both apps in the European Union's App Store. App Store Connect has an optional field under
the Digital Services Act, the Labels and Markings URL, for "labels or markings required by European Union law".
Apple shows the link on the product page of an app whose developer is a trader. The owner asked for a page to
put there "just in case for coverage", and approved the plan and its words on 2026-11-19.

| App | Address to enter in App Store Connect |
|---|---|
| Stan Scribe | `https://stanscribe.devinhunt.com/labels/` |
| Stan Scribe Light | `https://stanscribe.devinhunt.com/labels/#light` |

- One page covers both apps (the owner's choice). Light's address scrolls to the heading with `id="light"`.
  There is no `/light/labels/`.
- The page says three things about each app: it is software available only as a download, with no packaging
  and no physical parts; no label or marking required by European Union law applies to it, and it carries no
  CE marking; it is not a medical device. Questions go to stanscribe@devinhunt.com. The trader's address is
  not on the page, because Apple shows it on the listing.
- Whether a captioning app is a medical device under EU rules is a legal question this spec does not settle.
  The owner was told so, and that the third statement is the one to check with a lawyer.
- The words are written in this repo, in `content/stanscribe-site/labels.html`, because the apps do not show
  them. `npm run sync:stanscribe-legal` never touches that folder.
- The page uses the legal page's layout (`LegalWords` in `components/stanscribe/LegalPage.tsx`) and links
  Stan Scribe's three legal pages under its words. No page links to it: the App Store listing does.
- `scripts/stanscribe-index.mjs` moves the exported page to `stanscribe/labels/index.html`, and `netlify.toml`
  has one host-scoped rewrite for `/labels/`.
