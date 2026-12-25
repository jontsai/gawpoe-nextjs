# Search-readiness implementation

## Goal and acceptance

Improve identification of existing firm, attorney and article content without
rewriting legal advice or changing crawler policy. Preserve current routes,
production canonicals and the responsive design.

## Implementation

- Central firm identity in site.json drives LegalService JSON-LD and footer
  address/phone. Values match the already-published Contact page.
- Seven biography files identify their displayed person and label the portrait.
  Person graphs omit unverified external profile links, admissions and titles.
- All 95 articles expose existing headline, publication date, image and publisher.
  Historical CMS uploader IDs are not represented as verified article authors.
- Safe JSON serialization prevents markup from breaking out of script elements.
- Explicit substantive revision dates feed both sitemap families. The initial
  shared date reflects the new footer contact/navigation and metadata, not a
  fictitious attorney review or a build-time timestamp.
- Homepage title/description and H1 describe litigation and appeals using the
  firm's existing practice areas. Footer Trial Work links to its existing page.
- Empty alternatives remain on decorative backgrounds and redundant icons.

## Validation

Unit/export tests cover all page graphs, visible footer identity, 95 articles,
seven portraits, script injection, invalid dates, repeated-build stability,
article-to-listing freshness and sitemap agreement. Browser checks cover footer
visibility/link behavior and metadata on mobile and desktop, alongside the
existing responsive/navigation/media suite. Existing site-wide 6px mobile
horizontal overflow is outside this change; new contact text remains in-bounds.

## Editorial and policy follow-up

Dedicated practice-page content and FAQs require editorial review. Do not add
FAQ markup without visible approved answers. External profile links need exact
identity confirmation. Directory edits and firewall/training controls are not
part of this code change. No llms.txt ranking benefit is claimed.

Publication requires a reviewed PR; preview validation does not authorize a
production merge or release. Generated docs/ is publication output, so this plan
and verification record live in verification/ rather than being lost on rebuild.
