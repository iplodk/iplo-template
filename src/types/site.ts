export interface PriceItem {
  name: string;
  description?: string;
  duration?: string; // fx "45 min"
  price: string;    // fx "495 kr."
}

export interface PriceGroup {
  title: string;
  subtitle?: string;
  defaultExpanded?: boolean; // false = lukket <details> som standard
  items: PriceItem[];
}

export interface DayScheduleItem {
  dayShort: 'Man' | 'Tir' | 'Ons' | 'Tor' | 'Fre' | 'Lør' | 'Søn';
  isOpen: boolean;
  hours?: string; // fx "08:30 - 17:00" eller "11:30 - 14:00 & 17:30 - 21:00"
  note?: string;  // fx "Efter aftale"
}

// Bagudkompatibelt alias
export type DaySchedule = DayScheduleItem;

export interface HolidayNotice {
  active: boolean;
  text: string;   // fx "Lukket i uge 43 pga. efterårsferie (20. – 26. oktober)"
  type?: 'vacation' | 'alert' | 'info';
}

export interface OpeningHoursConfig {
  summary: string; // fx "Kun onsdag & fredag" eller "Alle dage 9:00–19:00" eller "Efter aftale"
  note?: string;    // fx "Telefontid hverdage 07:00 - 09:00"
  caption?: string; // fx "Telefontid" eller "Åbningstider"
  notice?: HolidayNotice; // Særlig driftsmeddelelse / ferielukket (fx uge 43)
  preferredVariant?: 'weekstrip' | 'badge' | 'list';
  days?: DayScheduleItem[];
}

export interface ReviewItem {
  quote: string;
  author: string;
  service?: string;
}

export interface PracticalPoint {
  title: string;
  text: string;
}

export interface SiteTheme {
  // Farve-tokens
  colorPaper: string;       // Primær lys baggrund
  colorSurface: string;     // Sekundær flade (fx rosaler, lav, creme)
  colorDark: string;        // Mørk kontrastflade (fx blomme, gran, mørkegrå)
  colorText: string;        // Brødtekstfarve
  colorTextMuted: string;   // Dæmpet tekst
  colorTextOnDark: string;  // Tekst på mørk flade
  colorAccent: string;      // CTA / Handlingsfarve (knapper)
  colorAccentText: string;  // Tekstfarve på accent-knap

  // Typografi-tokens (Google Fonts)
  fontHeading: string;      // fx "'Young Serif', Georgia, serif"
  fontHeadingFamily: string;// fx "Young+Serif" til Google Fonts URL
  fontBody: string;         // fx "'Atkinson Hyperlegible Next', sans-serif"
  fontBodyFamily: string;   // fx "Atkinson+Hyperlegible+Next:wght@400;700"

  // Formsprog
  radiusBase: string;       // fx "0px", "8px", "16px", "24px"
  radiusImage?: string;     // fx "999px 999px 24px 24px" for hvælving
}

export interface I18nLocale {
  code: string;  // fx 'da' | 'de' | 'en'
  label: string; // fx 'DA' | 'DE' | 'EN'
  url: string;   // fx '/varmestuen' eller '/varmestuen/de'
}

export interface I18nConfig {
  currentLocale: string;
  availableLocales: I18nLocale[];
}

export interface TrustBadgeItem {
  icon?: 'shield' | 'check' | 'tools' | 'pin';
  title: string;
  description: string;
}

export interface ServiceItem {
  title: string;
  description: string;
  highlights?: string[];
  imageUrl?: string;
}

export interface ProjectItem {
  title: string;
  location?: string;
  year?: string;
  description: string;
  imageUrl: string;
  imageAlt?: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface CustomerSiteConfig {
  meta: {
    lang: string;
    title: string;
    description: string;
  };
  theme: SiteTheme;
  company: {
    name: string;
    tagline: string;
    description: string;
    cvr: string;
    phone: string;
    email?: string;
    address: {
      street: string;
      postalCode: string;
      city: string;
    };
    bookingUrl?: string;     // fx Planway link
    quoteUrl?: string;       // fx '#tilbud' link
    primaryAction: 'booking' | 'call' | 'quote';
  };
  navLinks?: NavLink[];
  schedule: OpeningHoursConfig;
  priceGroups?: PriceGroup[];
  reviews?: ReviewItem[];
  practicalPoints?: PracticalPoint[];
  i18n?: I18nConfig;
  trustBadges?: TrustBadgeItem[];
  services?: ServiceItem[];
  projects?: ProjectItem[];
}
