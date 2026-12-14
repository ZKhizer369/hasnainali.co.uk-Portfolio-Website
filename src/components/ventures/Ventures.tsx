import { useCallback, useEffect, useRef, useState } from 'react';
import { VenturesCursor } from './VenturesCursor';
import { VentureItem } from './VentureItem';
import { ventures } from './ventureData';

export function Ventures() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeDrags, setActiveDrags] = useState<string[]>([]);
  const onDragActiveChange = useCallback((id: string, active: boolean) => {
    setActiveDrags(current => {
      if (active) return current.includes(id) ? current : [...current, id];
      return current.filter(value => value !== id);
    });
  }, []);
  const dragging = activeDrags.length > 0;
  useEffect(() => {
    if (!dragging) return;
    // Cards may leave their tile, while the viewport remains the page boundary.
    const root = document.documentElement;
    const value = root.style.getPropertyValue('overflow-x');
    const priority = root.style.getPropertyPriority('overflow-x');
    root.style.setProperty('overflow-x', 'clip');
    return () => {
      if (value) root.style.setProperty('overflow-x', value, priority);
      else root.style.removeProperty('overflow-x');
    };
  }, [dragging]);
  return (
    <section ref={sectionRef} id="ventures" aria-labelledby="ventures-heading" data-drag-active={activeDrags.length ? '' : undefined} className="relative bg-canvas data-[drag-active]:z-50 [&[data-cursor-active]_.venture-link]:cursor-none">
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-10 px-6 pt-20 pb-8 min-[40rem]:gap-12 min-[40rem]:px-10 min-[40rem]:pt-24 min-[40rem]:pb-10 min-[75rem]:gap-16 min-[75rem]:pt-[120px] min-[75rem]:pb-12">
        <header className="grid items-end gap-6 min-[75rem]:grid-cols-2 min-[75rem]:gap-10">
          <div className="grid gap-4">
            <p className="font-medium text-muted min-[40rem]:text-lg min-[40rem]:leading-7">Ventures</p>
            <h2 id="ventures-heading" className="text-[clamp(28px,9.23vw,36px)] leading-[1.2] tracking-[-0.72px] min-[40rem]:text-[48px] min-[40rem]:leading-[56px] min-[75rem]:text-[56px] min-[75rem]:leading-16 min-[75rem]:tracking-[-1.12px]">
              What I&apos;m <em className="font-serif text-[0.93em] tracking-[-0.01em]">building.</em>
            </h2>
          </div>
          <p className="text-lg leading-7 text-muted">
            Eight businesses across technology, automation, AI and beyond. I take the same approach to each: understand the problem, build the system, and say plainly what&apos;s ready and what&apos;s still in progress.
          </p>
        </header>
      </div>
      <div>
        <ul className="venture-list mx-auto grid w-full max-w-[1600px] gap-5 px-4 pb-16 min-[40rem]:gap-7 min-[40rem]:px-10 min-[40rem]:pb-20 min-[48rem]:grid-cols-2 min-[64rem]:gap-8 min-[75rem]:pb-24">
          {ventures.map((venture, index) => (
            <li key={venture.id} data-drag-active={activeDrags.includes(venture.id) ? '' : undefined} className="relative min-w-0 data-[drag-active]:z-10">
              <VentureItem venture={venture} index={index} onDragActiveChange={onDragActiveChange} />
            </li>
          ))}
        </ul>
      </div>
      <VenturesCursor sectionRef={sectionRef} />
    </section>
  );
}
