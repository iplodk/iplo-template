import type { CustomerSiteConfig } from '@iplo/template/types/site';

export const toemrerConfig: CustomerSiteConfig = {
  meta: {
    lang: 'da',
    title: 'Møller Tømrer & Byggefirma | Kvalitetstømrer i Vejle & Trekantområdet',
    description: 'Solidt tømrerarbejde med Byg Garanti. Vi udfører tagarbejde, træterrasser, vinduesudskiftning og renovering i Vejle og omegn. Få et uforpligtende tilbud.'
  },
  theme: {
    // Robust håndværker-palette: Stålgrå, dyb navy, varm ravfarvet sikkerhedsaccent
    colorPaper: '#f8fafc',
    colorSurface: '#edf2f7',
    colorDark: '#0f172a',
    colorText: '#1e293b',
    colorTextMuted: '#64748b',
    colorTextOnDark: '#f8fafc',
    colorAccent: '#d97706',
    colorAccentText: '#ffffff',

    fontHeading: "'Plus Jakarta Sans', sans-serif",
    fontHeadingFamily: 'Plus+Jakarta+Sans:wght@600;700;800',
    fontBody: "'Inter', sans-serif",
    fontBodyFamily: 'Inter:wght@400;500;600',

    radiusBase: '6px',
    radiusImage: '8px'
  },
  company: {
    name: 'Møller Tømrer & Byg',
    tagline: 'Solidt tømrerarbejde og holdbare løsninger i Vejle og Trekantområdet.',
    description: 'Vi er et lokalt tømrerfirma med fokus på ordentlige aftaler, godt håndværk og gennemskuelige priser. Medlem af Byg Garanti.',
    cvr: '38912456',
    phone: '75 82 14 00',
    address: {
      street: 'Smedevænget 12',
      postalCode: '7100',
      city: 'Vejle'
    },
    primaryAction: 'quote',
    quoteUrl: '#tilbud'
  },
  navLinks: [
    { label: 'Ydelser', href: '#ydelser' },
    { label: 'Projekter', href: '#projekter' },
    { label: 'Anmeldelser', href: '#anmeldelser' },
    { label: 'Få tilbud', href: '#tilbud' }
  ],
  schedule: {
    caption: 'Telefontid',
    summary: 'Hverdage 07:00 – 16:00',
    note: 'Besigtigelse og udførelse efter aftale i Trekantområdet'
  },
  trustBadges: [
    {
      icon: 'shield',
      title: 'Medlem af Byg Garanti',
      description: 'Dækker dit arbejde med op til 50.000 kr. ved fejl og mangler.'
    },
    {
      icon: 'tools',
      title: 'Skriftlig fastprisaftale',
      description: 'Klar tidsplan og fast pris – ingen ubehagelige ekstraregninger.'
    },
    {
      icon: 'check',
      title: 'Ingen forudbetaling',
      description: 'Du faktureres først, når den aftalte etape er godkendt og afleveret.'
    },
    {
      icon: 'pin',
      title: 'Lokalt i Trekantområdet',
      description: 'Kører dagligt i Vejle, Kolding, Fredericia, Middelfart og Horsens.'
    }
  ],
  services: [
    {
      title: 'Tagarbejde & Kvistmontering',
      description: 'Komplet tagrenovering, udskiftning af tagsten og tagrender, samt etablering af nye kviste og ovenlysvinduer.',
      highlights: [
        'Tegl, betontagsten og tagpap',
        'Efterisolering af loftsrum',
        '15 års garanti på tagmaterialer'
      ]
    },
    {
      title: 'Træterrasser & Carporte',
      description: 'Skræddersyede udemiljøer i lærketræ, hårdttræ (Cumaru/Ipé) eller thermo-fyr tilpasset grundens niveauer.',
      highlights: [
        'Solide punktfundamenter',
        'Skjulte skruefikseringer',
        'Indbyggede bænke og trapper'
      ]
    },
    {
      title: 'Udskiftning af vinduer & døre',
      description: 'Energioptimering af din bolig med nye lavenergivinduer og facadedøre fra førende danske producenter.',
      highlights: [
        'Træ/alufacader med 3-lags glas',
        'Minimerer dit varmetab mærkbart',
        'Inkl. indvendige tilsætninger og fugearbejde'
      ]
    },
    {
      title: 'Tilbygning & Totalrenovering',
      description: 'Fra idé til færdigt råhus eller nøglefærdig tilbygning. Vi koordinerer gerne murer, VVS og el som hovedentreprenør.',
      highlights: [
        'Samlet byggeledelse fra start til slut',
        'Løbende afleveringsforretninger',
        'Overholdelse af BR18 energikrav'
      ]
    }
  ],
  projects: [
    {
      title: 'Nyt tag og cedertræsfacade på villa',
      location: 'Bredballe, Vejle',
      year: 'Udført 2025',
      description: 'Totalrenovering af 240 m² tag med sorte keramiske falstagsten, zinkinddækninger samt ny lodret træbeklædning på facade.',
      imageUrl: '/img/toemrer/projekt1.jpg',
      imageAlt: 'Arkitekttegnet enfamiliehus med nyt sort tag og flot træbeklædning'
    },
    {
      title: 'Udvidet træterrasse i thermo-fyr',
      location: 'Kolding',
      year: 'Udført 2025',
      description: 'Specialbygget 85 m² terrasse i to niveauer med integrerede trappetrin og plantekasser direkte ud til have og udsigt.',
      imageUrl: '/img/toemrer/hero.jpg',
      imageAlt: 'Håndværker udfører flot træterrasse ved moderne hus'
    }
  ],
  reviews: [
    {
      quote: 'Thomas og hans svende skiftede vores tag på 11 dage. De ryddede pænt op hver eftermiddag og overholdt budgettet på kronen. Kæmpe anbefaling.',
      author: 'Lars & Mette K.',
      service: 'Nyt tegltag i Vejle'
    },
    {
      quote: 'Vi fik lavet en fantastisk terrasse i lærk. Rådgivningen omkring materialevalg var i top, og kvaliteten er knivskarp.',
      author: 'Henrik B.',
      service: 'Træterrasse i Kolding'
    },
    {
      quote: 'Pålidelig håndværker der tager telefonen og møder op til tiden. Sjældent syn i branchen!',
      author: 'Marianne S.',
      service: 'Udskiftning af vinduer'
    }
  ]
};
