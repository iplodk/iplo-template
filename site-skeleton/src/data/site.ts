import type { CustomerSiteConfig } from '@iplo/template/types/site';
import { priceGroups, schedule } from './editable';

// Placeholder content. Replace every value before the site goes live.
export const siteConfig: CustomerSiteConfig = {
  meta: {
    lang: 'da',
    title: 'Kundenavn',
    description: 'Beskrivelse af Kundenavn (under 160 tegn).',
  },
  theme: {
    colorPaper: '#f8fafc',
    colorSurface: '#edf2f7',
    colorDark: '#0f172a',
    colorText: '#1e293b',
    colorTextMuted: '#64748b',
    colorTextOnDark: '#f8fafc',
    colorAccent: '#0f766e',
    colorAccentText: '#ffffff',

    fontHeading: "'Plus Jakarta Sans', sans-serif",
    fontHeadingFamily: 'Plus+Jakarta+Sans:wght@600;700;800',
    fontBody: "'Inter', sans-serif",
    fontBodyFamily: 'Inter:wght@400;500;600',

    radiusBase: '6px',
    radiusImage: '8px',
  },
  company: {
    name: 'Kundenavn',
    tagline: 'Kort tagline.',
    description: 'Kort beskrivelse.',
    cvr: '00000000',
    phone: '00 00 00 00',
    address: { street: 'Vejnavn 1', postalCode: '0000', city: 'By' },
    primaryAction: 'call',
  },
  schedule,
  priceGroups,
  practicalPoints: [{ title: 'Praktisk', text: 'Skriv noget nyttigt her.' }],
};
