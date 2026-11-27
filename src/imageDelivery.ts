import variants from './imageVariants.json';

type ImageVariant = { src: string; width: number };

// The original PNG remains the img fallback. Supporting browsers choose one
// lossless WebP source, without downloading the fallback as well.
export function webpSourceSet(original: string) {
  const sources = (variants as Record<string, ImageVariant[]>)[original];
  return sources?.map(({ src, width }) => `${src} ${width}w`).join(', ');
}

export async function settleImage(image: HTMLImageElement, signal?: AbortSignal) {
  if (!image.complete && !signal?.aborted) {
    await new Promise<void>((resolve) => {
      const finish = () => {
        image.removeEventListener('load', finish);
        image.removeEventListener('error', finish);
        signal?.removeEventListener('abort', finish);
        resolve();
      };
      image.addEventListener('load', finish, { once: true });
      image.addEventListener('error', finish, { once: true });
      signal?.addEventListener('abort', finish, { once: true });
      if (image.complete || signal?.aborted) finish();
    });
  }
  if (!signal?.aborted && image.naturalWidth > 0) {
    await image.decode?.().catch(() => undefined);
  }
}

let heroReadiness: Promise<void> | undefined;

// Below-fold requests wait for the essential hero, independently of fonts or
// splash animation. Reuse its settlement across all eight stacks.
export function whenHeroReady() {
  return heroReadiness ??= Promise.all(
    [...document.querySelectorAll<HTMLImageElement>('[data-hero] img[fetchpriority="high"]')]
      .map((image) => settleImage(image)),
  ).then(() => undefined);
}
