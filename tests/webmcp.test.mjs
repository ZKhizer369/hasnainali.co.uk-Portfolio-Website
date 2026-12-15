import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { stripTypeScriptTypes } from 'node:module';
import test from 'node:test';

const moduleUrl = (source) => `data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(source)).toString('base64')}`;
async function loadSource(path) {
  return moduleUrl(await readFile(path, 'utf8'));
}
const chapterUrl = await loadSource('src/components/journey/chapters.ts');
const ventureUrl = await loadSource('src/components/ventures/ventureData.ts');
const { chapters } = await import(chapterUrl);
const { ventures } = await import(ventureUrl);
const supportUrl = await loadSource('src/webmcpSupport.ts');
const { resolveModelContext, initializePublicTools } = await import(supportUrl);
const source = (await readFile('src/webmcp.ts', 'utf8'))
  .replace("'./components/journey/chapters'", JSON.stringify(chapterUrl))
  .replace("'./components/ventures/ventureData'", JSON.stringify(ventureUrl))
  .replace("'./webmcpSupport'", JSON.stringify(supportUrl));
const { registerPublicTools } = await import(moduleUrl(source));

const html = await readFile('index.html', 'utf8');
const schema = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
const person = schema['@graph'].find((entity) => entity['@type'] === 'Person');
const biographySource = await readFile('src/components/about/AboutBiography.tsx', 'utf8');
const biography = [...biographySource.matchAll(/<p>([\s\S]*?)<\/p>/g)]
  .map((match) => match[1].replace(/\s+/g, ' ').trim());
const socialSource = await readFile('src/components/about/AboutCharacter.tsx', 'utf8');
const socialLinks = [...socialSource.matchAll(/name: '([^']+)'[^\n]*href: '([^']+)'/g)]
  .map((match) => ({ label: match[1], href: match[2] }));
const emailSource = await readFile('src/components/footer/FooterIntro.tsx', 'utf8');
const email = emailSource.match(/href="(mailto:[^"]+)"/)[1];
const heroSource = await readFile('src/components/hero/HeroActions.tsx', 'utf8');
const whatsapp = heroSource.match(/'https:\/\/wa.me\/[^']+'/)[0].slice(1, -1);

function link(href, label) {
  return {
    textContent: label,
    getAttribute(name) { return name === 'href' ? href : name === 'aria-label' ? label : null; },
  };
}

function fixture(register) {
  const tools = new Map();
  const calls = [];
  const document = {
    modelContext: {
      registerTool(tool) {
        assert.equal(this, document.modelContext);
        calls.push(tool.name);
        if (register) return register(tool, tools);
        tools.set(tool.name, tool);
      },
    },
    querySelectorAll(selector) {
      if (selector === 'script[type="application/ld+json"]') {
        return [
          { textContent: 'malformed unrelated JSON' },
          { textContent: JSON.stringify({ '@graph': [{ ...person, privateToken: 'never expose' }] }) },
        ];
      }
      if (selector === '#about-heading + div p') {
        return biography.map((textContent) => ({ textContent }));
      }
      assert.equal(selector, '#connect a[href], footer a[href], #about nav[aria-label="Social profiles"] a[href]');
      return [
        link(email, person.email), link(whatsapp, 'Contact'),
        ...socialLinks.map(({ href, label }) => link(href, label)),
        link(whatsapp, 'Duplicate'), link('#top', 'Back to top'),
        link('javascript:alert(1)', 'Unsafe'), link('https://unrelated.example/', 'Unrelated'),
        link('https://www.linkedin.com.attacker.example/', 'Wrong host'),
      ];
    },
  };
  return { document, tools, calls };
}

test('registers exactly four read-only tools with empty-object JSON schemas', async () => {
  const { document, tools } = fixture();
  await registerPublicTools(document);
  assert.deepEqual([...tools.keys()], [
    'get_professional_profile', 'list_business_ventures', 'get_career_history', 'get_contact_options',
  ]);
  for (const tool of tools.values()) {
    assert.deepEqual(tool.inputSchema, { type: 'object', properties: {}, additionalProperties: false });
    assert.deepEqual(tool.annotations, { readOnlyHint: true });
    assert.equal('outputSchema' in tool, false);
    assert.ok(tool.description.length > 0);
  }
});

test('each execute callback rejects nonempty or non-object arguments', async () => {
  const { document, tools } = fixture();
  await registerPublicTools(document);
  const invalid = [undefined, null, [], 'text', 1, false, { url: 'https://example.com' }, new Date(), Object.create({ secret: true })];
  for (const tool of tools.values()) {
    for (const input of invalid) await assert.rejects(tool.execute(input), /empty object only/);
    const result = await tool.execute({});
    assert.doesNotThrow(() => JSON.parse(result));
  }
});

