import { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';
import { routeTree } from '@/routeTree.gen';
import { sitemapStaticPaths, sitemapXML } from '@/lib/sitemap';

describe('public sitemap', () => {
  it('includes every public content page but excludes team access and checkout', () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(sitemapStaticPaths(router)).toEqual(['/', '/about', '/contact', '/privacy', '/subscription', '/terms']);
  });
  it('uses the published domain and the public content modification date', () => {
    const xml = sitemapXML('https://dailybetterbites.com', [
      { path: '/', lastmod: '2026-12-01' },
      { path: '/subscription', lastmod: '2026-12-01' },
    ]);
    expect(xml).toContain('<loc>https://dailybetterbites.com/</loc><lastmod>2026-12-01</lastmod>');
    expect(xml).toContain('<loc>https://dailybetterbites.com/subscription</loc><lastmod>2026-12-01</lastmod>');
  });
  it('rejects external and query-bearing paths', () => {
    expect(() => sitemapXML('https://dailybetterbites.com', [{ path: '//example.com' }])).toThrow('Invalid sitemap path');
    expect(() => sitemapXML('https://dailybetterbites.com', [{ path: '/?private=true' }])).toThrow('Invalid sitemap path');
  });
});