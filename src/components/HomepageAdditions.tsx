import { Button } from '@/components/ui/button';
import { HOMEPAGE_FAQS, ORDER_CHANNELS } from '@/lib/homepage';

export function VegMark() {
  return <span className="bb-veg-mark" role="img" aria-label="Vegetarian"><span /></span>;
}

export function MobileOrderBar() {
  return (
    <nav className="bb-mobile-order-bar" aria-label="Mobile ordering">
      {ORDER_CHANNELS.map(channel => (
        <Button asChild key={channel.name} className={`bb-mobile-channel ${channel.className}`}>
          <a href={channel.href} target="_blank" rel="noopener noreferrer">{channel.name}</a>
        </Button>
      ))}
    </nav>
  );
}

export function HomepageFAQ() {
  return (
    <section id="faq" className="bb-home-faq" aria-labelledby="faq-heading">
      <h2 id="faq-heading">Frequently asked questions</h2>
      <div>
        {HOMEPAGE_FAQS.map(faq => (
          <details key={faq.question} className="bb-faq-item">
            <summary>{faq.question}</summary>
            <p>{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}