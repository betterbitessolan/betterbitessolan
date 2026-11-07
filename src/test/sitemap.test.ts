import { QueryClient } from '@tanstack/react-query';
import { createRouter } from '@tanstack/react-router';
import { describe, expect, it } from 'vitest';
import { routeTree } from '@/routeTree.gen';
import { sitemapStaticPaths, sitemapXML } from '@/lib/sitemap';

describe('public sitemap', () => {
  it('includes the homepage and subscription but excludes team access and checkout', () => {
    const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });
    expect(sitemapStaticPaths(router)).toEqual(['/', '/subscription']);
  });
  it('uses the published domain without invented modification dates', () => {
    const xml = sitemapXML('https://dailybetterbites.com', [{ path: '/' }, { path: '/subscription' }]);
    expect(xml).toContain('<loc>https://dailybetterbites.com/</loc>');
    expect(xml).toContain('<loc>https://dailybetterbites.com/subscription</loc>');
    expect(xml).not.toContain('<lastmod>');
  });
  it('rejects external and query-bearing paths', () => {
    expect(() => sitemapXML('https://dailybetterbites.com', [{ path: '//example.com' }])).toThrow('Invalid sitemap path');
    expect(() => sitemapXML('https://dailybetterbites.com', [{ path: '/?private=true' }])).toThrow('Invalid sitemap path');
  });
});