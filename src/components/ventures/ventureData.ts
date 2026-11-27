export type VentureSlide = {
  src: string;
  fit: 'contain' | 'cover';
};

export type Venture = {
  id: 'automation' | 'assistant' | 'erp' | 'katron' | 'tusimo' | 'trenvo' | 'haust' | 'hazelift';
  name: string;
  subtitle: string;
  url: string;
  slides: VentureSlide[];
};

// Owner-supplied 3:2 artwork, in the approved 01 → 02 → 03 display order.
// Only replace a # URL when the company's approved website is available.
export const ventures: Venture[] = [
  {
    id: 'automation',
    name: 'AURTX Automation',
    subtitle: 'Residential and commercial automation for smarter homes, offices and lifestyle spaces.',
    url: 'https://www.aurtxautomation.com/',
    slides: [
      {
        src: '/assets/ventures/slides/automation/01.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/automation/02.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/automation/03.png',
        fit: 'contain',
      },
    ],
  },
  {
    id: 'assistant',
    name: 'AURTX Digital Assistant',
    subtitle: 'SaaS and WhatsApp intelligence',
    url: 'https://www.aurtxdigital.com/',
    slides: [
      {
        src: '/assets/ventures/slides/assistant/01.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/assistant/02.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/assistant/03.png',
        fit: 'contain',
      },
    ],
  },
  {
    id: 'erp',
    name: 'AURTX ERP',
    subtitle: 'Cloud ERP for business operations',
    url: 'https://www.aurtxerp.com/',
    slides: [
      {
        src: '/assets/ventures/slides/erp/01.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/erp/02.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/erp/03.png',
        fit: 'contain',
      },
    ],
  },
  {
    id: 'katron',
    name: 'Katron',
    subtitle: 'Automotive Intelligence',
    url: '#',
    slides: [
      {
        src: '/assets/ventures/slides/katron/01.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/katron/02.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/katron/03.png',
        fit: 'contain',
      },
    ],
  },
  {
    id: 'tusimo',
    name: 'Tusimo Ads',
    subtitle: 'Digital marketing and brand growth',
    url: '#',
    slides: [
      {
        src: '/assets/ventures/slides/tusimo/01.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/tusimo/02.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/tusimo/03.png',
        fit: 'contain',
      },
    ],
  },
  {
    id: 'haust',
    name: 'HAUST Technologies',
    subtitle: 'AI systems and software development',
    url: '#',
    slides: [
      {
        src: '/assets/ventures/slides/haust/01.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/haust/02.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/haust/03.png',
        fit: 'contain',
      },
    ],
  },
  {
    id: 'trenvo',
    name: 'Trenvo',
    subtitle: 'Brand development and creative production',
    url: 'https://www.trenvomedia.com/',
    slides: [
      {
        src: '/assets/ventures/slides/trenvo/01.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/trenvo/02.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/trenvo/03.png',
        fit: 'contain',
      },
    ],
  },
  {
    id: 'hazelift',
    name: 'Hazelift',
    subtitle: 'Industrial engineering and process automation',
    url: 'https://www.hazelift.com/',
    slides: [
      {
        src: '/assets/ventures/slides/hazelift/01.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/hazelift/02.png',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/hazelift/03.png',
        fit: 'contain',
      },
    ],
  },
];
