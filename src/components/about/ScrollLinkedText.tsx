import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useEnhancement } from '../../EnhancementProvider';

type TextScrollOffsets = [`start ${number}`, `start ${number}`];

// Each pair sets when the element's top starts and finishes its slide, measured
// as viewport fractions from the top. A lower fraction makes that event later.
export const LEFT_TEXT_SCROLL_OFFSETS: TextScrollOffsets = ['start 0.78', 'start 0.32'];
export const RIGHT_TEXT_SCROLL_OFFSETS: TextScrollOffsets = ['start 1', 'start 0.5'];

type ScrollLinkedTextProps = {
  children: ReactNode;
  className?: string;
  direction: 'left' | 'right';
  reducedMotion: boolean;
};

export function ScrollLinkedText({
  children,
  className,
  direction,
  reducedMotion,
}: ScrollLinkedTextProps) {
  const enhanced = useEnhancement();
  const target = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target,
    offset: direction === 'left' ? LEFT_TEXT_SCROLL_OFFSETS : RIGHT_TEXT_SCROLL_OFFSETS,
  });
  const x = useTransform(scrollYProgress, (progress) => {
    const bounded = Math.min(1, Math.max(0, progress));
    const eased = bounded * bounded * (3 - 2 * bounded);
    const travel = direction === 'left' ? -96 : 96;

    return travel * (1 - eased);
  });

  return (
    <div ref={target} className={className}>
      <motion.div style={{ x: !enhanced || reducedMotion ? 0 : x }}>{children}</motion.div>
    </div>
  );
}
