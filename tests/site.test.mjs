import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const js = readFileSync(join(root, 'script.js'), 'utf8');
const scene = readFileSync(join(root, 'src/scene.js'), 'utf8');

test('one h1', () => {
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
});

test('title and description lengths', () => {
  const title = html.match(/<title>([^<]*)<\/title>/)[1];
  assert.ok(title.length >= 30 && title.length <= 60, `title is ${title.length} characters`);
  const desc = html.match(/<meta name="description" content="([^"]*)"/)[1];
  assert.ok(desc.length >= 120 && desc.length <= 160, `description is ${desc.length} characters`);
  assert.match(desc, /concept/i);
});

test('canonical matches og:url', () => {
  const canon = html.match(/<link rel="canonical" href="([^"]+)"/)[1];
  const og = html.match(/<meta property="og:url" content="([^"]+)"/)[1];
  assert.equal(canon, og);
});

test('every img has alt, width and height', () => {
  const imgs = html.match(/<img\b[^>]*>/g) || [];
  assert.ok(imgs.length >= 10);
  for (const img of imgs) {
    assert.match(img, /\salt="/, img);
    assert.match(img, /\swidth="\d+"/, img);
    assert.match(img, /\sheight="\d+"/, img);
  }
});

test('every local asset path exists', () => {
  const refs = [...html.matchAll(/(?:src|href)="([^"#:?]+)(?:\?[^"]*)?"/g)].map((m) => m[1]).filter((p) => p && !p.startsWith('/'));
  assert.ok(refs.length > 3);
  for (const ref of refs) assert.ok(existsSync(join(root, ref)), `missing ${ref}`);
  assert.ok(existsSync(join(root, 'assets/js/studio.js')), 'missing 3D bundle');
});

test('no placeholder text or invented contacts', () => {
  for (const src of [html, js]) {
    assert.doesNotMatch(src, /TODO|lorem|\[X\]/i);
  }
  const phones = [...(html + js).matchAll(/\+?94[\s\d]{8,}/g)].map((m) => m[0].replace(/\D/g, ''));
  for (const p of phones) assert.equal(p, '94763651998');
  const emails = [...(html + js).matchAll(/[\w.+-]+@[\w-]+\.[\w.]+/g)].map((m) => m[0]);
  for (const e of emails) assert.equal(e, 'info@compassdigital.space');
  assert.doesNotMatch(html, /\b(review|testimonial|★|rated)\b/i);
});

test('JSON-LD parses and says it is a concept', () => {
  const raw = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1];
  const data = JSON.parse(raw);
  const org = data['@graph'].find((n) => n['@type'] === 'Organization');
  assert.match(org.description, /fictional/);
  assert.equal(org.telephone, undefined);
  assert.equal(org.address, undefined);
});

test('3D starts only after every constant it uses is declared', () => {
  const startCall = js.lastIndexOf('\nstart();');
  assert.ok(startCall > 0, 'start() must be called at the end of script.js');
  for (const m of js.matchAll(/^const (\w+)/gm)) {
    assert.ok(m.index < startCall, `const ${m[1]} is declared after start()`);
  }
  assert.equal(js.trimEnd().endsWith('start();'), true);
});

test('scene module exports createStudio and the page drives it from scroll', () => {
  assert.match(scene, /export function createStudio/);
  assert.match(js, /import\('\.\/assets\/js\/studio\.js'\)/);
  assert.match(js, /goToChapter/);
});

test('booking builds a request and never pays', () => {
  assert.match(js, /wa\.me\/\$\{CONFIG\.whatsapp\}\?text=/);
  assert.match(js, /mailto:\$\{CONFIG\.email\}/);
  assert.doesNotMatch(html + js, /checkout|card number|payment/i);
  assert.match(html, /Nothing is booked/);
});
