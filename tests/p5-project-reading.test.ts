import assert from "node:assert/strict";
import test from "node:test";
import { projectReading } from "../lib/project-reading.ts";
import { getAllSiteUrls } from "../lib/siteUrls.ts";

test("editorial links connect distinct pages in the public sitemap", () => {
  const pages = new Set(getAllSiteUrls().map(({ path }) => path));
  const sentences = new Set<string>();
  for (const [from, reading] of Object.entries(projectReading)) {
    assert.ok(reading);
    const { href, before, label, after } = reading;
    assert.ok(pages.has(from), from);
    assert.ok(pages.has(href), href);
    assert.notEqual(from, href);
    assert.match(from, /^\/(blog|guides|areas)\//);
    assert.match(href, /^\/[a-z0-9/-]+$/);
    assert.ok(label.trim().length > 4 && label.trim() === label);
    const sentence = before + label + after;
    assert.ok(!sentences.has(sentence), from);
    assert.ok(sentence.endsWith(".") && !sentence.includes("  "), from);
    sentences.add(sentence);
  }
  assert.ok(sentences.size > 0);
});
