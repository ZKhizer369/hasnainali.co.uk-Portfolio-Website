import { useLayoutEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from 'motion/react';
import { useMotionEnvironment } from '../ventures/useMotionEnvironment';
import { useEnhancement } from '../../EnhancementProvider';
import { captureScrollPosition, restoreScrollPosition } from '../../scrollPosition';
import { chapters } from './chapters';
import { JourneyChapter } from './JourneyChapter';
import LightTunnel from './LightTunnel';
import { CHAPTER_TRAVEL, FINAL_RUNWAY, chapterPosition, visibleChapter } from './timeline';
import { useJourneySnap } from './useJourneySnap';

function JourneyHeader() {
  return (
    <header className="journey-header relative flex-none px-6 pt-18 pb-4 text-center max-md:pt-10">
      <h2
        id="journey-heading"
        className="m-0 font-serif text-[clamp(32px,4.45vw,64px)] leading-none font-bold tracking-[-0.01em] italic"
      >
        The journey so far.
      </h2>
      <p className="mx-auto mt-3 mb-0 text-base leading-6 text-muted max-sm:mt-2 max-sm:text-sm max-sm:leading-5">
        From engineering to entrepreneurship.
      </p>
      <p className="mx-auto mt-[26px] mb-0 max-w-[387px] text-2xl leading-none text-muted max-sm:mt-5 max-sm:max-w-[290px] max-sm:text-lg max-sm:leading-6">
        “Every stage added a system, a skill, and a standard.”
      </p>
    </header>
  );
}

function SlidingChapter({
  index,
  progress,
  distance,
  active,
}: {
  index: number;
  progress: MotionValue<number>;
  distance: MotionValue<number>;
  active: boolean;
}) {
  const x = useTransform(() => chapterPosition(progress.get(), index, chapters.length, distance.get()));

  return (
    <motion.li
      className="journey-slide pointer-events-none col-start-1 row-start-1 min-w-0 self-center will-change-transform"
      style={{ x }}
      aria-hidden={!active}
      inert={!active}
      data-chapter={index + 1}
    >
      <JourneyChapter chapter={chapters[index]} />
    </motion.li>
  );
}

function PinnedJourney() {
  const wrapperRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const laneRef = useRef<HTMLOListElement>(null);
  const distance = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: wrapperRef, offset: ['start start', 'end end'] });
  const [active, setActive] = useState(() => visibleChapter(scrollYProgress.get(), chapters.length));
  const activeRef = useRef(active);
  const [fits, setFits] = useState(true);
  const pendingPosition = useRef<ReturnType<typeof captureScrollPosition> | null>(null);
  useJourneySnap(wrapperRef, chapters.length, fits);

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    const next = visibleChapter(value, chapters.length);
    if (activeRef.current !== next) {
      activeRef.current = next;
      setActive(next);
    }
  });

  useLayoutEffect(() => {
    const stage = stageRef.current;
    const lane = laneRef.current;
    const wrapper = wrapperRef.current;
    if (!stage || !lane || !wrapper) return;
    const measure = () => {
      // Measure static layout only; moving slides never influence scroll geometry.
      const header = wrapper.querySelector<HTMLElement>('.journey-header');
      const space = lane.parentElement;
      if (!header || !space) return;
      const padding = getComputedStyle(space);
      const chapterHeights = [...lane.querySelectorAll<HTMLElement>('.journey-chapter')]
        .map((item) => item.offsetHeight);
      const tallest = Math.max(...chapterHeights);
      const required = header.offsetHeight + tallest + parseFloat(padding.paddingTop) + parseFloat(padding.paddingBottom);
      const nextFits = required <= window.innerHeight;
      if (nextFits !== fits) {
        pendingPosition.current = captureScrollPosition();
        setFits(nextFits);
        return;
      }
      distance.set((stage.clientWidth + lane.clientWidth) / 2 + 24);
      wrapper.style.height = fits
        ? `${window.innerHeight * (1 + chapters.length * CHAPTER_TRAVEL + FINAL_RUNWAY)}px`
        : '';
    };
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    observer.observe(lane);
    observer.observe(wrapper.querySelector('.journey-header')!);
    for (const item of lane.children) observer.observe(item);
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [distance, fits]);

  useLayoutEffect(() => {
    if (pendingPosition.current) {
      restoreScrollPosition(pendingPosition.current);
      pendingPosition.current = null;
    }
  }, [fits]);

  return (
    <section
      id="journey"
      ref={wrapperRef}
      className={fits ? 'journey-wrapper relative bg-canvas text-ink' : 'journey-static relative bg-canvas pb-16 text-ink'}
      aria-labelledby="journey-heading"
      style={fits ? { height: `${(1 + chapters.length * CHAPTER_TRAVEL + FINAL_RUNWAY) * 100}vh` } : undefined}
    >
      <div ref={stageRef} className={fits ? 'journey-stage sticky top-0 isolate flex h-screen flex-col overflow-clip' : 'relative flex flex-col'}>
        {fits && (
          <div className="journey-background pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
            <LightTunnel
              cableColor="#cfe6ff"
              pulseColor="#8fc8ff"
              cableCount={56}
              pulseDensity={0.5}
              flowDirection="inward"
              mouseInteraction
              clickSurge
              lightMode
              opacity={0.3}
              tunnelOpacity={0}
              centerX={0}
              centerY={0}
              bend={0}
              mouseStrength={0}
            />
          </div>
        )}
        <JourneyHeader />
        <div className="journey-chapter-space flex min-h-0 flex-1 items-center justify-center pt-6 pb-12 max-sm:pt-4 max-sm:pb-7 [@media(max-height:45rem)]:pb-5 max-sm:[@media(max-height:45rem)]:pb-5">
          <ol
            ref={laneRef}
            className={fits
              ? 'journey-lane m-0 grid w-[min(840px,calc(100%-64px))] list-none p-0 max-sm:w-[calc(100%-32px)]'
              : 'journey-static-list mx-auto mt-10 mb-0 w-[min(840px,calc(100%-64px))] list-none p-0 max-sm:w-[calc(100%-32px)] [&>li+li]:mt-8 [&>li+li]:border-t [&>li+li]:border-rule [&>li+li]:pt-8'}
          >
            {chapters.map((chapter, index) => fits ? (
              <SlidingChapter
                key={chapter.title}
                index={index}
                progress={scrollYProgress}
                distance={distance}
                active={active === index}
              />
            ) : (
              <li key={chapter.title}>
                <JourneyChapter chapter={chapter} />
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function Journey() {
  const { reducedMotion, ready } = useMotionEnvironment();
  const enhanced = useEnhancement();

  if (!enhanced || !ready || reducedMotion) {
    return (
      <section id="journey" className="journey-static relative bg-canvas pb-16 text-ink" aria-labelledby="journey-heading">
        <JourneyHeader />
        <ol className="journey-static-list mx-auto mt-10 mb-0 w-[min(840px,calc(100%-48px))] list-none p-0 [&>li+li]:mt-8 [&>li+li]:border-t [&>li+li]:border-rule [&>li+li]:pt-8">
          {chapters.map((chapter) => (
            <li key={chapter.title}>
              <JourneyChapter chapter={chapter} />
            </li>
          ))}
        </ol>
      </section>
    );
  }

  return <PinnedJourney />;
}
