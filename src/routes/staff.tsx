import { createFileRoute, redirect } from '@tanstack/react-router';

export const Route = createFileRoute('/staff')({
  staticData: { sitemap: false },
  beforeLoad: () => { throw redirect({ to: '/admin', statusCode: 301, replace: true }); },
  head: () => ({ meta: [
    { title: 'Team orders — Better Bites' },
    { name: 'description', content: 'Better Bites team order management has moved to the private team panel.' },
    { property: 'og:title', content: 'Team orders — Better Bites' },
    { property: 'og:description', content: 'Private Better Bites team order management.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex' },
  ] }),
});
