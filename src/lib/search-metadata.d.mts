import type { PageSource } from "./page-sources.mjs";
export interface Firm {
  name: string;
  url: string;
  telephone: string;
  email: string;
  address: {
    streetAddress: string;
    addressLocality: string;
    addressRegion: string;
    postalCode: string;
    addressCountry: string;
  };
  sameAs: string[];
}
export function readFirm(root?: string): Firm;
export function firmContactHtml(firm: Firm): string;
export function structuredData(page: PageSource, firm: Firm): object;
export function serializeStructuredData(value: unknown): string;
