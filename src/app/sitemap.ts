import type { MetadataRoute } from "next";
import { sitemapInventory } from "@/lib/sitemap-inventory.mjs";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const result = sitemapInventory().routes.map((route) => ({
    url: route.sourceUrl,
    lastModified: route.lastModified,
  }));
  return result;
}
