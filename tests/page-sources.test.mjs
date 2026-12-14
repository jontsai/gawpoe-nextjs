import { test } from "node:test";
import assert from "node:assert/strict";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
  existsSync,
  readFileSync,
  cpSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { sitemapInventory } from "../src/lib/sitemap-inventory.mjs";
import { load } from "cheerio";
import matter from "gray-matter";
import { readSiteContent, parseSource } from "../src/lib/page-sources.mjs";
import { renderPageHtml } from "../src/lib/fragments.mjs";
const schema = {
  article: true,
  layouts: { article: {} },
  authors: { editor: "Editor" },
};
const valid = {
  title: "A title",
  description: "A description",
  layout: "article",
  date: "2026-12-14",
};
const doc = (data = valid) => matter.stringify("Article body.\n", data);
test("all authored pages colocate metadata and content; articles have no presentation IDs", () => {
  const site = readSiteContent();
  assert.equal(site.articles.length, 95);
  assert.ok(site.pages.length >= 135);
  assert.equal(new Set(site.pages.map((p) => p.path)).size, site.pages.length);
  for (const page of site.pages) {
    assert.ok(existsSync(page.sourceFilePath));
    const { data } = matter(readFileSync(page.sourceFilePath, "utf8"));
    for (const key of [
      "sourceLinks",
      "sourceFile",
      "sourceTextHash",
      "sourceTextLength",
      "cssPath",
      "bodyClass",
      "fragmentBindings",
      "layoutIds",
    ])
      assert.ok(!(key in data), `${page.path}: ${key}`);
  }
});
test("frontmatter schema rejects mistakes before rendering", () => {
  assert.equal(parseSource(doc(), "example.md", schema).data.title, "A title");
  for (const [change, error] of [
    [{ date: "bad" }, /invalid date/],
    [{ title: 4 }, /title/],
    [{ layout: "missing" }, /unknown layout/],
    [{ typo: true }, /unknown field/],
    [{ author: "missing" }, /unknown author/],
    [{ image: { src: "//remote.test/a.jpg", alt: "" } }, /invalid local image/],
    [{ image: { src: "/image.jpg" } }, /missing alt/],
    [{ image: { src: "/image.jpg", alt: "", width: -1 } }, /invalid image/],
  ])
    assert.throws(
      () => parseSource(doc({ ...valid, ...change }), "example.md", schema),
      error,
    );
  assert.throws(
    () => parseSource("No metadata", "bad.md", schema),
    /missing YAML/,
  );
});
test("adding one article updates article routes, Press, sidebar and archive pagination", () => {
  const root = mkdtempSync(path.join(tmpdir(), "frontmatter-test-"));
  try {
    cpSync("src/content", path.join(root, "src/content"), { recursive: true });
    cpSync("src/data", path.join(root, "src/data"), { recursive: true });
    const file = path.join(root, "src/content/articles/new-article.md");
    writeFileSync(
      file,
      doc({ ...valid, title: "New Article", author: "nick" }),
    );
    const site = readSiteContent(root),
      newPage = site.pages.find((p) => p.path === "/new-article/");
    assert.ok(newPage);
    assert.ok(
      sitemapInventory(root).routes.some((r) => r.path === "/new-article/"),
    );
    assert.equal(site.articles[0].path, "/new-article/");
    assert.match(
      site.pages.find((p) => p.path === "/press/").html,
      /href="\/new-article\/"/,
    );
    assert.match(newPage.generatedFragments["latest-press"], /New Article/);
    assert.match(
      site.pages.find((p) => p.path === "/category/uncategorized/").html,
      /New Article/,
    );
    writeFileSync(path.join(root, "src/content/pages/page.json"), "{}");
    assert.throws(() => readSiteContent(root), /Retired page.json/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
test("navigation active state derives from route, and missing fragments fail", () => {
  const p = { path: "/team/", html: "<!--fragment:header-->" };
  const rendered = renderPageHtml(p, {
    header:
      '<nav><ul><li><a href="/team/">Team</a></li><li><a href="/press/">Press</a></li></ul></nav>',
  });
  assert.match(rendered, /current-menu-item/);
  assert.match(rendered, /href="\/team\/" aria-current="page"/);
  assert.throws(() => renderPageHtml(p, {}), /Missing shared fragment/);
});
test("retired migration entry points cannot recapture production", () => {
  for (const script of [
    "retired-import",
    "capture-live-site",
    "capture-head-and-feeds",
    "extract-fragments",
    "capture-media",
    "sync-wp-sitemap",
  ]) {
    const result = spawnSync(process.execPath, [`scripts/${script}.mjs`], {
      encoding: "utf8",
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /capture\/refresh pipeline is retired/);
  }
});
test("one common firm blurb updates every article without editing article files", () => {
  const site = readSiteContent();
  const blurb = readFileSync("src/content/fragments/about-firm.html", "utf8");
  for (const article of site.articles) {
    assert.equal(
      (article.html.match(/<!--fragment:about-firm-->/g) || []).length,
      1,
    );
    assert.ok(!article.content.includes("The firm has been recognized by"));
    const fragments = {
      header: "",
      footer: "",
      "sidebar-contact": "",
      "about-firm": blurb + "<p>Shared update probe</p>",
    };
    const rendered = renderPageHtml(article, fragments);
    assert.equal((rendered.match(/Shared update probe/g) || []).length, 1);
    assert.equal((rendered.match(/blk-about-gaw-poe/g) || []).length, 1);
  }
});
test("category archives include every article exactly once, including the final page", () => {
  const site = readSiteContent();
  const paths = [];
  for (const page of site.pages.filter((p) => p.collection === "category")) {
    const $ = load(page.html);
    $(".wp-block-post-template .wp-block-post-title a").each((_, e) =>
      paths.push($(e).attr("href")),
    );
  }
  assert.deepEqual(paths.sort(), site.articles.map((a) => a.path).sort());
});
test("invalid calendar dates and YAML field types fail clearly", () => {
  assert.throws(
    () =>
      parseSource(doc({ ...valid, date: "2026-02-31" }), "bad-date.md", schema),
    /invalid calendar date/,
  );
  assert.throws(
    () => parseSource(doc({ ...valid, seoTitle: 123 }), "bad-title.md", schema),
    /seoTitle must be a string/,
  );
});
