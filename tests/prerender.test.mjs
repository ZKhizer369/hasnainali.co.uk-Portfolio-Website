import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';

const html = await readFile('dist/index.html', 'utf8');
const source = await readFile('index.html', 'utf8');
const baseline = await readFile('.task/verification/seo-phase2-baseline/source/index.html', 'utf8');
const root = html.match(/<div id="root">([\s\S]*)<\/div>\s*<script>/)?.[1];
const schema = (text) => JSON.parse(text.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const pageTitle = 'Hasnain Ali | Engineer, Entrepreneur & AURTX Co-Founder';
const pageDescription = "Explore Hasnain Ali's journey from engineering to entrepreneurship, his work across technology and automation, and the businesses he is building through AURTX and beyond.";
const decodeHtml = (text) => text
  .replace(/&#(x[\da-f]+|\d+);/gi, (_, value) => String.fromCodePoint(value[0].toLowerCase() === 'x' ? Number.parseInt(value.slice(1), 16) : Number(value)))
  .replace(/&(amp|quot|apos|nbsp);/g, (_, entity) => ({ amp: '&', quot: '"', apos: "'", nbsp: ' ' })[entity]);
const semanticText = (text) => decodeHtml(text.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();

test('the homepage metadata uses the approved identity and description', () => {
  assert.equal(decodeHtml(source.match(/<title>([^<]+)<\/title>/)[1]), pageTitle);
  for (const key of ['og:title', 'twitter:title', 'description', 'og:description', 'twitter:description']) {
    const value = source.match(new RegExp(`<meta (?:name|property)="${key}" content="([^"]*)"`))?.[1];
    assert.ok(value, `missing metadata: ${key}`);
    assert.equal(decodeHtml(value), key.endsWith(':title') ? pageTitle : pageDescription, key);
  }
});

test('the homepage schema preserves Person facts and connects the profile, website and organization', () => {
  assert.equal((source.match(/<script type="application\/ld\+json">/g) ?? []).length, 1);
  const structuredData = schema(source);
  assert.equal(structuredData['@context'], 'https://schema.org');
  assert.equal(structuredData['@graph'].length, 4);
  const entities = new Map(structuredData['@graph'].map((entity) => [entity['@id'], entity]));
  assert.equal(entities.size, 4, 'each entity must have a unique identity');
  const url = 'https://www.hasnainali.co.uk/';
  const person = entities.get(`${url}#person`);
  const website = entities.get(`${url}#website`);
  const profile = entities.get(`${url}#profilepage`);
  const organization = entities.get(`${url}#aurtx-automation`);
  assert.ok(person);
  assert.ok(website);
  assert.ok(profile);
  assert.ok(organization);
  const { '@context': baselineContext, ...baselinePerson } = schema(baseline);
  assert.equal(structuredData['@context'], baselineContext);
  const expectedPerson = {
    ...baselinePerson,
    email: '007hasnainali@gmail.com',
    jobTitle: 'Engineer, Entrepreneur & Co-Founder of AURTX Automation',
    description: pageDescription,
    affiliation: { '@id': organization['@id'] },
    sameAs: baselinePerson.sameAs.map((url) => url === 'https://www.linkedin.com/in/hasnain-ali-eng?utm_source=share_via&utm_content=profile&utm_medium=member_android'
      ? 'https://www.linkedin.com/in/hasnain-ali-eng'
      : url),
  };
  const { mainEntityOfPage, ...personFacts } = person;
  assert.deepEqual(personFacts, expectedPerson);
  assert.deepEqual(mainEntityOfPage, { '@id': profile['@id'] });
  assert.deepEqual(website, {
    '@type': 'WebSite', '@id': `${url}#website`, url, name: 'Hasnain Ali',
  });
  assert.deepEqual(profile, {
    '@type': 'ProfilePage',
    '@id': `${url}#profilepage`,
    url,
    name: pageTitle,
    description: pageDescription,
    mainEntity: { '@id': person['@id'] },
    isPartOf: { '@id': website['@id'] },
  });
  assert.deepEqual(organization, {
    '@type': 'Organization',
    '@id': `${url}#aurtx-automation`,
    name: 'AURTX Automation',
    url: 'https://www.aurtxautomation.com/',
    telephone: '+923001680938',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '503, Prime Mall, Topcity-1',
      addressLocality: 'Islamabad',
      addressCountry: 'PK',
    },
    founder: { '@id': person['@id'] },
  });
});

test('social profile sources match the Person identities and use the verified LinkedIn URL', async () => {
  const person = schema(source)['@graph'].find((entity) => entity['@type'] === 'Person');
  assert.ok(person.sameAs.includes('https://www.linkedin.com/in/hasnain-ali-eng'));
  for (const file of [
    'src/components/about/AboutCharacter.tsx',
    'src/components/footer/FooterSocialLinks.tsx',
  ]) {
    const component = await readFile(file, 'utf8');
    const profiles = [...component.matchAll(/href: '([^']+)'/g)].map((match) => match[1]);
    assert.deepEqual(profiles.sort(), [...person.sameAs].sort(), file);
  }
});

test('the published document contains the actual complete reading tree', () => {
  assert.ok(root, 'a populated application root is required');
  assert.equal((root.match(/<main>/g) ?? []).length, 1);
  assert.equal((root.match(/<footer\b/g) ?? []).length, 1);
  const readingText = semanticText(root);
  for (const text of [
    'Hasnain Ali', 'Engineer by training.', 'Entrepreneur by choice.',
    'AURTX Automation', 'AURTX Digital Assistant', 'AURTX ERP', 'Katron',
    'Tusimo Ads', 'Trenvo', 'HAUST Technologies', 'Hazelift',
    'Learning how systems work', 'A more precise way of thinking',
    'Factory-floor discipline', 'Coming back to build',
    'Both places shaped me.', 'Neither defines me.',
    'mechanical engineer', 'Measures How.', 'Lessons from',
  ]) assert.ok(readingText.includes(text), `missing meaningful content: ${text}`);
  assert.equal((root.match(/data-venture="/g) ?? []).length, 8);
  assert.equal((root.match(/class="journey-chapter /g) ?? []).length, 5);
  assert.match(root, /class="journey-static /);
  assert.doesNotMatch(root, /journey-stage|journey-slide|aria-hidden="true" inert/);
  assert.match(root, /© <!-- -->\d{4}<!-- --> Hasnain Ali/);
});

test('the published homepage has one visible descriptive identity heading', () => {
  const headings = [...root.matchAll(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/g)];
  assert.equal(headings.length, 1, 'the homepage must have exactly one H1');
  const [, attributes, content] = headings[0];
  assert.equal(semanticText(content), 'Hasnain Ali — engineer, entrepreneur and AURTX co-founder');
  assert.doesNotMatch(`${attributes} ${content}`, /\bsr-only\b|\bhidden(?:\s|=|$)|aria-hidden="true"|display:\s*none|visibility:\s*hidden/);
});

test('the default no-JavaScript document has no startup lock or visible overlay', () => {
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<div id="root">/);
  assert.doesNotMatch(html, /<div id="root"[^>]*(?:inert|aria-busy)/);
  assert.match(html, /#loading-splash\s*\{[^}]*display:\s*none/);
  assert.match(html, /html\[data-loading\] #loading-splash\s*\{\s*display:\s*grid;?\s*\}/);
  assert.doesNotMatch(html, /<!--app-html-->/);
  assert.doesNotMatch(root, /translateX\((?:-?96)px\)/);
});

test('approved metadata updates preserve the remaining Phase 1 metadata, crawl files and supplied links', async () => {
  const headEntries = (text) => [...text.matchAll(/<(?:meta|link)\b[^>]*(?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+"|rel="canonical")[^>]*>/g)]
    .map(([entry]) => entry.replace(/\s*\/>$/, '>')).sort();
  const expectedEntries = headEntries(baseline).map((entry) => {
    const key = entry.match(/(?:name|property)="([^"]+)"/)?.[1];
    if (!['description', 'og:title', 'og:description', 'twitter:title', 'twitter:description'].includes(key)) return entry;
    const value = key.endsWith(':title') ? pageTitle.replaceAll('&', '&amp;') : pageDescription;
    return entry.replace(/content="[^"]*"/, `content="${value}"`);
  }).sort();
  assert.deepEqual(headEntries(html), expectedEntries);
  assert.equal(decodeHtml(html.match(/<title>([^<]+)<\/title>/)[1]), pageTitle);
  assert.equal((html.match(/<script type="application\/ld\+json">/g) ?? []).length, 1);
  assert.deepEqual(schema(html), schema(source));
  for (const file of ['robots.txt', 'sitemap.xml']) {
    assert.equal(await readFile(`dist/${file}`, 'utf8'), await readFile(`public/${file}`, 'utf8'));
    const current = await readFile(`public/${file}`, 'utf8');
    const original = await readFile(`.task/verification/seo-phase2-baseline/source/public/${file}`, 'utf8');
    if (file === 'sitemap.xml') {
      const homepage = current.replace(/  <url>\r?\n    <loc>https:\/\/www\.hasnainali\.co\.uk\/legal\/<\/loc>[\s\S]*?<\/url>\r?\n/, '');
      assert.deepEqual([...current.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1]), ['2026-11-28', '2026-12-14']);
      assert.equal(homepage.replace(/^[ \t]*<lastmod>2026-11-28<\/lastmod>\r?\n/m, ''), original);
    } else {
      assert.equal(current, original.replace('User-agent: *\n',
        'User-agent: *\nContent-Signal: search=yes, ai-input=yes\n'));
    }
  }
  const links = [...root.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((match) => match[1]);
  const venturesSection = root.match(/<section[^>]*id="ventures"[\s\S]*?<\/section>/)?.[0];
  assert.ok(venturesSection);
  assert.equal((venturesSection.match(/<a\b/g) ?? []).length, 4);
  assert.doesNotMatch(venturesSection, /href="#"/);
  assert.doesNotMatch(venturesSection, /href="https:\/\/www\.hazelift\.com\//);
  for (const url of [
    'https://www.aurtxautomation.com/', 'https://www.aurtxdigital.com/',
    'https://www.aurtxerp.com/', 'https://www.trenvomedia.com/',
    'https://wa.me/923001680938', 'mailto:007hasnainali@gmail.com', '#about', '#connect', '#top',
  ]) assert.ok(links.includes(url), `missing approved link ${url}`);
  assert.equal(source.match(/rel="canonical"/g).length, 1);
});

test('every generated local reference exists and server staging is not published', async () => {
  const references = [...html.matchAll(/(?:src|href)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)].map((match) => match[1]);
  assert.ok(references.some((ref) => /^\/assets\/index-[\w-]+\.js$/.test(ref)));
  assert.ok(references.some((ref) => /^\/assets\/index-[\w-]+\.css$/.test(ref)));
  assert.equal(new Set(references.filter((ref) => /\/ventures\/slides\/.*\.png$/.test(ref))).size, 24);
  for (const reference of new Set(references)) {
    const file = reference.endsWith('/') ? `${reference}index.html` : reference;
    assert.ok((await stat(join('dist', decodeURIComponent(file)))).isFile(), reference);
  }
  const files = await readdir('dist', { recursive: true });
  assert.ok(!files.some((file) => /entry-server|prerender|\.task|\.tsx$/.test(file)));
  assert.ok(!(await readdir('.task')).some((file) => file.startsWith('prerender-')));
});
