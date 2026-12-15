# Opt-in Node runtime (not activated)

The existing `npm run package:hostinger` archive remains the **static recovery**
artifact. It contains no MCP server, card, or catalog. Existing static hosting
and its `.htaccess` files remain usable independently.

For a separately approved Hostinger Node deployment, select the account's
**server-capable Node.js preset** (for example Other, if offered), Node.js **24**,
and the repository root as application root. Install dependencies with `npm ci`.
Set the build script field to `build` when the UI expects an npm script name, or
use `npm run build` when it accepts a shell command. A combined
`npm ci && npm run build` is appropriate only for a full shell build field. Set
entry file `server/index.mjs` and start command `npm start` in the corresponding
server controls. Use the platform-assigned `PORT`;
do not pin a different port. Confirm these controls and the assigned-port proxy
are offered by the account's actual hosting plan before activation.

`server/index.mjs` starts listening whether Node executes it directly or the host
loader imports it. Import `server/app.mjs` only when a server factory without
startup side effects is needed, such as in tests.

Ship `server/` (including build-generated `server/generated/public-data.json`),
`dist/`, `package.json`, `package-lock.json`, and installed production dependencies.
The build host also needs dev dependencies and source files. The snapshot is
generated only from existing public SSR metadata/biography/contact and venture/
journey data; do not hand-edit it. It lives outside the public document root.

`npm start` binds `0.0.0.0` by default and accepts only the canonical www host and
the approved bare domain. For local preview only, set `PORTFOLIO_LOCAL=1` before
`npm start`; this binds loopback and additionally allows localhost Host/Origin.
Leave this flag unset on Hostinger. The Node server implements routing, MIME,
cache policy and Markdown negotiation itself; `.htaccess` is **not** assumed to
run around a Node reverse proxy.

Keep Hostinger Force HTTPS enabled at the edge. Node deliberately does not infer
TLS, client identity or canonical hosts from arbitrary `X-Forwarded-*` headers.
The app limits MCP bodies to 16 KiB, 32 concurrent MCP requests, 120 MCP requests
per minute per socket peer, and at most 1,024 rate entries. Behind a proxy, clients
can share that conservative peer budget. Before activation, establish the actual
trusted proxy boundary and appropriate edge rate limiting; do not enable broad
forwarded-header trust. Request/header timeouts and connection counts are bounded.

Staging must check both public hosts, assigned `PORT` forwarding, Force HTTPS,
method-preserving bare-host MCP redirects, Host/Origin guards, genuine 404s,
HTML/Markdown GET and HEAD alternation, legal headers, MIME types, no-store and
CDN bypass, and immutable hashed assets. Check edge compression for JS/CSS/HTML
and content encoding/length handling: this origin streams assets without doing
compression itself. Confirm no provider fallback, cache, or header override
replaces Node's responses. Compare the homepage/legal and asset bytes with the
static recovery build, then perform browser checks before any production switch.

Active Node discovery endpoints are `/mcp/server-card`, the compatibility document
`/.well-known/mcp/server-card.json`, and `/.well-known/ai-catalog.json`. Only this
running server adds the homepage/legal `Link: rel="ai-catalog"` header. The
Server Card follows the **experimental** ext-server-card v1 schema; it is not an
accepted SEP-1649 feature. The catalog implements AI Catalog **0.9 release
candidate**, not final 1.0. Both may require updates as their standards evolve.
The official card advertises only integration-tested protocol revisions. The
well-known compatibility document uses `application/json` and declares the same
server identity, canonical `/mcp` endpoint, and tools capability as MCP protocol
discovery. It supports legacy discovery checkers; it is not the experimental
schema-shaped Server Card or an accepted SEP-1649 feature. The catalog continues
to reference the official `/mcp/server-card` document.
The schema URI required by the current Server Card source returned HTTP 404
during implementation; the authoritative `schema.ts` types and field constraints
were checked instead. Recheck schema publication when staging this experimental
discovery feature. No published JSON Schema validation is claimed.

The official SDK supplies modern per-request metadata validation and legacy
stateless compatibility. Its default legacy fallback is SSE; the server instead
uses the documented SDK routing predicate plus its official stateless transport
with JSON responses, alongside the modern JSON handler. No sessions or outbound
actions are provided. The four tools return public snapshot data only.

Authoritative references checked for this implementation:

- [SDK serving API](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/serving/http.md)
- [Legacy routing](https://github.com/modelcontextprotocol/typescript-sdk/blob/main/docs/serving/legacy-clients.md)
- [Server Card schema source](https://github.com/modelcontextprotocol/ext-server-card/blob/main/schema.ts)
- [AI Catalog 0.9 specification](https://github.com/Agent-Card/ai-catalog/blob/main/specification/ai-catalog.md)
