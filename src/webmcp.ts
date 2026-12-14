import { chapters } from './components/journey/chapters';
import { ventures } from './components/ventures/ventureData';
import { resolveModelContext, type PublicTool } from './webmcpSupport';

// Keep pending and completed registrations separate for each document/context.
const registrations = new WeakMap<Document, WeakMap<object, Map<string, Promise<void>>>>();

function readPerson(document: Document) {
  for (const script of document.querySelectorAll('script[type="application/ld+json"]')) {
    try {
      const data = JSON.parse(script.textContent ?? '') as Record<string, unknown>;
      const entities = Array.isArray(data['@graph']) ? data['@graph'] : [data];
      const person = entities.find((entity) => entity?.['@type'] === 'Person');
      if (!person) continue;

      // Explicitly select public profile fields, rather than exposing arbitrary schema data.
      return Object.fromEntries(
        ['@id', 'name', 'url', 'jobTitle', 'description'].flatMap((key) =>
          typeof person[key] === 'string' ? [[key, person[key]]] : [],
        ),
      );
    } catch {
      // A malformed unrelated schema block must not prevent tool execution.
    }
  }
  return {};
}

function readContactOptions(document: Document) {
  const options = new Map<string, { type: string; label: string; url: string }>();
  const links = document.querySelectorAll<HTMLAnchorElement>(
    '#connect a[href], footer a[href], #about nav[aria-label="Social profiles"] a[href]',
  );

  for (const link of links) {
    const href = link.getAttribute('href') ?? '';
    let type: string;
    try {
      const url = new URL(href);
      if (url.protocol === 'mailto:') {
        type = 'email';
      } else if (url.protocol === 'https:' && url.hostname === 'wa.me') {
        type = 'whatsapp';
      } else if (
        url.protocol === 'https:' &&
        ['www.linkedin.com', 'www.instagram.com', 'www.facebook.com'].includes(url.hostname)
      ) {
        type = 'social';
      } else {
        continue;
      }
    } catch {
      continue;
    }

    options.set(href, {
      type,
      label: type === 'whatsapp'
        ? 'WhatsApp'
        : (link.getAttribute('aria-label') ?? link.textContent ?? '').trim(),
      url: href,
    });
  }
  return [...options.values()];
}

function createTool(name: string, description: string, read: () => unknown): PublicTool {
  return {
    name,
    description,
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true },
    async execute(input) {
      if (
        input === null ||
        typeof input !== 'object' ||
        ![Object.prototype, null].includes(Object.getPrototypeOf(input)) ||
        Reflect.ownKeys(input).length !== 0
      ) {
        throw new TypeError('This tool accepts an empty object only.');
      }
      return JSON.stringify(read());
    },
  };
}

function createPublicTools(document: Document): PublicTool[] {
  return [
    createTool('get_professional_profile', 'Read Hasnain Ali’s public professional profile and biography.', () => ({
      ...readPerson(document),
      biography: [...document.querySelectorAll('#about-heading + div p')]
        .map((paragraph) => paragraph.textContent?.replace(/\s+/g, ' ').trim())
        .filter(Boolean),
    })),
    createTool('list_business_ventures', 'List the publicly displayed business ventures and available website links.', () => ({
      ventures: ventures.map(({ name, subtitle, url }) => ({
        name,
        description: subtitle,
        url: url === '#' ? null : url,
      })),
    })),
    createTool('get_career_history', 'Read the public education, career and business milestones from the journey section.', () => ({
      chapters: chapters.map(({ date, title, note, fact, detail, rows }) => ({
        date,
        title,
        note,
        fact,
        detail,
        rows: rows?.map(({ year, entry }) => ({ year, entry })),
      })),
    })),
    createTool('get_contact_options', 'Read public email, WhatsApp and social profile links without contacting anyone.', () => ({
      contactOptions: readContactOptions(document),
    })),
  ];
}

export async function registerPublicTools(document: Document): Promise<void> {
  const context = resolveModelContext(document);
  if (!context) return;

  let contexts = registrations.get(document);
  if (!contexts) {
    contexts = new WeakMap();
    registrations.set(document, contexts);
  }
  let tools = contexts.get(context);
  if (!tools) {
    tools = new Map();
    contexts.set(context, tools);
  }
  const registeredTools = tools;

  await Promise.all(createPublicTools(document).map((tool) => {
    const existing = registeredTools.get(tool.name);
    if (existing) return existing;

    // Schedule registration after storing its promise, preventing concurrent duplicates.
    const pending = Promise.resolve()
      .then(() => context.registerTool(tool))
      .catch(() => {
        // Experimental API rejection must never interrupt the site or log console errors.
        // Only failed registrations can be attempted again on a later explicit initialization.
        registeredTools.delete(tool.name);
      });
    registeredTools.set(tool.name, pending);
    return pending;
  }));
}
