// Copyright (c) 2026 Devin Hunt contact@devinhunt.com
// scripts/build-card-photo.mjs
// Crops the headshot (public/images/devin_headshot.JPG) square around the face for the card page and its
// saved contact. iPhone Contacts shows the contact photo in a circle, so the face sits in the middle.
// Run: node scripts/build-card-photo.mjs

import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const PUBLIC = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const SOURCE = join(PUBLIC, 'images', 'devin_headshot.JPG');
const FACE = { left: 5, top: 300, width: 820, height: 820 };

mkdirSync(join(PUBLIC, 'images', 'card'), { recursive: true });
const square = () => sharp(SOURCE).rotate().extract(FACE);
await square().resize(480, 480).webp({ quality: 80 }).toFile(join(PUBLIC, 'images', 'card', 'devin-hunt.webp'));
await square().resize(600, 600).jpeg({ quality: 80, mozjpeg: true }).toFile(join(PUBLIC, 'images', 'card', 'devin-hunt-contact.jpg'));
