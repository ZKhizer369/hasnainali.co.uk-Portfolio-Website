import type { ReactNode } from 'react';
import Particles from './Particles';
import { useMotionEnvironment } from './ventures/useMotionEnvironment';

export function ReadingSections({ children }: { children: ReactNode }) {
  const { reducedMotion, documentVisible } = useMotionEnvironment();

  return (
    <div className="relative isolate overflow-clip bg-mist">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        {/* Keep the shared field in view without allocating a canvas as tall as both sections. */}
        <div className="sticky top-0 h-svh max-h-full">
          <Particles
            key={reducedMotion ? 'still' : 'animated'}
            particleColors={['#748694']}
            particleCount={200}
            particleSpread={10}
            speed={0.1}
            particleBaseSize={100}
            glow={0.5}
            twinkle={0.3}
            opacity={0.6}
            moveParticlesOnHover
            hoverEffect="parallax"
            clickBurst={false}
            paused={reducedMotion || !documentVisible}
          />
        </div>
      </div>
      {children}
    </div>
  );
}
