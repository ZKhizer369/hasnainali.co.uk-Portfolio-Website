import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { useEnhancement } from '../../EnhancementProvider';
import CardSwap, { Card } from './CardSwap';
import { ventures, type Venture } from './ventureData';
import { useMotionEnvironment } from './useMotionEnvironment';
import { whenHeroReady } from '../../imageDelivery';
import { useNearViewport } from '../../useNearViewport';
import { DeferredVenturePicture } from './DeferredVenturePicture';
import { enqueueImageDeck } from '../../ventureImageQueue';

// Match the existing grid gutters/tile padding and the scaled 600px card within
// its perspective stage. Reserve the front card's width for every stack slot.
const imageSizes = '(min-width: 100rem) 600px, (min-width: 64rem) calc(44vw - 107.36px), (min-width: 48rem) calc(44vw - 91.52px), (min-width: 40rem) min(600px, calc(88vw - 114.4px)), calc(88vw - 51.04px)';

export function VentureItem({ venture, index, onDragActiveChange }: {
  venture: Venture;
  index: number;
  onDragActiveChange: (id: string, active: boolean) => void;
}) {
  const target = useRef<HTMLDivElement>(null);
  const stackTarget = useRef<HTMLDivElement>(null);
  const near = useNearViewport(stackTarget, 300);
  const [heroReady, setHeroReady] = useState(false);
  const [frontSettled, setFrontSettled] = useState(false);
  const [imagesActive, setImagesActive] = useState(false);
  const releaseImages = useRef<(() => void) | null>(null);
  const settledSlides = useRef(new Set<number>());
  const readySlides = useRef(new Set<number>());
  const [imagesReady, setImagesReady] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  useEffect(() => {
    let disposed = false;
    void whenHeroReady().then(() => { if (!disposed) setHeroReady(true); });
    return () => { disposed = true; };
  }, []);
  useEffect(() => {
    const stack = stackTarget.current;
    if (!near || !heroReady || !stack) return;
    const release = enqueueImageDeck(stack, () => setImagesActive(true));
    releaseImages.current = release;
    return release;
  }, [near, heroReady]);
  const autoplayDelayRef = useRef<number | null>(null);
  const [autoplayDelay, setAutoplayDelay] = useState(4500);
  const [dragActive, setDragActive] = useState(false);
  const [wideLayout, setWideLayout] = useState(false);
  useEffect(() => {
    const query = window.matchMedia('(min-width: 48rem)');
    const update = () => setWideLayout(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (autoplayDelayRef.current === null) {
      // Separate random timing bands keep each business on its own cadence.
      const band = 3000 / ventures.length;
      autoplayDelayRef.current = Math.round(4500 + index * band + Math.random() * (band - 1));
    }
    setAutoplayDelay(autoplayDelayRef.current);
  }, [index]);
  const enhanced = useEnhancement();
  const { ready, reducedMotion } = useMotionEnvironment();
  const moving = enhanced && ready && !reducedMotion && wideLayout;
  const { scrollYProgress } = useScroll({ target, offset: ['start 1', 'start 0.25'] });
  const progress = useSpring(scrollYProgress, { stiffness: 52, damping: 24, mass: 1.2 });
  const remaining = useTransform(progress, progress => {
    const bounded = Math.min(1, Math.max(0, progress));
    return 1 - bounded * bounded * (3 - 2 * bounded);
  });
  const x = useTransform(remaining, value => value * 32 * (index % 2 ? 1 : -1));
  const y = useTransform(remaining, value => value * -48);
  const handleDragActiveChange = useCallback((active: boolean) => {
    setDragActive(active);
    onDragActiveChange(venture.id, active);
  }, [onDragActiveChange, venture.id]);
  const copyClass = 'venture-copy grid min-h-[72px] min-w-0 content-start gap-2 rounded-sm min-[40rem]:min-h-[88px] min-[48rem]:min-h-[124px] min-[64rem]:min-h-[88px]';
  const headingId = `venture-${venture.id}-heading`;
  const copy = (
    <>
      <h3 id={headingId} className="text-2xl leading-[1.2] tracking-normal text-balance min-[40rem]:text-[30px]">{venture.name}</h3>
      <p className="max-w-[32em] text-[15px] leading-[1.45] text-muted min-[40rem]:text-base">{venture.subtitle}</p>
    </>
  );

  return (
    <div ref={target} data-drag-active={dragActive ? '' : undefined} data-image-failed={imageFailed ? '' : undefined} className="h-full min-w-0">
      <motion.article
        className="venture-row relative isolate flex h-full min-w-0 flex-col gap-2 rounded-[26px] border border-transparent bg-[#efefeb] px-3 pt-4 pb-2 hover:bg-mist focus-within:bg-mist motion-safe:transition-[background-color,border-color] motion-safe:duration-[420ms] motion-safe:ease-fluid min-[40rem]:px-6 min-[40rem]:pt-6 min-[40rem]:pb-3 min-[64rem]:px-8 min-[64rem]:pt-8 min-[64rem]:pb-4"
        aria-labelledby={headingId}
        data-venture={venture.id}
        initial={false}
        style={{ x: moving ? x : 0, y: moving ? y : 0 }}
      >
        {venture.url !== '#' ? (
          <a
            href={venture.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${copyClass} venture-link min-[48rem]:pointer-fine:after:absolute min-[48rem]:pointer-fine:after:inset-0 min-[48rem]:pointer-fine:after:rounded-3xl min-[48rem]:pointer-fine:after:content-[''] min-[48rem]:pointer-fine:focus-visible:outline-none min-[48rem]:pointer-fine:focus-visible:after:outline-2 min-[48rem]:pointer-fine:focus-visible:after:outline-offset-4 min-[48rem]:pointer-fine:focus-visible:after:outline-ink`}
            aria-label={`Visit ${venture.name} website (opens in a new tab)`}
          >
            {copy}
          </a>
        ) : (
          <div className={copyClass}>{copy}</div>
        )}
        <div ref={stackTarget} data-drag-active={dragActive ? '' : undefined} className="venture-stack relative z-[1] isolate mx-auto mt-auto w-full max-w-[680px] min-w-0 overflow-clip rounded-2xl data-[drag-active]:overflow-visible">
          <CardSwap
            ready={imagesReady}
            width={600}
            height={400}
            cardDistance={index % 2 ? 32 : -32}
            verticalDistance={40}
            depth={70}
            skewAmount={index % 2 ? 4 : -4}
            visibleCards={3}
            delay={autoplayDelay}
            speed={0.8}
            onDragActiveChange={handleDragActiveChange}
            intro={false}
            parallax={0.16}
            hoverSpread={0.08}
            dim={0.26}
            theme="light"
            label={`${venture.name} image cards. Click, drag, or use arrow keys to swap.`}
          >
            {venture.slides.map((slide, slot) => (
              <Card key={`${venture.id}-${slot}`}>
                <DeferredVenturePicture
                  src={slide.src}
                  sizes={imageSizes}
                  alt={`${venture.name} — image ${slot + 1}`}
                  contain={slide.fit === 'contain'}
                  active={imagesActive && (slot === 0 || frontSettled)}
                  front={slot === 0}
                  onReady={(available) => {
                    settledSlides.current.add(slot);
                    if (settledSlides.current.size === venture.slides.length) releaseImages.current?.();
                    // Give the initially visible image the bandwidth first.
                    // Rear images follow its decode (or terminal error), while
                    // movement still waits for all three successful decodes.
                    if (slot === 0) setFrontSettled(true);
                    if (!available) {
                      setImageFailed(true);
                      return;
                    }
                    readySlides.current.add(slot);
                    if (readySlides.current.size === venture.slides.length) setImagesReady(true);
                  }}
                />
              </Card>
            ))}
          </CardSwap>
        </div>
      </motion.article>
    </div>
  );
}
