// Copyright (c) 2026 Devin Hunt contact@devinhunt.com
// app/(card)/card/devin-hunt.vcf/route.ts
// The card's Save contact file, written to out/card/devin-hunt.vcf at build time. Netlify serves it as
// text/vcard (public/_headers), which iPhone Safari opens straight into Contacts.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONTACT_PHOTO, buildVCard } from '@/lib/card';

export const dynamic = 'force-static';

export function GET() {
  const photo = readFileSync(join(process.cwd(), 'public', CONTACT_PHOTO)).toString('base64');
  return new Response(buildVCard(photo), { headers: { 'Content-Type': 'text/vcard; charset=utf-8' } });
}
