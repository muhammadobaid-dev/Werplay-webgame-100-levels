import { copyFile, mkdir, readdir, readFile, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { stdout } from 'node:process';

const MAX_BYTES = 5 * 1024 * 1024;
const dist = resolve('dist');
const files = await readdir(dist);

if (files.length !== 1 || files[0] !== 'index.html') {
  throw new Error(`Expected exactly dist/index.html, found: ${files.join(', ')}`);
}

const output = resolve(dist, 'index.html');
const { size } = await stat(output);
const html = await readFile(output, 'utf8');
const externalAttribute = /(?:src|href)=["'](?!data:|#)(?:https?:|\/\/|\.?\/?assets\/)/i;

if (size >= MAX_BYTES) {
  throw new Error(`Playable is ${(size / 1024 / 1024).toFixed(2)} MB; limit is 5 MB.`);
}

if (externalAttribute.test(html)) {
  throw new Error('Playable contains an external src/href resource.');
}

if (!html.includes('mraid')) {
  throw new Error('Playable is missing MRAID integration.');
}

const submissionDirectory = resolve('submission');
await mkdir(submissionDirectory, { recursive: true });
await copyFile(output, resolve(submissionDirectory, 'Bloomshift-AppLovin.html'));

stdout.write(`Verified AppLovin build: dist/index.html (${(size / 1024).toFixed(1)} KiB, single-file, offline).\n`);
