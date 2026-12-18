export interface PageSource {
  path: string;
  title: string;
  description: string;
  bodyClass: string;
  cssPath: string;
  html: string;
  legacy?: boolean;
  generatedFragments?: Record<string, string>;
  layout: string;
  headline: string;
  content: string;
  collection?: "author" | "category";
  date?: string;
  updated?: string;
  lastModified: string;
  person?: string;
  image?: { src: string; alt: string };
  sourceFilePath: string;
}
export function readSiteContent(root?: string): {
  pages: PageSource[];
  articles: PageSource[];
  redirects: { from: string; to: string; status: number }[];
};
