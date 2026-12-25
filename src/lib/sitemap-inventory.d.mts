export function sitemapInventory(root?: string): {
  routes: {
    path: string;
    sourceUrl: string;
    sitemap: string;
    lastModified?: string;
  }[];
  childSitemaps: string[];
};
