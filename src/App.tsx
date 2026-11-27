import { StrictMode } from 'react';
import { EnhancementProvider } from './EnhancementProvider';
import { Hero } from './components/hero/Hero';
import { HeroFooterBand } from './components/hero/HeroFooterBand';
import { LoadingSplash } from './components/LoadingSplash';
import { Ventures } from './components/ventures/Ventures';
import { Journey } from './components/journey/Journey';
import { Perspective } from './components/perspective/Perspective';
import { About } from './components/about/About';
import { ReadingSections } from './components/ReadingSections';
import { Takeaways } from './components/takeaways/TakeawaysSection';
import { ConnectSection } from './components/cta/ConnectSection';
import { SiteFooter } from './components/footer/SiteFooter';

export function App() {
  return (
    <StrictMode>
      <EnhancementProvider>
        <LoadingSplash />
        <main>
          <Hero />
          <HeroFooterBand />
          <Ventures />
          <Journey />
          <ReadingSections>
            <Perspective />
            <About />
          </ReadingSections>
          <Takeaways />
          <ConnectSection />
        </main>
        <SiteFooter />
      </EnhancementProvider>
    </StrictMode>
  );
}
