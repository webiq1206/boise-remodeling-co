import assert from 'node:assert/strict';
import test from 'node:test';
import { EDITORIAL_DESCRIPTIONS, withBrandPageMetadata } from '../lib/brand-page-metadata.ts';
import { getAllSiteUrls } from '../lib/siteUrls.ts';

test('each authored editorial description belongs to one public page and reaches all three previews', () => {
  const pages = new Set(getAllSiteUrls().map(({ path }) => path));
  const descriptions = new Set<string>();
  for (const [path, text] of Object.entries(EDITORIAL_DESCRIPTIONS)) {
    assert.ok(pages.has(path), path);
    assert.ok(text.trim() === text && text.length > 0 && text.length <= 160, path);
    assert.match(text, /[.?]$/, path);
    assert.doesNotMatch(text, /…|[!]|\.{3}|\(?\b\d{3}\)?[\s.-]?\d{3}[\s.-]\d{4}\b/, path);
    assert.ok(!descriptions.has(text), path);
    descriptions.add(text);

    const canonical = new URL(path, 'https://boiseremodeling.co').href;
    const meta = { title: 'Original title', description: 'Clipped preview and', alternates: { canonical } };
    const result = withBrandPageMetadata(meta);
    assert.equal(result.title, meta.title, path);
    assert.deepEqual(result.alternates, meta.alternates, path);
    assert.equal(result.description, text, path);
    assert.equal(result.openGraph?.description, text, path);
    assert.equal(result.twitter?.description, text, path);
  }
  assert.ok(descriptions.size > 0);
});

test('the layout and unlisted articles retain their own descriptions', () => {
  for (const hint of ['__layout__', '/blog/new-planning-topic']) {
    const result = withBrandPageMetadata({ description: 'Existing copy.' }, hint);
    assert.equal(result.description, 'Existing copy.');
  }
});
