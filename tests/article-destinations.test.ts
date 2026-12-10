import test from "node:test";
import assert from "node:assert/strict";
import { extractHeadingsFromHtml, injectHeadingIds } from "../lib/content-utils.ts";

test("navigation uses the actual heading targets and preserves authored links", () => {
  const source = `<h2 id="cost">What it costs</h2><h3 data-id="old">Finish</h3>
    <h2 id = 'timeline'>When <em>work</em> begins</h2>
    <h2>Finish</h2><h3 id=finish-2>Delivery</h3>`;
  const result = injectHeadingIds(source);
  assert.deepEqual(extractHeadingsFromHtml(result).map(h => h.id),
    ["cost", "finish", "timeline", "finish-3", "finish-2"]);
  assert.equal(injectHeadingIds(result), result);
});
