import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { motion, useSpring } from 'motion/react';
import { useMotionEnvironment } from '../ventures/useMotionEnvironment';

const ATTRACTION_RADIUS = 90;
const MAX_OFFSET = 7;

export function MagneticHeroLink({
  children,
  href,
  className,
  style,
}: {
  children: ReactNode;
  href: string;
  className: string;
  style?: CSSProperties;
}) {
  const boundsRef = useRef<HTMLSpanElement>(null);
  const { reducedMotion, documentVisible } = useMotionEnvironment();
  const x = useSpring(0, { stiffness: 160, damping: 22, mass: 0.4 });
  const y = useSpring(0, { stiffness: 160, damping: 22, mass: 0.4 });

  useEffect(() => {
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reset = () => {
      x.set(0);
      y.set(0);
    };
    const move = (event: PointerEvent) => {
      const bounds = boundsRef.current?.getBoundingClientRect();
      if (!bounds || !bounds.width || !finePointer.matches || event.pointerType !== 'mouse') {
        reset();
        return;
      }

      // The stationary wrapper keeps attraction independent of the animated link.
      const distanceX = Math.max(bounds.left - event.clientX, 0, event.clientX - bounds.right);
      const distanceY = Math.max(bounds.top - event.clientY, 0, event.clientY - bounds.bottom);
      const proximity = Math.max(0, 1 - Math.hypot(distanceX, distanceY) / ATTRACTION_RADIUS);
      const offsetX = (event.clientX - (bounds.left + bounds.width / 2)) / (bounds.width / 2);
      const offsetY = (event.clientY - (bounds.top + bounds.height / 2)) / (bounds.height / 2);
      const magnitude = Math.max(1, Math.hypot(offsetX, offsetY));
      x.set(offsetX / magnitude * MAX_OFFSET * proximity);
      y.set(offsetY / magnitude * MAX_OFFSET * proximity);
    };

    reset();
    if (reducedMotion || !documentVisible) return;
    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    finePointer.addEventListener('change', reset);
    return () => {
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      finePointer.removeEventListener('change', reset);
      reset();
    };
  }, [documentVisible, reducedMotion, x, y]);

  return (
    <span ref={boundsRef} className="relative z-30 block w-full md:w-[205px]">
      <motion.a href={href} className={className} style={{ ...style, x: reducedMotion ? 0 : x, y: reducedMotion ? 0 : y }}>
        {children}
      </motion.a>
    </span>
  );
}
