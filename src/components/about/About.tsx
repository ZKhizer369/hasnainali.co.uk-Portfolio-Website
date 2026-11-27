import { useMotionEnvironment } from '../ventures/useMotionEnvironment';
import { AboutBiography } from './AboutBiography';
import { AboutCharacter } from './AboutCharacter';

export function About() {
  const { reducedMotion } = useMotionEnvironment();

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="relative z-10 isolate overflow-clip px-6 pt-10 pb-4 text-ink min-[40rem]:px-10 min-[64rem]:pr-10 min-[64rem]:pb-8 min-[64rem]:pl-20"
    >
      <div className="relative mx-auto grid max-w-[1320px] gap-10 min-[40rem]:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] min-[64rem]:grid-cols-[minmax(0,330fr)_minmax(0,550fr)_minmax(0,440fr)] min-[64rem]:gap-0">
        <AboutCharacter reducedMotion={reducedMotion} />
        <div className="relative isolate aspect-[510/638] min-w-0 min-[64rem]:mr-10">
          <img
            src="/assets/about-mint-glow.svg"
            loading="lazy"
            fetchPriority="low"
            alt=""
            aria-hidden="true"
            width={840}
            height={920}
            className="pointer-events-none absolute top-[-93px] left-1/2 -z-10 h-[920px] w-[840px] max-w-none -translate-x-1/2"
          />
          <picture>
            {/* <source type="image/webp" srcSet={webpSourceSet('/assets/about-portrait.jpg')} sizes="510px" /> */}
            <img
              src="/assets/about-portrait.jpg"
              loading="lazy"
              fetchPriority="low"
              alt="Hasnain Ali seated in a navy suit"
              width={510}
              height={638}
              className="absolute inset-0 size-full rounded-3xl object-cover"
            />
          </picture>
        </div>
        <AboutBiography reducedMotion={reducedMotion} />
      </div>
    </section>
  );
}
