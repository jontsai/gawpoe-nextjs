export function renderPageHtml(
  page: {
    path: string;
    html: string;
    generatedFragments?: Record<string, string>;
  },
  fragments: Record<string, string>,
): string;
