export interface JourneyChapter {
  date: string;
  title: string;
  note?: string;
  fact?: string;
  detail?: string;
  rows?: { year: string; entry: string }[];
}

export const chapters: JourneyChapter[] = [
  {
    date: '2016-2020',
    title: 'Learning how systems work',
    fact: 'BS Mechanical Engineering · NUST, Pakistan',
    detail:
      'Four years of systems design, thermodynamics, manufacturing and automation — the foundation, in his words, that everything else is built on.',
  },
  {
    date: '2021-2022',
    title: 'A more precise way of thinking',
    fact: 'MS Automotive Engineering · University of Hertfordshire, UK',
    rows: [
      { year: '2022', entry: 'Founded Tusimo Ads · Digital marketing and brand growth company' },
    ],
    detail:
      'Postgraduate study in automotive systems, powertrains and vehicle dynamics. The degree opened the door to UK industry.',
  },
  {
    date: '2022-2023',
    title: 'Factory-floor discipline',
    rows: [
      { year: '2022', entry: 'Planning Engineer · Stellantis, Ellesmere Port' },
      {
        year: '2022-2023',
        entry:
          'Teaching, primary to A-level, UK — saw how a student’s direction shapes decisions long before ability does',
      },
    ],
    detail:
      'Production planning at one of the UK’s largest car plants, then managing engineering change at Halewood. On a factory floor you cannot defer a decision: a part fits the tolerance or it does not.',
  },
  {
    date: '2023-2025',
    title: 'Learning about Production planning',
    rows: [
      {
        year: '2023–2024',
        entry: 'Change Management Engineer · Jaguar Land Rover, Halewood',
      },
      { year: '', entry: 'Lean Six Sigma Green Belt' },
      {
        year: '2024',
        entry: 'Co-founded Hazelift Ltd, Liverpool — a UK engineering consultancy',
      },
    ],
    detail:
      'Production planning at one of the UK’s largest car plants, then managing engineering change at Halewood. On a factory floor you cannot defer a decision: a part fits the tolerance or it does not.',
  },
  {
    date: '2025 onwards',
    title: 'Coming back to build',
    rows: [
      { year: '2025', entry: 'Co-founded AURTX Automation; founded AURTX Digital Assistant and Trenvo' },
      { year: '2026', entry: 'Founded HAUST Technologies' },
    ],
    detail:
      'He came back to Islamabad to build rather than stay and climb. In his words, engineering built the discipline, UK industry sharpened the execution, and entrepreneurship turned both into businesses.',
  },
];
