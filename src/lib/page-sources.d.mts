import type { FragmentBinding } from "./fragments.mjs";
export interface PageSource {
  path: string;
  title: string;
  description: string;
  bodyClass: string;
  cssPath: string;
  html: string;
  legacy?: boolean;
  fragmentBindings?: Record<string, FragmentBinding | undefined>;
}
export function readSiteContent(root?: string): {
  pages: PageSource[];
  redirects: { from: string; to: string; status: number }[];
};
