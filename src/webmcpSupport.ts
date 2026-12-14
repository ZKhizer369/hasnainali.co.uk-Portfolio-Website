export interface PublicTool {
  name: string;
  description: string;
  inputSchema: {
    type: 'object';
    properties: Record<string, never>;
    additionalProperties: false;
  };
  annotations: { readOnlyHint: true };
  execute: (input: unknown) => Promise<string>;
}

interface ModelContext {
  registerTool: (tool: PublicTool) => Promise<void> | void;
  waitForToolsUntil?: (pending: Promise<void>) => unknown;
}

function readModelContext(host: unknown): ModelContext | undefined {
  try {
    const context = (host as { modelContext?: ModelContext } | undefined)?.modelContext;
    if (
      context !== null &&
      (typeof context === 'object' || typeof context === 'function') &&
      typeof context.registerTool === 'function'
    ) {
      return context;
    }
  } catch {
    // Access to an optional experimental API must not interrupt application startup.
  }
  return undefined;
}

export function resolveModelContext(document: Document): ModelContext | undefined {
  const context = readModelContext(document);
  if (context) return context;

  try {
    return readModelContext(document.defaultView?.navigator ?? globalThis.navigator);
  } catch {
    return undefined;
  }
}

type PublicToolsModule = { registerPublicTools: (document: Document) => Promise<void> };

export function initializePublicTools(
  document: Document,
  loadModule: () => Promise<PublicToolsModule>,
): Promise<void> | undefined {
  const context = resolveModelContext(document);
  if (!context) return undefined;

  const pending = Promise.resolve()
    .then(loadModule)
    .then(({ registerPublicTools }) => registerPublicTools(document))
    .catch(() => { /* Optional tool loading or registration must not affect startup. */ });

  // Signal synchronously, before the dynamic import begins, when the browser supports it.
  try {
    const waitForToolsUntil = context.waitForToolsUntil;
    if (typeof waitForToolsUntil === 'function') {
      void Promise.resolve(waitForToolsUntil.call(context, pending)).catch(() => {});
    }
  } catch {
    // Readiness signaling is optional, including on browsers with the registration API.
  }

  return pending;
}
