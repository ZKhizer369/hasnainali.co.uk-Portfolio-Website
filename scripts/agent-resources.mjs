// A bounded parser for the trusted HTML emitted by this site's React renderer.
// Deliberately fail on unsupported entities or malformed markup rather than
// silently changing public facts. No browser or undeclared parser is required.
const voidTags = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const omittedTags = new Set('script style noscript svg canvas button input select textarea option template'.split(' '));
const blockTags = new Set('main footer section article header aside nav div figure figcaption address dl dt dd p ul ol li blockquote h1 h2 h3 h4 h5 h6'.split(' '));
const entities = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  copy: '©', reg: '®', trade: '™', ndash: '–', mdash: '—',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…',
  middot: '·', bull: '•', times: '×', divide: '÷', laquo: '«', raquo: '»',
  pound: '£', euro: '€', yen: '¥', cent: '¢', ensp: ' ', emsp: ' ', thinsp: ' ',
  larr: '←', rarr: '→', uarr: '↑', darr: '↓', hArr: '⇔',
};

export function decodeEntities(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z][\da-z]+);/gi, (match, entity) => {
    if (entity.startsWith('#')) {
      const code = entity[1].toLowerCase() === 'x'
        ? Number.parseInt(entity.slice(2), 16) : Number(entity.slice(1));
      if (!code || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)) {
        throw new Error(`Invalid HTML character reference: ${match}`);
      }
      return String.fromCodePoint(code);
    }
    if (!Object.hasOwn(entities, entity)) throw new Error(`Unsupported HTML entity: ${match}`);
    return entities[entity];
  });
}

