// Copyright (c) 2026 Devin Hunt contact@devinhunt.com

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CONTACT_PHOTO, buildVCard } from '@/lib/card';

export const dynamic = 'force-static';

export function GET() {
  const photo = readFileSync(join(process.cwd(), 'public', CONTACT_PHOTO)).toString('base64');
  return new Response(buildVCard(photo), { headers: { 'Content-Type': 'text/vcard; charset=utf-8' } });
}
