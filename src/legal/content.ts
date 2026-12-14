// Approved factual notice. HTML and Markdown are generated from this source.
// Enquiry-provider, access and retention details have not been established.
type LegalText = string | { label: string; href: string };
type LegalSection = { id: string; heading: string; paragraphs: LegalText[][] };

const privacyEmail = {
  label: '007hasnainali@gmail.com',
  href: 'mailto:007hasnainali@gmail.com',
};

export const legalSections: LegalSection[] = [
  {
    id: 'about-this-website',
    heading: 'About this website',
    paragraphs: [
      ['This is Hasnain Ali’s personal portfolio. Hasnain Ali is based in Pakistan. The website shares information about his background, work and interests.'],
      ['For questions about this notice or privacy, email ', privacyEmail, '.'],
    ],
  },
  {
    id: 'email-and-whatsapp-enquiries',
    heading: 'Email and WhatsApp enquiries',
    paragraphs: [
      ['You can contact Hasnain through the website’s email and WhatsApp links. These links open services outside this website.'],
      ['If you send an enquiry, you choose what information to include. Your message may contain your name, contact details and other information you provide. Please avoid sending sensitive information that is unnecessary for your enquiry.'],
    ],
  },
  {
    id: 'hosting-and-security',
    heading: 'Hosting and security',
    paragraphs: [
      ['The website uses Hostinger hosting and CDN services. These services may process technical request information to deliver and protect the website.'],
      [
        'Hostinger’s browser verification may run a browser check and store a verification cookie. You can read more in ',
        {
          label: 'Hostinger’s browser verification documentation',
          href: 'https://www.hostinger.com/support/hostinger-cdn-the-browser-verification-page/',
        },
        '.',
      ],
    ],
  },
  {
    id: 'handling-and-retention-of-enquiries',
    heading: 'Handling and retention of enquiries',
    paragraphs: [
      ['This notice does not specify a fixed retention period for enquiry messages. For questions about how an enquiry is handled, how long it is kept, or information you have previously sent, email ', privacyEmail, '.'],
    ],
  },
  {
    id: 'external-services-and-links',
    heading: 'External services and links',
    paragraphs: [
      ['This website links to WhatsApp, social platforms and other websites. When you use those services, their own privacy information and practices apply.'],
    ],
  },
  {
    id: 'questions',
    heading: 'Questions',
    paragraphs: [
      ['For legal or privacy questions about this website, contact ', privacyEmail, '.'],
    ],
  },
];
