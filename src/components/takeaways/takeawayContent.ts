export type Takeaway = {
  topic: string;
  avoid: { statement: string; detail: string };
  pursue: { statement: string; detail: string };
};

export const takeaways: Takeaway[] = [
  {
    topic: 'Building systems',
    avoid: {
      statement: 'Build a business that depends on you for every decision.',
      detail:
        'When everything requires the founder’s involvement, growth creates more bottlenecks instead of greater freedom.',
    },
    pursue: {
      statement: 'Build systems that allow people and businesses to grow.',
      detail:
        'Establish clear processes, meaningful ownership, and repeatable ways of working that don’t depend on constant supervision.',
    },
  },
  {
    topic: 'Focus & priorities',
    avoid: {
      statement: 'Confuse pursuing more opportunities with making more progress.',
      detail: 'Too many competing priorities can divide attention, resources, and execution.',
    },
    pursue: {
      statement: 'Choose where your effort can create the greatest value.',
      detail:
        'Focus on opportunities that combine real customer demand, clear capabilities, and measurable business potential.',
    },
  },
  {
    topic: 'Honest answers',
    avoid: {
      statement: 'Tell people what they want to hear to keep a deal alive.',
      detail: 'Vague promises feel safe in the meeting and cost far more in delivery.',
    },
    pursue: {
      statement: 'Give a clear answer, even when it’s a no.',
      detail:
        'A proposal, a referral, or a straight no — every conversation should end with a defined outcome.',
    },
  },
  {
    topic: 'Decisions & growth',
    avoid: {
      statement: 'Mistake activity, assumptions, or constant improvements for actual progress.',
      detail:
        'A polished product and a busy team mean little if the business isn’t producing meaningful results.',
    },
    pursue: {
      statement: 'Measure what matters, learn quickly, and adapt.',
      detail:
        'Make decisions using customer feedback, operational evidence, and clear objectives. Improve what creates real value.',
    },
  },
  {
    topic: 'Customer understanding',
    avoid: {
      statement: 'Build what you assume customers want.',
      detail:
        'A great idea means little if it doesn’t solve a real problem. Assumptions aren’t evidence of demand.',
    },
    pursue: {
      statement: 'Understand the customer before building the solution.',
      detail:
        'Listen to real problems, validate demand, and create something people genuinely need and value.',
    },
  },
];