function parseAttributes(source) {
  const attributes = {};
  let position = 0;
  while (position < source.length) {
    const match = /^[\s/]*([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/.exec(source.slice(position));
    if (!match) {
      if (/^[\s/]*$/.test(source.slice(position))) break;
      throw new Error('Malformed trusted HTML attributes.');
    }
    attributes[match[1].toLowerCase()] = decodeEntities(match[2] ?? match[3] ?? match[4] ?? '');
    position += match[0].length;
  }
  return attributes;
}

function parseHtml(html) {
  const root = { tag: '#root', attrs: {}, children: [] };
  const stack = [root];
  let position = 0;
  while (position < html.length) {
    if (html.startsWith('<!--', position)) {
      const end = html.indexOf('-->', position + 4);
      if (end < 0) throw new Error('Unclosed HTML comment.');
      position = end + 3;
      continue;
    }
    if (html[position] !== '<') {
      const next = html.indexOf('<', position);
      const end = next < 0 ? html.length : next;
      stack.at(-1).children.push({ text: html.slice(position, end) });
      position = end;
      continue;
    }
    let end = position + 1;
    let quote = '';
    for (; end < html.length; end++) {
      const character = html[end];
      if (quote) {
        if (character === quote) quote = '';
      } else if (character === '"' || character === "'") quote = character;
      else if (character === '>') break;
    }
    if (end === html.length) throw new Error('Unclosed HTML tag.');
    const token = html.slice(position + 1, end);
    position = end + 1;
    if (/^!doctype\b/i.test(token)) continue;
    const close = /^\/\s*([\w:-]+)\s*$/.exec(token);
    if (close) {
      if (stack.length === 1 || stack.at(-1).tag !== close[1].toLowerCase()) {
        throw new Error(`Unexpected closing HTML tag: ${close[1]}`);
      }
      stack.pop();
      continue;
    }
    const open = /^([\w:-]+)([\s\S]*)$/.exec(token);
    if (!open) throw new Error('Unsupported trusted HTML token.');
    const tag = open[1].toLowerCase();
    const node = { tag, attrs: parseAttributes(open[2].replace(/\/\s*$/, '')), children: [] };
    stack.at(-1).children.push(node);
    if (voidTags.has(tag) || /\/\s*$/.test(token)) continue;
    if (tag === 'script' || tag === 'style') {
      const closing = new RegExp(`</${tag}\\s*>`, 'gi');
      closing.lastIndex = position;
      const match = closing.exec(html);
      if (!match) throw new Error(`Unclosed ${tag} element.`);
      node.children.push({ text: html.slice(position, match.index) });
      position = closing.lastIndex;
    } else stack.push(node);
  }
  if (stack.length !== 1) throw new Error(`Unclosed HTML element: ${stack.at(-1).tag}`);
  return root;
}

function findAll(node, predicate, result = []) {
  if (predicate(node)) result.push(node);
  for (const child of node.children ?? []) findAll(child, predicate, result);
  return result;
}

function omitted(node) {
  return omittedTags.has(node.tag) || node.attrs?.['aria-hidden'] === 'true'
    || node.attrs?.role === 'button';
}

function findPublic(node, predicate, result = []) {
  if (omitted(node)) return result;
  if (predicate(node)) result.push(node);
  for (const child of node.children ?? []) findPublic(child, predicate, result);
  return result;
}

const normalize = (text) => text.replace(/\s+/g, ' ').trim();
const escapeText = (text) => text.replace(/[\\`*_[\]<>]/g, '\\$&');

function publicUrl(value, canonical) {
  if (!value || value === '#' || /^data:/i.test(value)) return null;
  const url = new URL(value, canonical);
  return /^(https?:|mailto:|tel:)$/.test(url.protocol) ? url.href : null;
}

function destination(url) {
  return url.replace(/[()\\\s<>]/g, (character) => encodeURIComponent(character)
    .replaceAll('(', '%28').replaceAll(')', '%29'));
}

function link(label, url) {
  return url && label.trim() ? `[${label.trim()}](${destination(url)})` : label;
}

function renderChildren(node, context) {
  const separator = /(?:^|\s)flex-col(?:\s|$)/.test(node.attrs?.class ?? '') ? ' ' : '';
  return (node.children ?? []).map((child) => renderNode(child, context)).join(separator);
}

function renderNode(node, context) {
  if ('text' in node) return escapeText(decodeEntities(node.text).replace(/\s+/g, ' '));
  if (omitted(node)) return '';
  const { tag, attrs } = node;
  if (tag === 'br') return '\n';
  if (tag === 'hr') return '\n\n';
  if (tag === 'img') {
    const alt = normalize(attrs.alt ?? '');
    const url = publicUrl(attrs['data-src'] || attrs.src, context.canonical);
    return alt && url ? `\n\n![${escapeText(alt)}](${destination(url)})\n\n` : '';
  }
  if (tag === 'a') {
    const url = publicUrl(attrs.href, context.canonical);
    if (node.children.some((child) => blockTags.has(child.tag))) {
      return renderChildren(node, { ...context, link: url });
    }
    const label = normalize(renderChildren(node, { ...context, link: null })) || escapeText(attrs['aria-label'] ?? '');
    return link(label, url);
  }
  if (tag === 'ul' || tag === 'ol') {
    let number = Number(attrs.start) || 1;
    const items = node.children.filter((child) => child.tag === 'li' && !omitted(child));
    return `\n\n${items.map((item) => {
      const prefix = tag === 'ol' ? `${number++}. ` : '- ';
      const text = cleanMarkdown(renderChildren(item, context));
      return text ? prefix + text.replaceAll('\n', '\n' + ' '.repeat(prefix.length)) : '';
    }).filter(Boolean).join('\n\n')}\n\n`;
  }
  const contents = renderChildren(node, context);
  if (/^h[1-6]$/.test(tag)) {
    return `\n\n${'#'.repeat(Number(tag[1]))} ${link(normalize(contents), context.link)}\n\n`;
  }
  if (tag === 'p') return `\n\n${link(normalize(contents), context.link)}\n\n`;
  if (tag === 'blockquote') {
    return `\n\n${cleanMarkdown(contents).split('\n').map((line) => `> ${line}`).join('\n')}\n\n`;
  }
  if (tag === 'em' || tag === 'i' || tag === 'strong' || tag === 'b') {
    const marker = tag === 'em' || tag === 'i' ? '*' : '**';
    const value = normalize(contents);
    const emphasis = value ? `${marker}${value}${marker}` : '';
    return /(?:^|\s)block(?:\s|$)/.test(attrs.class ?? '') ? ` ${emphasis} ` : emphasis;
  }
  if (blockTags.has(tag)) return `\n\n${contents}\n\n`;
  return /(?:^|\s)block(?:\s|$)/.test(attrs.class ?? '') ? ` ${contents} ` : contents;
}

function cleanMarkdown(text) {
  return text.split('\n').map((line) => line.trimEnd()).join('\n')
    .replace(/\n[ \t]*\n(?:[ \t]*\n)+/g, '\n\n').trim();
}

function plainText(node) {
  if ('text' in node) return decodeEntities(node.text);
  if (omitted(node) || node.tag === 'img') return '';
  const classes = node.attrs?.class ?? '';
  const separator = /(?:^|\s)flex-col(?:\s|$)/.test(classes) ? ' ' : '';
  const contents = (node.children ?? []).map(plainText).join(separator);
  return blockTags.has(node.tag) || /(?:^|\s)block(?:\s|$)/.test(classes) ? ` ${contents} ` : contents;
}

function profileFromTemplate(template) {
  const tree = parseHtml(template);
  const canonical = findAll(tree, (node) => node.tag === 'link' && node.attrs.rel === 'canonical')[0]?.attrs.href;
  if (!canonical || !/^https:\/\//.test(canonical)) throw new Error('An HTTPS canonical URL is required.');
  const records = findAll(tree, (node) => node.tag === 'script' && node.attrs.type === 'application/ld+json')
    .flatMap((node) => {
      const record = JSON.parse(node.children.map((child) => child.text).join(''));
      return record['@graph'] ?? [record];
    });
  const person = records.find((record) => record['@type'] === 'Person');
  const description = person?.description || findAll(tree, (node) => node.tag === 'meta' && node.attrs.name === 'description')[0]?.attrs.content;
  if (!person?.name || !description) throw new Error('Verified Person name and description are required.');
  return { canonical, name: person.name, description, jobTitle: person.jobTitle, socialUrls: person.sameAs ?? [] };
}

function sourceSummary(section) {
  // The career tree includes all dates and milestones. Other sections summarize
  // complete source paragraphs without generating new biographical statements.
  if (section.attrs.id === 'journey') return normalize(plainText(section));
  if (section.attrs.id === 'ventures') {
    return findPublic(section, (node) => node.tag === 'article').map((article) => normalize(plainText(
      { children: (article.children ?? []).filter((node) => node.tag === 'a' || node.tag === 'div') }
    ))).join(' ');
  }
  const paragraphs = findPublic(section, (node) => node.tag === 'p');
  const selected = section.attrs.id === 'takeaways' ? paragraphs.slice(0, 1) : paragraphs;
  return selected.map((node) => normalize(plainText(node))).filter(Boolean).join(' ');
}

function documentMarkdown(tree, canonical) {
  const mains = findPublic(tree, (node) => node.tag === 'main');
  const footers = findPublic(tree, (node) => node.tag === 'footer');
  if (mains.length !== 1 || footers.length !== 1) throw new Error('Expected one public main and footer.');
  return cleanMarkdown([...mains, ...footers]
    .map((node) => renderNode(node, { canonical, link: null })).join('\n\n')) + '\n';
}

/** Convert a trusted rendered public document without requiring profile schema. */
export function generateMarkdown({ markup, canonical }) {
  if (!/^https:\/\//.test(canonical)) throw new Error('An HTTPS canonical URL is required.');
  return documentMarkdown(parseHtml(markup), canonical);
}

/** Public-only MCP snapshot; generated beside the server, never in static dist. */
export function generateMcpSnapshot({ markup, template, chapters, ventures }) {
  const profile = profileFromTemplate(template);
  const tree = parseHtml(markup);
  const about = findPublic(tree, (node) => node.attrs?.id === 'about')[0];
  if (!about) throw new Error('The public biography is required for MCP.');
  const biographyContainer = findPublic(about, (node) => node.children?.some((child) => child.attrs?.id === 'about-heading'))[0];
  const headingIndex = biographyContainer?.children.findIndex((node) => node.attrs?.id === 'about-heading');
  const biographySource = biographyContainer?.children.slice(headingIndex + 1).find((node) => node.tag === 'div');
  if (!biographySource) throw new Error('The public biography source is required for MCP.');
  const biography = findPublic(biographySource, (node) => node.tag === 'p')
    .map((node) => normalize(plainText(node))).filter(Boolean);
  if (!biography.length || !chapters.length || !ventures.length) {
    throw new Error('Incomplete public MCP sources.');
  }
  const contacts = new Map();
  const scopes = findPublic(tree, (node) => node.tag === 'footer'
    || node.attrs?.id === 'connect' || (node.tag === 'nav' && node.attrs?.['aria-label'] === 'Social profiles'));
  for (const scope of scopes) {
    for (const node of findPublic(scope, (candidate) => candidate.tag === 'a')) {
      const url = publicUrl(node.attrs.href, profile.canonical);
      if (!url) continue;
      const parsed = new URL(url);
      const type = parsed.protocol === 'mailto:' ? 'email'
        : parsed.protocol === 'https:' && parsed.hostname === 'wa.me' ? 'whatsapp'
          : profile.socialUrls.includes(url) ? 'social' : null;
      if (!type) continue;
      contacts.set(url, { type, label: type === 'whatsapp' ? 'WhatsApp'
        : normalize(node.attrs['aria-label'] || plainText(node)), url });
    }
  }
  if (!contacts.size) throw new Error('Public contact links are required for MCP.');
  return {
    profile: { name: profile.name, url: profile.canonical, jobTitle: profile.jobTitle,
      description: profile.description, biography },
    ventures: ventures.map(({ name, subtitle, url }) => ({ name, description: subtitle,
      url: url === '#' ? null : publicUrl(url, profile.canonical) })),
    chapters: chapters.map(({ date, title, note, fact, detail, rows }) => ({
      date, title, note, fact, detail, rows: rows?.map(({ year, entry }) => ({ year, entry })),
    })),
    contactOptions: [...contacts.values()],
  };
}

/** Generate both public resources from the exact SSR string and HTML metadata. */
export function generateAgentResources({ markup, template }) {
  const profile = profileFromTemplate(template);
  const tree = parseHtml(markup);
  const mains = findPublic(tree, (node) => node.tag === 'main');
  const footers = findPublic(tree, (node) => node.tag === 'footer');
  if (mains.length !== 1 || footers.length !== 1) throw new Error('Expected one public main and footer.');
  const indexMarkdown = documentMarkdown(tree, profile.canonical);
  const sections = findPublic(mains[0], (node) => node.tag === 'section' && Boolean(node.attrs.id));
  const markdownUrl = new URL('/index.md', profile.canonical).href;
  const topics = sections.map((section) => {
    const heading = findPublic(section, (node) => /^h[12]$/.test(node.tag))[0];
    const label = normalize(heading ? plainText(heading) : section.attrs['aria-label'] || section.attrs.id);
    const summary = sourceSummary(section);
    return `- ${link(escapeText(label), new URL(`#${section.attrs.id}`, profile.canonical).href)}${summary ? `: ${escapeText(summary)}` : ''}`;
  });
  const socialUrls = new Set(profile.socialUrls);
  const footerLinks = findPublic(footers[0], (node) => node.tag === 'a');
  const contacts = footerLinks
    .filter((node) => /^(?:mailto:|tel:|https:\/\/wa\.me\/)/.test(node.attrs.href ?? '') || socialUrls.has(node.attrs.href))
    .map((node) => link(escapeText(normalize(plainText(node))), publicUrl(node.attrs.href, profile.canonical)));
  const websiteInformation = footerLinks
    .filter((node) => node.attrs.href === '/legal/')
    .map((node) => `- ${link(escapeText(normalize(plainText(node))), publicUrl(node.attrs.href, profile.canonical))}`);
  const llmsText = [
    `# ${escapeText(profile.name)}`,
    `> ${escapeText(profile.description)}`,
    `Base URL: ${profile.canonical}`,
    ...(profile.jobTitle ? [escapeText(profile.jobTitle)] : []),
    '## Public profile',
    `- ${link('Complete homepage in Markdown', markdownUrl)}: The public introduction, ventures, education and career journey, writing, about, takeaways, and contact sections.`,
    '## Profile topics',
    topics.join('\n'),
    ...(websiteInformation.length ? ['## Website information', ...new Set(websiteInformation)] : []),
    '## Contact and social profiles',
    [...new Set(contacts)].map((contact) => `- ${contact}`).join('\n'),
  ].join('\n\n') + '\n';
  return { indexMarkdown, llmsText };
}
