import { useEffect, useRef, type RefObject } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export function VenturesCursor({ sectionRef }: { sectionRef: RefObject<HTMLElement | null> }) {
  const cursorRef = useRef<HTMLDivElement>(null);
  const pointerX = useMotionValue(-100);
  const pointerY = useMotionValue(-100);
  const x = useSpring(pointerX, { stiffness: 420, damping: 36, mass: 0.4 });
  const y = useSpring(pointerY, { stiffness: 420, damping: 36, mass: 0.4 });

  useEffect(() => {
    const section = sectionRef.current;
    const cursor = cursorRef.current;
    if (!section || !cursor) return;
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const hide = () => {
      visible = false;
      delete section.dataset.cursorActive;
      delete cursor.dataset.active;
    };
    const move = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      const link = target?.closest('.venture-link');
      if (event.pointerType === 'touch' || !pointer.matches || motionPreference.matches || !link) {
        hide();
        return;
      }
      if (!visible) {
        pointerX.jump(event.clientX);
        pointerY.jump(event.clientY);
        x.jump(event.clientX);
        y.jump(event.clientY);
        visible = true;
      } else {
        pointerX.set(event.clientX);
        pointerY.set(event.clientY);
      }
      section.dataset.cursorActive = '';
      cursor.dataset.active = '';
    };
    section.addEventListener('pointermove', move);
    section.addEventListener('pointerleave', hide);
    window.addEventListener('scroll', hide, { passive: true });
    window.addEventListener('blur', hide);
    pointer.addEventListener('change', hide);
    motionPreference.addEventListener('change', hide);
    return () => {
      hide();
      section.removeEventListener('pointermove', move);
      section.removeEventListener('pointerleave', hide);
      window.removeEventListener('scroll', hide);
      window.removeEventListener('blur', hide);
      pointer.removeEventListener('change', hide);
      motionPreference.removeEventListener('change', hide);
    };
  }, [sectionRef, pointerX, pointerY, x, y]);

  return (
    <motion.div ref={cursorRef} className="venture-cursor pointer-events-none invisible fixed top-0 left-0 z-[60] -mt-[29px] -ml-[29px] grid size-[58px] place-items-center rounded-full bg-ink text-canvas opacity-0 motion-safe:transition-[opacity,visibility] motion-safe:duration-150 data-[active]:visible data-[active]:opacity-100" style={{ x, y }} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none">
        <path d="M6 18 18 6M6 6h12v12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </motion.div>
  );
}
