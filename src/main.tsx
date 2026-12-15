import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import { App } from './App';
import { registerPublicTools } from './webmcp';
import { initializePublicTools } from './webmcpSupport';
import './styles.css';

// Register during module initialization, without waiting for another network request.
void initializePublicTools(document, async () => ({ registerPublicTools }));

const container = document.getElementById('root')!;
const staticDocument = container.cloneNode(true);
let root: Root;
let failed = false;

function reportFatal(error: unknown) {
  console.error('Application initialization failed.', error);
  window.__SITE_BOOT__?.fail();
  if (failed) return;
  failed = true;

  // Terminal recovery only: React can remove its tree after an uncaught error.
  // Keep the original readable document, with no attempt to mount a second app.
  queueMicrotask(() => {
    root?.unmount();
    container.replaceChildren(...staticDocument.childNodes);
    window.__SITE_BOOT__?.activateDeferredImages(container);
  });
}

try {
  const options = {
    onUncaughtError: reportFatal,
    onRecoverableError(error: unknown) {
      console.error('React hydration recovery.', error);
      window.__SITE_BOOT__?.fail();
    },
  };

  if (window.__SITE_BOOT__?.state === 'failed') {
    window.__SITE_BOOT__.activateDeferredImages(container);
  } else if (container.childElementCount > 0) {
    root = hydrateRoot(container, <App />, options);
  } else {
    root = createRoot(container, options);
    root.render(<App />);
  }
} catch (error) {
  reportFatal(error);
}
