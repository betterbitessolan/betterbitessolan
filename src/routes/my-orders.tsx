import { whatsappLink } from '@/lib/whatsapp-order';
import { createFileRoute, Link } from '@tanstack/react-router';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import logo from '@/assets/logo.jpg.asset.json';
import wordmark from '@/assets/logo-wordmark.png.asset.json';

export const Route = createFileRoute('/my-orders')({
  staticData: { sitemap: false },
  head: () => ({ meta: [
    { title: 'Order updates — Better Bites Solan' },
    { name: 'description', content: 'Ask Better Bites for your latest food or meal-plan order update on WhatsApp.' },
    { property: 'og:title', content: 'Order updates — Better Bites' },
    { property: 'og:description', content: 'Get your Better Bites order update directly on WhatsApp.' },
    { property: 'og:type', content: 'website' },
    { name: 'twitter:card', content: 'summary' },
    { name: 'robots', content: 'noindex' },
  ] }),
  component: OrderUpdatesPage,
});

const whatsappUrl = whatsappLink('Hi Better Bites! Please share an update for my order. My name and mobile number are: ');

function OrderUpdatesPage() {
  return <main className="min-h-screen bg-background text-foreground">
    <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
      <Link to="/" className="flex items-center gap-3" aria-label="Better Bites home">
        <img src={logo.url} alt="" width={48} height={48} className="rounded-full" />
        <img src={wordmark.url} alt="Better Bites" width={640} height={299} className="h-auto w-36" />
      </Link>
      <Link to="/order" className="font-medium text-primary">Order food</Link>
    </header>
    <section className="mx-auto max-w-2xl px-4 pb-16 pt-10 sm:px-6">
      <div className="rounded-lg border bg-card p-6 text-card-foreground sm:p-8">
        <h1 className="text-3xl font-semibold">Order updates</h1>
        <p className="mt-3 leading-7 text-muted-foreground">No login is needed. Message us on WhatsApp with your name and mobile number, and we’ll tell you whether your order is confirmed, being prepared, out for delivery, or delivered.</p>
        <Button asChild size="lg" className="mt-6 w-full sm:w-auto">
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"><MessageCircle />Get my order update</a>
        </Button>
        <p className="mt-4 text-sm text-muted-foreground">WhatsApp +91 93170 50565 · Open 7:30 AM–7:30 PM</p>
      </div>
    </section>
  </main>;
}
