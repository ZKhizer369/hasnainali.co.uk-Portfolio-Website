/// <reference types="vite/client" />

declare const __BUILD_YEAR__: number;

interface Window {
  __SITE_BOOT__?: {
    state: 'waiting' | 'complete' | 'failed';
    startedAt: number;
    revealDeadline: number;
    layoutReady: boolean;
    restoreLayout?: () => void;
    lockRoot: () => void;
    fail: () => void;
    activateDeferredImages: (root?: ParentNode) => void;
  };
}
