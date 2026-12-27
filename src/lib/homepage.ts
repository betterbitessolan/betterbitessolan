import { WHATSAPP_NUMBER } from './menu';
import { whatsappLink } from './whatsapp-order';
import { NEW_MENU_ITEMS, type MenuItem } from './menu';
import { PLANS, EVERYDAY_PLANS } from './plans';

export const ORDER_CHANNELS = [
  { name: 'WhatsApp', href: whatsappLink('Hi Better Bites! I would like to place an order.'), className: 'bb-channel-whatsapp' },
  { name: 'Zomato', href: 'https://zomato.onelink.me/xqzv/dbf351gm', className: 'bb-channel-zomato' },
  { name: 'Swiggy', href: 'https://www.swiggy.com/menu/1482686?source=sharing', className: 'bb-channel-swiggy' },
] as const;

export function isLaunchItem(id: string) {
  return NEW_MENU_ITEMS.some(item => item.id === id);
}

export function getLaunchItems(menu: MenuItem[]) {
  return NEW_MENU_ITEMS.flatMap(reference => {
    const liveItem = menu.find(item => item.id === reference.id);
    return liveItem ? [liveItem] : [];
  });
}

export const HOMEPAGE_FAQS = [
  { question: 'What are your opening hours?', answer: 'Better Bites is open every day from 7:30 AM to 7:30 PM.' },
  { question: 'How can I order?', answer: 'Order on our website, through WhatsApp, or on Zomato and Swiggy.' },
  { question: 'Is the food made fresh to order?', answer: 'Yes. Your order is prepared in our cloud kitchen only after you place it.' },
  { question: 'Do you use preservatives or natural sweeteners?', answer: 'Our food has no preservatives. We use natural sweeteners such as honey and fruit, with no refined sugar.' },
  { question: 'Where can I find the nutrition values?', answer: 'Calorie, protein, carbs and good-fat values are shown on every menu item. Nutrition values are approximate.' },
  { question: 'What monthly plans are available?', answer: `Gym plans: ${PLANS.map(plan => `${plan.name}: ₹${plan.price.toLocaleString('en-IN')} (${plan.meals})`).join('; ')}. Everyday plans for students, shopkeepers and working people: ${EVERYDAY_PLANS.map(plan => `${plan.name}: ₹${plan.price.toLocaleString('en-IN')}`).join('; ')}. Every everyday plan includes one meal a day for 26 days, with rotating meals and more variety in higher tiers. Prices plus 5% GST. Visit Monthly Plans for details.` },
] as const;

export const RESTAURANT_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Restaurant',
  name: 'Better Bites',
  url: 'https://dailybetterbites.com',
  telephone: `+${WHATSAPP_NUMBER}`,
  servesCuisine: 'healthy food',
  suitableForDiet: 'https://schema.org/VegetarianDiet',
  priceRange: 'Rs',
  areaServed: { '@type': 'Place', name: 'Solan, Himachal Pradesh, PIN 173212' },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Solan',
    addressRegion: 'Himachal Pradesh',
    postalCode: '173212',
    addressCountry: 'IN',
  },
  openingHoursSpecification: [{
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: '07:30',
    closes: '19:30',
  }],
  sameAs: [
    'https://instagram.com/betterbites_solan',
    'https://zomato.onelink.me/xqzv/dbf351gm',
    'https://www.swiggy.com/menu/1482686?source=sharing',
  ],
};

export const FAQ_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: HOMEPAGE_FAQS.map(faq => ({
    '@type': 'Question', name: faq.question,
    acceptedAnswer: { '@type': 'Answer', text: faq.answer },
  })),
};