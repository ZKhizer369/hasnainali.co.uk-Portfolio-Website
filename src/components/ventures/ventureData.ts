export type VentureSlide = {
  src: string;
  alt: string;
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
        alt: 'AURTX Automation illustration of a modern home with smart lighting, blinds, climate, security, and gate controls',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/automation/02.png',
        alt: 'Smart home devices including wall switches, touchscreens, sensors, thermostats, and door locks',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/automation/03.png',
        alt: 'AURTX Automation living room with a voice assistant and a wall touchscreen controlling home settings',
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
        alt: 'AURTX Digital Assistant promotion showing a man holding a laptop with a client management dashboard',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/assistant/02.png',
        alt: 'AURTX Digital Assistant dashboard connected to client conversations, team activity, tasks, and AI assistance panels',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/assistant/03.png',
        alt: 'AURTX Digital Assistant task dashboard showing assignments, progress, and follow-up notifications',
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
        alt: 'AURTX ERP business setup illustration connecting company structure, users, customers, suppliers, warehouses, and opening data',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/erp/02.png',
        alt: 'AURTX ERP stock dashboard with an inventory value chart, warehouse totals, and stock transaction links',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/erp/03.png',
        alt: 'Team reviewing an AURTX ERP dashboard on a large meeting room display',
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
        alt: 'Katron vehicle connectivity illustration linking a car and mobile app to tracking, security, diagnostics, and remote controls',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/katron/02.png',
        alt: 'Hand holding the Katron vehicle control app beside a car steering wheel',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/katron/03.png',
        alt: 'Katron laptop interface reading an ECU, surrounded by tuning, diagnostics, and customisation features',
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
        alt: 'Tusimo Ads laptop dashboard with advertising performance charts and social media platform icons',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/tusimo/02.png',
        alt: 'Tusimo Ads marketing dashboard connected to advertising platforms, creative content, and campaign strategy',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/tusimo/03.png',
        alt: 'Tusimo Ads diagram linking campaign strategy, audience targeting, ad optimisation, platform ads, and performance tracking',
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
        alt: 'HAUST Technologies business dashboard with mobile sales, code, and AI assistant panels',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/haust/02.png',
        alt: 'HAUST Technologies illustration connecting a software dashboard to AI systems, custom software, SaaS, and mobile apps',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/haust/03.png',
        alt: 'HAUST Technologies workspace with a laptop displaying code and an AI assistant',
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
        alt: 'Trenvo Media laptop and phone showing digital campaign content beneath an upward growth arrow',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/trenvo/02.png',
        alt: 'Trenvo Media advertising campaign dashboard surrounded by Meta, Google, TikTok, and LinkedIn icons',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/trenvo/03.png',
        alt: 'Trenvo Media laptop displaying a rising business growth chart with marketing icons',
        fit: 'contain',
      },
    ],
  },
  {
    id: 'hazelift',
    name: 'Hazelift',
    subtitle: 'Industrial engineering and process automation',
    url: '#',
    slides: [
      {
        src: '/assets/ventures/slides/hazelift/01.png',
        alt: 'Hazelift engineering workspace with a robotic production model, CAD display, technical drawings, and machined parts',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/hazelift/02.png',
        alt: 'Hazelift automated production line illustration with mechanical design, robotics, PLC, and process optimisation panels',
        fit: 'contain',
      },
      {
        src: '/assets/ventures/slides/hazelift/03.png',
        alt: 'Hazelift robotic assembly station with a control cabinet and engineering, automation, and optimisation callouts',
        fit: 'contain',
      },
    ],
  },
];