test('execution reuses current public profile, venture, career and contact facts only', async () => {
  const { document, tools } = fixture();
  await registerPublicTools(document);
  const execute = async (name) => JSON.parse(await tools.get(name).execute({}));
  const profile = await execute('get_professional_profile');
  assert.deepEqual(profile, {
    ...Object.fromEntries(['@id', 'name', 'url', 'jobTitle', 'description'].map((key) => [key, person[key]])),
    biography,
  });
  assert.equal(profile.biography.length, 2);
  const businesses = (await execute('list_business_ventures')).ventures;
  assert.deepEqual(businesses, ventures.map(({ name, subtitle, url }) => ({
    name, description: subtitle, url: url === '#' ? null : url,
  })));
  assert.ok(businesses.some(({ url }) => url === null));
  assert.deepEqual((await execute('get_career_history')).chapters, JSON.parse(JSON.stringify(chapters)));
  const contacts = (await execute('get_contact_options')).contactOptions;
  assert.deepEqual(contacts, [
    { type: 'email', label: person.email, url: email },
    { type: 'whatsapp', label: 'WhatsApp', url: whatsapp },
    ...socialLinks.map(({ label, href }) => ({ type: 'social', label, url: href })),
  ]);
  assert.doesNotMatch(JSON.stringify({ profile, businesses, contacts }), /never expose|privateToken|slides|\/assets\//);
});

test('pending and successful registrations are deduplicated per document/context', async () => {
  let finish;
  const gate = new Promise((resolve) => { finish = resolve; });
  const { document, tools, calls } = fixture(async (tool, registered) => {
    await gate;
    registered.set(tool.name, tool);
  });
  const first = registerPublicTools(document);
  const second = registerPublicTools(document);
  await Promise.resolve();
  assert.equal(calls.length, 4);
  finish();
  await Promise.all([first, second]);
  await registerPublicTools(document);
  assert.equal(calls.length, 4);
  assert.equal(tools.size, 4);

  let replacementCalls = 0;
  document.modelContext = { registerTool() { replacementCalls++; } };
  await registerPublicTools(document);
  assert.equal(replacementCalls, 4);
  const other = fixture();
  await registerPublicTools(other.document);
  assert.equal(other.calls.length, 4);
});

test('unsupported browsers do no registration or document reads', async () => {
  for (const modelContext of [undefined, {}, { registerTool: false }]) {
    await registerPublicTools({
      modelContext,
      querySelectorAll() { assert.fail('Unsupported browser must not read public content.'); },
    });
  }
});

test('sync/async registration failures stay isolated and preserve successful registrations', async () => {
  let fail = true;
  const { document, calls, tools } = fixture((tool, registered) => {
    if (fail && tool.name === 'get_professional_profile') throw new Error('Experimental API sync error');
    if (fail && tool.name === 'get_career_history') return Promise.reject(new Error('Experimental API async error'));
    registered.set(tool.name, tool);
  });
  await assert.doesNotReject(registerPublicTools(document));
  assert.equal(tools.size, 2);
  fail = false;
  await registerPublicTools(document);
  assert.equal(tools.size, 4);
  assert.equal(calls.length, 6);
  await registerPublicTools(document);
  assert.equal(calls.length, 6);
});

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

test('resolver prefers a usable document API without accessing navigator', () => {
  const context = { registerTool() {} };
  const document = {
    modelContext: context,
    get defaultView() { assert.fail('A valid document API must take precedence.'); },
  };
  assert.equal(resolveModelContext(document), context);
});

test('resolver and registration use navigator when the document API is absent or invalid', async () => {
  const invalidContexts = [undefined, null, false, 'invalid', {}, { registerTool: true }, {
    get registerTool() { throw new Error('Unavailable document method'); },
  }];
  for (const invalid of invalidContexts) {
    const { document, calls } = fixture();
    const context = document.modelContext;
    context.registerTool = function (tool) {
      assert.equal(this, context);
      calls.push(tool.name);
    };
    document.modelContext = invalid;
    document.defaultView = { navigator: { modelContext: context } };
    assert.equal(resolveModelContext(document), context);
    await Promise.all([registerPublicTools(document), registerPublicTools(document)]);
    await registerPublicTools(document);
    assert.equal(calls.length, 4);
  }
});

test('throwing API getters are isolated and still allow the legacy navigator fallback', async () => {
  const context = { registerTool() {} };
  const document = {
    get modelContext() { throw new Error('Unavailable document API'); },
    defaultView: { navigator: { modelContext: context } },
  };
  assert.equal(resolveModelContext(document), context);
  await assert.doesNotReject(registerPublicTools(document));
  const unavailable = {
    get modelContext() { throw new Error('Unavailable document API'); },
    defaultView: { navigator: {
      get modelContext() { throw new Error('Unavailable navigator API'); },
    } },
  };
  assert.equal(resolveModelContext(unavailable), undefined);
  assert.equal(initializePublicTools(unavailable, () => assert.fail('Must not import')), undefined);
});

test('unsupported entry initialization never imports the tool module or touches public content', () => {
  for (const modelContext of [undefined, null, {}, { registerTool: false }]) {
    const document = {
      modelContext,
      defaultView: { navigator: { modelContext } },
      querySelectorAll() { assert.fail('Unsupported entry must not read public content.'); },
    };
    assert.equal(initializePublicTools(document, () => assert.fail('Must not import')), undefined);
  }
});

test('an already available tool module registers before the next document lifecycle task', async () => {
  const { document, tools } = fixture();
  const nextLifecycleTask = new Promise((resolve) => {
    setImmediate(() => resolve([...tools.keys()]));
  });

  const pending = initializePublicTools(document, async () => ({ registerPublicTools }));

  assert.deepEqual(await nextLifecycleTask, [
    'get_professional_profile', 'list_business_ventures', 'get_career_history', 'get_contact_options',
  ]);
  await pending;
});

test('entry signals synchronously and waits for the import and every pending registration', async () => {
  const module = deferred();
  const started = deferred();
  const gates = Array.from({ length: 4 }, deferred);
  let registered = 0;
  const { document, calls } = fixture(() => {
    const gate = gates[registered++];
    if (registered === 4) started.resolve();
    return gate.promise;
  });
  let imported = false;
  let readiness;
  document.modelContext.waitForToolsUntil = function (pending) {
    assert.equal(this, document.modelContext);
    assert.equal(imported, false);
    readiness = pending;
  };
  const pending = initializePublicTools(document, () => {
    imported = true;
    return module.promise;
  });
  assert.equal(readiness, pending);
  assert.equal(imported, false);
  let settled = false;
  void pending.then(() => { settled = true; });
  await Promise.resolve();
  assert.equal(imported, true);
  assert.equal(settled, false);
  module.resolve({ registerPublicTools });
  await started.promise;
  assert.equal(calls.length, 4);
  assert.equal(settled, false);
  gates[0].reject(new Error('Optional registration rejection'));
  gates[1].resolve();
  gates[2].resolve();
  await Promise.resolve();
  assert.equal(settled, false);
  gates[3].resolve();
  await pending;
  assert.equal(settled, true);
});

test('readiness API absence, invalid methods, getters and sync/async errors never stop registration', async () => {
  const readinessVariants = [
    {},
    { waitForToolsUntil: false },
    { get waitForToolsUntil() { throw new Error('Unavailable readiness API'); } },
    { waitForToolsUntil() { throw new Error('Readiness sync error'); } },
    { waitForToolsUntil() { return Promise.reject(new Error('Readiness async error')); } },
  ];
  for (const variant of readinessVariants) {
    const { document, calls } = fixture();
    Object.defineProperties(document.modelContext, Object.getOwnPropertyDescriptors(variant));
    await assert.doesNotReject(initializePublicTools(document, async () => ({ registerPublicTools })));
    assert.equal(calls.length, 4);
  }
});

test('legacy navigator initialization signals readiness with the correct receiver', async () => {
  const { document, calls } = fixture();
  const context = document.modelContext;
  context.registerTool = function (tool) {
    assert.equal(this, context);
    calls.push(tool.name);
  };
  let readiness;
  context.waitForToolsUntil = function (pending) {
    assert.equal(this, context);
    readiness = pending;
  };
  document.defaultView = { navigator: { modelContext: context } };
  delete document.modelContext;
  const pending = initializePublicTools(document, async () => ({ registerPublicTools }));
  assert.equal(readiness, pending);
  await pending;
  assert.equal(calls.length, 4);
});

test('concurrent entry initialization reuses pending registrations', async () => {
  const gate = deferred();
  const started = deferred();
  const { document, calls } = fixture(() => {
    if (calls.length === 4) started.resolve();
    return gate.promise;
  });
  const load = async () => ({ registerPublicTools });
  const first = initializePublicTools(document, load);
  const second = initializePublicTools(document, load);
  await started.promise;
  assert.equal(calls.length, 4);
  gate.resolve();
  await Promise.all([first, second]);
  await initializePublicTools(document, load);
  assert.equal(calls.length, 4);
});

test('failed imports and module initialization settle the signaled readiness promise safely', async () => {
  const loaders = [
    () => { throw new Error('Synchronous loader failure'); },
    () => Promise.reject(new Error('Import failure')),
    async () => ({ registerPublicTools: () => Promise.reject(new Error('Initialization failure')) }),
  ];
  for (const load of loaders) {
    const { document, calls } = fixture();
    let readiness;
    document.modelContext.waitForToolsUntil = (pending) => { readiness = pending; };
    const pending = initializePublicTools(document, load);
    assert.equal(readiness, pending);
    await assert.doesNotReject(pending);
    assert.equal(calls.length, 0);
  }
});
