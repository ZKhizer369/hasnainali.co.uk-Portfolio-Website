import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { decodeEntities, generateAgentResources } from '../scripts/agent-resources.mjs';

const canonical = 'https://www.hasnainali.co.uk/';
const template = `<!doctype html><html><head>
  <link rel="canonical" href="${canonical}">
  <meta name="description" content="Public &amp; verified description.">
  <script type="application/ld+json">${JSON.stringify({
    '@graph': [{ '@type': 'Person', name: 'Fixture Person', description: 'Public & verified description.', jobTitle: 'Source occupation' }],
  })}</script></head><body></body></html>`;
const generate = (content) => generateAgentResources({
  markup: `<main><section id="about">${content}</section></main><footer><p>© <!-- -->2026<!-- --> Fixture Person.</p></footer>`,
  template,
});

test('fixture: nested inline copy, block spans, headings and quoted attribute delimiters survive', () => {
  const { indexMarkdown } = generate(`<h1 title="first > second">A <em>clear <strong>public</strong></em> profile</h1>
    <h2><span class="block">Both places.</span><em class="block">One person.</em></h2>
    <p class="flex flex-col"><span>Engineer</span><span>by training.</span></p>
    <p>A <em>precise</em> paragraph with <strong>meaning</strong> &amp; facts.</p>
    <h3>Three</h3><h4>Four</h4><h5>Five</h5><h6>Six</h6>`);
  assert.match(indexMarkdown, /# A \*clear \*\*public\*\*\* profile/);
  assert.match(indexMarkdown, /## Both places\. \*One person\.\*/);
  assert.match(indexMarkdown, /Engineer by training\./);
  assert.match(indexMarkdown, /A \*precise\* paragraph with \*\*meaning\*\* & facts\./);
  for (let level = 3; level <= 6; level++) assert.ok(indexMarkdown.includes('#'.repeat(level) + ' '));
  assert.match(indexMarkdown, /© 2026 Fixture Person\./);
  assert.doesNotMatch(indexMarkdown, /class=|title=|first > second/);
});

test('fixture: entities decode once and unknown named entities fail explicitly', () => {
  assert.equal(decodeEntities('&amp; &quot; &#39; &#x1F600; &nbsp;&copy; &mdash; &rsquo;'), '& " \' 😀  © — ’');
  assert.equal(decodeEntities('&amp;lt;'), '&lt;');
  assert.throws(() => generate('<p>A &notSupported; fact</p>'), /Unsupported HTML entity/);
  assert.throws(() => decodeEntities('&#xD800;'), /Invalid HTML character/);
});

test('fixture: links preserve destinations, resolve fragments and escape Markdown delimiters', () => {
  const { indexMarkdown } = generate(`<p><a href="#about">About [me]</a>
    <a href="mailto:contact@example.com">Email</a>
    <a href="https://wa.me/123">Contact</a>
    <a href="https://example.com/work(a)?x=1&amp;y=2">Company</a>
    <a href="#">Unknown company</a><a href="javascript:alert(1)">Unsafe</a></p>
    <a href="https://example.com/"><h3>Venture</h3><p>Actual venture copy.</p></a>
    <a href="https://example.com/social" aria-label="Social profile"><span aria-hidden="true">icon</span></a>`);
  assert.ok(indexMarkdown.includes('[About \\[me\\]](https://www.hasnainali.co.uk/#about)'));
  assert.match(indexMarkdown, /\[Email\]\(mailto:contact@example.com\)/);
  assert.ok(indexMarkdown.includes('https://example.com/work%28a%29?x=1&y=2'));
  assert.match(indexMarkdown, /### \[Venture\]\(https:\/\/example.com\/\)/);
  assert.match(indexMarkdown, /\[Social profile\]\(https:\/\/example.com\/social\)/);
  assert.doesNotMatch(indexMarkdown, /javascript:|\[Unknown company\]/);
});

test('fixture: meaningful lists and blockquotes retain their hierarchy and all copy', () => {
  const { indexMarkdown } = generate(`<ol start="2"><li><h3>Milestone</h3><p>2022 — Engineering.</p>
    <ul><li>First <em>detail</em></li><li>Second detail</li></ul></li><li>Next milestone</li></ol>
    <blockquote><p>A public quotation.</p><p>Another paragraph.</p></blockquote>`);
  assert.match(indexMarkdown, /2\. ### Milestone/);
  assert.match(indexMarkdown, /\n   - First \*detail\*/);
  assert.match(indexMarkdown, /3\. Next milestone/);
  assert.match(indexMarkdown, /> A public quotation\./);
  assert.match(indexMarkdown, /> Another paragraph\./);
});

test('fixture: hidden decorations, duplicate noscript and controls do not become public copy', () => {
  const { indexMarkdown, llmsText } = generate(`<p class="hidden md:block">Responsive public copy.</p>
    <p>Do: build carefully.</p><div aria-hidden="true"><p>Hidden decoration.</p></div>
    <script>if (1 < 2) { window.privateValue = "noise"; }</script>
    <style>.private { color: red; }</style><noscript><p>Duplicate fallback.</p></noscript>
    <svg><text>SVG noise.</text></svg><canvas>Canvas noise.</canvas>
    <button onclick="secret()">Change card.</button><div role="button">Control label.</div>
    <img alt="" src="/decorative.svg"><!-- <p>comment noise</p> -->`);
  assert.match(indexMarkdown, /Responsive public copy\./);
  assert.match(indexMarkdown, /Do: build carefully\./);
  assert.doesNotMatch(indexMarkdown, /decoration|Duplicate|noise|Change card|Control label|secret|private|decorative\.svg/);
  assert.doesNotMatch(llmsText, /decoration|Duplicate|noise|Change card|Control label|secret|private|decorative\.svg/);
});

test('fixture: deferred images use their real URL and never publish data placeholders', () => {
  const { indexMarkdown } = generate(`<picture><source srcset="/image.webp 1x" />
    <img alt="Real public image" src="data:image/gif;base64,AAAA" data-src="/assets/image.webp" /></picture>
    <img alt="Placeholder only" src="data:image/gif;base64,AAAA" />`);
  assert.match(indexMarkdown, /!\[Real public image\]\(https:\/\/www.hasnainali.co.uk\/assets\/image.webp\)/);
  assert.doesNotMatch(indexMarkdown, /data:|AAAA|Placeholder only/);
});

test('fixture: resources derive identity and summaries from the supplied sources without mutation', () => {
  const markup = '<main><section id="journey"><h2>Source career</h2><p>2020 Source qualification.</p></section></main><footer><a href="mailto:source@example.com">Source email</a></footer>';
  const original = markup;
  const resources = generateAgentResources({ markup, template });
  assert.equal(markup, original);
  assert.match(resources.llmsText, /^# Fixture Person\n\n> Public & verified description\./);
  assert.ok(resources.llmsText.includes(`> Public & verified description.\n\nBase URL: ${canonical}\n\nSource occupation`));
  assert.match(resources.llmsText, /Source occupation/);
  assert.match(resources.llmsText, /2020 Source qualification\./);
  assert.match(resources.llmsText, /https:\/\/www.hasnainali.co.uk\/index.md/);
  assert.match(resources.llmsText, /mailto:source@example.com/);
  assert.doesNotMatch(resources.llmsText, /index\.md#/);
  assert.throws(() => generate('<p>Unclosed'), /Unexpected closing/);
});

test('published resources equal current generated homepage content', async () => {
  const [html, indexMarkdown, llmsText] = await Promise.all([
    readFile('dist/index.html', 'utf8'), readFile('dist/index.md', 'utf8'), readFile('dist/llms.txt', 'utf8'),
  ]);
  const generated = generateAgentResources({ markup: html, template: html });
  assert.equal(indexMarkdown, generated.indexMarkdown);
  assert.equal(llmsText, generated.llmsText);
  assert.ok(llmsText.split(/\s+/).length < 1200, 'llms.txt should remain a concise directory');
  assert.doesNotMatch(indexMarkdown + llmsText, /<script|class=|onclick=|data:image|\.task\/|src\/components|Content-Signal:/i);
});

test('published Markdown contains the education, career, eight ventures, writing and takeaways', async () => {
  const markdown = await readFile('dist/index.md', 'utf8');
  for (const content of [
    'Hasnain Ali', 'Engineer by training.', 'Entrepreneur by choice.',
    'BS Mechanical Engineering', 'NUST, Pakistan', 'MS Automotive Engineering', 'University of Hertfordshire',
    '2016-2020', '2021-2022', '2022-2023', '2023-2025', '2025 onwards', '2026',
    'Stellantis', 'Jaguar Land Rover', 'Lean Six Sigma Green Belt',
    'AURTX Automation', 'AURTX Digital Assistant', 'AURTX ERP', 'Katron', 'Tusimo Ads', 'HAUST Technologies', 'Trenvo', 'Hazelift',
    'co-founder of AURTX Automation', 'Perspective', 'In draft',
    'How People See', 'What Shapes Us', 'Problems and Frameworks', 'Society and the Individual',
    'Do: ', 'Don’t: ', 'contact@hasnainali.co.uk', 'https://wa.me/923001680938',
    'https://www.linkedin.com/in/hasnain-ali-eng',
  ]) assert.ok(markdown.includes(content), `missing current public content: ${content}`);
  assert.doesNotMatch(markdown, /\[Katron\]\(|\[Hazelift\]\(/);
  const llms = await readFile('dist/llms.txt', 'utf8');
  for (const content of ['BS Mechanical Engineering', 'MS Automotive Engineering', 'Stellantis', 'Jaguar Land Rover',
    'AURTX Automation', 'co-founder of AURTX Automation', 'In draft', 'contact@hasnainali.co.uk']) {
    assert.ok(llms.includes(content), `missing source-derived directory context: ${content}`);
  }
  for (const section of ['top', 'ventures', 'journey', 'perspective', 'about', 'takeaways', 'connect']) {
    assert.ok(llms.includes(`${canonical}#${section}`), `missing topic ${section}`);
  }
});
