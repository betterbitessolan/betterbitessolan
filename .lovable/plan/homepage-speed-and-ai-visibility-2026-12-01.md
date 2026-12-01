# Homepage speed and AI visibility

- Convert the three hero photos to responsive WebP, preload only the main photo, and add stable dimensions and lazy/async loading where appropriate.
- Split heavy admin, subscription, checkout, chart, and AI code out of the homepage bundle; verify the resulting homepage JavaScript size.
- Add immutable static-asset caching, short HTML caching, efficient font loading, and the Markdown discovery header/content negotiation.
- Add catalog-driven Restaurant, WebSite, and Menu structured data plus canonical and corrected social metadata on public pages.
- Add the requested contact footer, About, Contact, Terms, and Privacy pages; update the sitemap, robots.txt, and catalog-driven llms.txt.
- Run focused tests, inspect the production bundle, and browser-check the homepage and new public pages on desktop and mobile.

## Technical notes

Use the existing TanStack routes and catalog loader. Generate Markdown and structured data from shared catalog data without adding credentials or changing the current design beyond the requested footer and new pages. Use page-specific content dates for sitemap lastmod values rather than a per-request build timestamp.