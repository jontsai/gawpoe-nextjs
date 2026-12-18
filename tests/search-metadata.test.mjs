import { test } from "node:test";
import assert from "node:assert/strict";
import {
  readFileSync,
  cpSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { load } from "cheerio";
import matter from "gray-matter";
import { readSiteContent, parseSource } from "../src/lib/page-sources.mjs";
import {
  structuredData,
  readFirm,
  serializeStructuredData,
} from "../src/lib/search-metadata.mjs";
import { sitemapInventory } from "../src/lib/sitemap-inventory.mjs";

test("exported schema identifies the visible firm, people and articles without invented authors", () => {
  const site = readSiteContent();
  const firm = readFirm();
  let people = 0,
    articles = 0;
  for (const page of site.pages) {
    const file = path.join("out", page.path, "index.html");
    const $ = load(readFileSync(file, "utf8"));
    const scripts = $('script[type="application/ld+json"]');
    assert.equal(scripts.length, 1, page.path);
    const graph = JSON.parse(scripts.text())["@graph"];
    assert.equal(graph[0]["@type"], "LegalService");
    assert.equal(graph[0].address.streetAddress, firm.address.streetAddress);
    assert.ok($("footer").text().includes(firm.address.streetAddress));
    assert.equal($('footer a[href="/trial-work/"]').length, 1);
    assert.equal($('footer a[href="#"]').length, 0);
    if (page.person) {
      people++;
      assert.equal(graph[1]["@type"], "Person");
      assert.equal(graph[1].name, $("h1").text());
      assert.equal($("main img").first().attr("alt"), page.person);
    } else if (page.layout === "article") {
      articles++;
      assert.equal(graph[1]["@type"], "Article");
      assert.equal(graph[1].datePublished, page.date);
      assert.equal(graph[1].dateModified, page.lastModified);
      assert.equal(graph[1].headline, page.headline);
      assert.ok(!("author" in graph[1]));
      assert.ok(
        Date.parse(graph[1].dateModified + "T23:59:59Z") >=
          Date.parse(page.date),
      );
    }
  }
  assert.equal(people, 7);
  assert.equal(articles, 95);
});

test("structured data cannot terminate its HTML script", () => {
  const site = readSiteContent();
  const page = {
    ...site.articles[0],
    headline: '</script><script>alert("test")</script>',
  };
  const value = structuredData(page, readFirm());
  const serialized = serializeStructuredData(value);
  assert.ok(!serialized.includes("<"));
  assert.deepEqual(JSON.parse(serialized), value);
});

test("both sitemap families use the same explicit modification dates", () => {
  const $ = load(readFileSync("out/sitemap.xml", "utf8"), { xml: true });
  const exported = new Map(
    $("url")
      .map((_, e) => [[$(e).find("loc").text(), $(e).find("lastmod").text()]])
      .get(),
  );
  for (const route of sitemapInventory().routes) {
    assert.equal(exported.get(route.sourceUrl), route.lastModified, route.path);
    const child = load(
      readFileSync("out" + new URL(route.sitemap).pathname, "utf8"),
      { xml: true },
    );
    const entry = child("url").filter(
      (_, e) => child(e).find("loc").text() === route.sourceUrl,
    );
    assert.equal(entry.find("lastmod").text(), route.lastModified, route.path);
  }
});

test("substantive dates are stable across builds and propagate article updates to listings", () => {
  const root = mkdtempSync(path.join(tmpdir(), "search-dates-"));
  try {
    cpSync("src/content", path.join(root, "src/content"), { recursive: true });
    const before = readSiteContent(root);
    const article = before.articles[0];
    const source = matter(readFileSync(article.sourceFilePath, "utf8"));
    writeFileSync(
      article.sourceFilePath,
      matter.stringify(source.content, {
        ...source.data,
        updated: "2027-01-02",
      }),
    );
    const after = readSiteContent(root);
    assert.equal(
      after.pages.find((p) => p.path === article.path).lastModified,
      "2027-01-02",
    );
    assert.equal(
      after.pages.find((p) => p.path === "/press/").lastModified,
      "2027-01-02",
    );
    assert.deepEqual(
      after.pages.map((p) => p.lastModified),
      readSiteContent(root).pages.map((p) => p.lastModified),
    );
    for (const invalid of ["today", "2026-02-30", 20261218]) {
      assert.throws(
        () =>
          parseSource(
            matter.stringify("Content", {
              title: "Test",
              description: "Test",
              layout: "home",
              updated: invalid,
            }),
            "test.html",
            { layouts: { home: {} } },
          ),
        /invalid updated date/,
      );
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
