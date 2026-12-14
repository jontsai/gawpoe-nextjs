// Compare a new export with a reviewed Git revision, excluding only Next build scaffolding.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { load } from "cheerio";
import assert from "node:assert/strict";
import { readSiteContent } from "../src/lib/page-sources.mjs";
const base = process.argv[2];
if (!base || base.startsWith("-"))
  throw Error("Usage: node scripts/check-render-parity.mjs BASE_COMMIT");
const sha = execFileSync("git", ["rev-parse", "--verify", `${base}^{commit}`], {
  encoding: "utf8",
}).trim();
const normalize = (html) => {
  const $ = load(html.replace(/^(<!DOCTYPE html>)<!--[^>]+-->/i, "$1"));
  // Ignore framework transport only; preserve authored scripts and JSON-LD.
  $('script[src^="/_next/"],link[href^="/_next/"][rel="preload"][as="script"]').remove();
  $("script:not([src]):not([type])").each((_, el) => {
    if (/^(?:\(self\.__next_f=self\.__next_f\|\|\[\]\)\.push|self\.__next_f\.push)\(/.test($(el).text()))
      $(el).remove();
  });
  return $.html();
};
let count = 0;
for (const page of readSiteContent().pages) {
  const old = execFileSync(
    "git",
    ["show", `${sha}:docs${page.path}index.html`],
    { maxBuffer: 10 * 1024 * 1024 },
  ).toString();
  const current = readFileSync(`out${page.path}index.html`, "utf8");
  assert.ok(
    normalize(current) === normalize(old),
    `${page.path}: rendered DOM differs`,
  );
  const metadataPath = `src/content/pages${page.path}page.json`;
  const priorMetadata = JSON.parse(execFileSync("git", ["show", `${sha}:${metadataPath}`]));
  for (const key of ["sourceLinks", "sourceFile", "sourceTextHash", "sourceTextLength"])
    delete priorMetadata[key];
  assert.deepEqual(JSON.parse(readFileSync(metadataPath, "utf8")), priorMetadata,
    `${page.path}: retained metadata differs`);
  count++;
}
console.log(
  `${count} pages match ${sha}: content, metadata, markup and styles (Next scripts/build ID excluded).`,
);
