import {
  createMcpHandler, fromJsonSchema, isLegacyRequest, McpServer,
  WebStandardStreamableHTTPServerTransport,
} from '@modelcontextprotocol/server';
import { toNodeHandler } from '@modelcontextprotocol/node';

export const identity = { name: 'uk.co.hasnainali/portfolio', version: '1.0.0' };
// Each advertised revision has an HTTP integration case in node-server.test.mjs.
export const protocolVersions = ['2026-07-28', '2025-11-25', '2025-06-18', '2025-03-26'];
export const maxBodyBytes = 16 * 1024;

const emptyInput = fromJsonSchema({ type: 'object', properties: {}, additionalProperties: false });

export function createPortfolioMcp(data) {
  const factory = () => {
    const server = new McpServer(identity, { supportedProtocolVersions: protocolVersions });
    const tools = [
      ['get_professional_profile', 'Read the public professional profile and biography.', data.profile],
      ['list_business_ventures', 'List public business ventures and available website links.', { ventures: data.ventures }],
      ['get_career_history', 'Read public education, career and business milestones.', { chapters: data.chapters }],
      ['get_contact_options', 'Read public contact links without contacting anyone.', { contactOptions: data.contactOptions }],
    ];
    for (const [name, description, value] of tools) {
      server.registerTool(name, {
        description, inputSchema: emptyInput,
        annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
      }, async () => ({ content: [{ type: 'text', text: JSON.stringify(value) }], structuredContent: value }));
    }
    return server;
  };
  const modern = createMcpHandler(factory, {
    legacy: 'reject', responseMode: 'json', maxRequestBodySize: maxBodyBytes,
    maxSubscriptions: 0,
  });
  const fetch = async (request) => {
    // The SDK's default legacy fallback is SSE-only. Use its documented routing
    // predicate and official stateless transport to keep BOTH eras JSON-only.
    if (!await isLegacyRequest(request, undefined, { maxRequestBodySize: maxBodyBytes })) {
      return modern.fetch(request);
    }
    const server = factory();
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined, enableJsonResponse: true, maxRequestBodySize: maxBodyBytes,
    });
    try {
      await server.connect(transport);
      return await transport.handleRequest(request);
    } finally {
      await server.close();
    }
  };
  return { handle: toNodeHandler({ fetch }, { maxRequestBodySize: maxBodyBytes }), close: modern.close };
}

export function discovery(origin, name) {
  const card = {
    $schema: 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
    ...identity,
    title: `${name} public portfolio`,
    description: 'Read public professional profile, ventures, career history and contact links.',
    websiteUrl: `${origin}/`,
    remotes: [{ type: 'streamable-http', url: `${origin}/mcp`, supportedProtocolVersions: protocolVersions }],
  };
  const catalog = {
    specVersion: '0.9',
    entries: [{ identifier: `${origin}/mcp`, type: 'application/mcp-server-card+json', url: `${origin}/mcp/server-card` }],
  };
  const compatibilityCard = {
    ...identity,
    endpoint: `${origin}/mcp`,
    capabilities: { tools: { listChanged: true } },
  };
  return { card, catalog, compatibilityCard };
}
