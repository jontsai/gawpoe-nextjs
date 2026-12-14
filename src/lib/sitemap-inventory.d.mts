export function sitemapInventory(root?: string): {
  routes: { path: string; sourceUrl: string; sitemap: string }[];
  childSitemaps: string[];
};
