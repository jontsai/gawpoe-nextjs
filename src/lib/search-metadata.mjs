import { readFileSync } from "node:fs";
import path from "node:path";
import { load } from "cheerio";
import { escapeHtml } from "./content-renderer.mjs";

export function readFirm(root = process.cwd()) {
  const { firm } = JSON.parse(
    readFileSync(path.join(root, "src/content/site.json"), "utf8"),
  );
  return firm;
}

export function firmContactHtml(firm) {
  const address = firm.address;
  const result = `<address class="firm-contact has-small-font-size" style="font-style:normal"><a href="/contact-us/">${escapeHtml(address.streetAddress)}<br>${escapeHtml(address.addressLocality)}, ${escapeHtml(address.addressRegion)} ${escapeHtml(address.postalCode)}</a><br><a href="tel:${escapeHtml(firm.telephone)}">${escapeHtml(firm.telephone)}</a></address>`;
  return result;
}

export function structuredData(page, firm) {
  const url = firm.url + page.path;
  const firmId = firm.url + "/#firm";
  const organization = {
    "@type": "LegalService",
    "@id": firmId,
    name: firm.name,
    url: firm.url + "/",
    telephone: firm.telephone,
    email: firm.email,
    address: { "@type": "PostalAddress", ...firm.address },
    sameAs: firm.sameAs,
  };
  const graph = [organization];
  if (page.person) {
    const $ = load(page.html);
    const image = $("main img").first().attr("src");
    graph.push({
      "@type": "Person",
      "@id": url + "#person",
      name: page.person,
      url,
      worksFor: { "@id": firmId },
      ...(image ? { image: new URL(image, firm.url).href } : {}),
    });
  } else if (page.layout === "article") {
    graph.push({
      "@type": "Article",
      "@id": url + "#article",
      headline: page.headline,
      description: page.description,
      url,
      mainEntityOfPage: url,
      datePublished: page.date,
      dateModified: page.lastModified,
      publisher: { "@id": firmId },
      // Legacy CMS uploader IDs are not verified editorial authors.
      ...(page.image ? { image: new URL(page.image.src, firm.url).href } : {}),
    });
  }
  const result = { "@context": "https://schema.org", "@graph": graph };
  return result;
}

export function serializeStructuredData(value) {
  // Prevent content containing HTML from terminating the script element.
  const result = JSON.stringify(value).replaceAll("<", "\\u003c");
  return result;
}
