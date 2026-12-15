import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';
import { decodeEntities, generateMarkdown } from '../scripts/agent-resources.mjs';

const canonical = 'https://www.hasnainali.co.uk/legal/';
const html = await readFile('dist/legal/index.html', 'utf8');
const markdown = await readFile('dist/legal/index.md', 'utf8');
const homepage = await readFile('dist/index.html', 'utf8');
const plain = (value) => decodeEntities(value.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();

test('legal is a complete indexable document with its own metadata and no client startup', () => {
  assert.equal(plain(html.match(/<title>(.*?)<\/title>/s)[1]), 'Legal & Privacy | Hasnain Ali');
  assert.equal((html.match(/rel="canonical"/g) ?? []).length, 1);
  assert.match(html, /rel="canonical" href="https:\/\/www\.hasnainali\.co\.uk\/legal\/"/);
  assert.match(html, /name="description" content="Information about this personal portfolio, contacting Hasnain Ali, and privacy when using the website\."/);
  assert.match(html, /property="og:url" content="https:\/\/www\.hasnainali\.co\.uk\/legal\/"/);
  assert.match(html, /rel="alternate" type="text\/markdown" href="\/legal\/index\.md"/);
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  assert.equal(plain(html.match(/<h1\b[^>]*>(.*?)<\/h1>/s)[1]), 'Legal & Privacy');
  assert.equal((html.match(/<main\b/g) ?? []).length, 1);
  assert.equal((html.match(/<section\b/g) ?? []).length, 6);
  assert.match(html, /<header id="top"/);
  assert.match(html, /href="\/"[^>]*>← Back to portfolio<\/a>/);
  assert.doesNotMatch(html, /<script\b|modulepreload|loading-splash|site-boot|data-loading|aria-busy|\binert\b|hero[^<]*preload|ProfilePage|noindex|legal-html/);
});

test('approved notice facts and uncertain enquiry handling remain explicit', () => {
  const text = plain(html.match(/<article\b[\s\S]*?<\/article>/)[0]);
  for (const content of [
    'This is Hasnain Ali’s personal portfolio. Hasnain Ali is based in Pakistan.',
    'You can contact Hasnain through the website’s email and WhatsApp links.',
    'Your message may contain your name, contact details and other information you provide.',
    'The website uses Hostinger hosting and CDN services.',
    'Hostinger’s browser verification may run a browser check and store a verification cookie.',
    'This notice does not specify a fixed retention period for enquiry messages.',
    'When you use those services, their own privacy information and practices apply.',
  ]) assert.ok(text.includes(content), content);
  assert.equal((html.match(/href="mailto:007hasnainali@gmail\.com"/g) ?? []).length, 4);
  assert.match(html, /href="https:\/\/www\.hostinger\.com\/support\/hostinger-cdn-the-browser-verification-page\/"/);
  assert.doesNotMatch(text, /GDPR|UK law|English law|exclusive jurisdiction|all rights reserved|fully compliant|never collect|do not collect|only Hasnain|30 days|90 days|retain.*(?:year|month)/i);
  assert.match(homepage, /href="mailto:007hasnainali@gmail\.com"/);
});

test('legal Markdown derives from the same rendered document and preserves every notice paragraph', () => {
  assert.equal(markdown, generateMarkdown({ markup: html, canonical }));
  const withoutLinks = markdown.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  for (const [, paragraph] of html.matchAll(/<p\b[^>]*>(.*?)<\/p>/gs)) {
    const text = plain(paragraph);
    if (text) assert.ok(withoutLinks.includes(text), text);
  }
  assert.match(markdown, /mailto:007hasnainali@gmail\.com/);
  assert.doesNotMatch(markdown, /<script|class=|src\/|\.task\//);
});

test('footer navigation is clear and resolves across both public pages', async () => {
  for (const [page, prefix, pageUrl] of [[homepage, '', 'https://www.hasnainali.co.uk/'], [html, '/', canonical]]) {
    const footer = page.match(/<footer\b[\s\S]*?<\/footer>/)[0];
    const navigation = footer.match(/<nav aria-label="Footer navigation"[\s\S]*?<\/nav>/)[0];
    for (const [label, href] of [
      ['About', `${prefix}#about`], ['Contact', `${prefix}#connect`], ['Legal', '/legal/'],
      ['WhatsApp', 'https://wa.me/923001680938'], ['Back to top ↑', '#top'],
    ]) assert.ok(navigation.includes(`href="${href}"`) && navigation.includes(`>${label}</a>`), `${pageUrl}: ${label}`);
    assert.match(footer, /href="mailto:007hasnainali@gmail\.com"/);
    assert.ok(footer.includes(`href="${prefix}#connect" class="block"`));
    for (const [, rawHref] of page.matchAll(/<a\b[^>]*href="([^"]+)"/g)) {
      const url = new URL(decodeEntities(rawHref), pageUrl);
      if (url.origin !== new URL(canonical).origin) continue;
      const path = url.pathname.endsWith('/') ? `${url.pathname}index.html` : url.pathname;
      assert.ok((await stat(join('dist', decodeURIComponent(path)))).isFile(), url.href);
      if (url.hash) {
        const target = await readFile(join('dist', decodeURIComponent(path)), 'utf8');
        assert.ok(target.includes(`id="${decodeURIComponent(url.hash.slice(1))}"`), url.href);
      }
    }
  }
});

test('legal discovery is website information rather than a contact or social profile', async () => {
  const llms = await readFile('dist/llms.txt', 'utf8');
  assert.match(llms, /## Website information\n\n- \[Legal\]\(https:\/\/www\.hasnainali\.co\.uk\/legal\/\)/);
  const contacts = llms.split('## Contact and social profiles')[1];
  assert.doesNotMatch(contacts, /\/legal\/|#about|#connect|Back to top/);
  for (const contact of ['mailto:007hasnainali@gmail.com', 'https://wa.me/923001680938', 'https://www.linkedin.com/in/hasnain-ali-eng']) {
    assert.ok(contacts.includes(contact), contact);
  }
  assert.match(await readFile('dist/index.md', 'utf8'), /\[Legal\]\(https:\/\/www\.hasnainali\.co\.uk\/legal\/\)/);
});
