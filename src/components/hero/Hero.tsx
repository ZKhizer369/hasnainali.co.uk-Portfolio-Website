import { HeroActions } from './HeroActions';
import { HeroBackground } from './HeroBackground';
import { HeroHeadline } from './HeroHeadline';
import { HeroPortrait } from './HeroPortrait';

export function Hero() {
  return (
    <section id="top" data-hero aria-label="Introduction" className="relative isolate h-screen w-full overflow-hidden bg-canvas">
      <HeroBackground />
      <div className="relative grid h-full grid-rows-[auto_minmax(0,1fr)_auto] md:block">
        <HeroHeadline />
        <HeroPortrait />
        <HeroActions />
      </div>
    </section>
  );
}
