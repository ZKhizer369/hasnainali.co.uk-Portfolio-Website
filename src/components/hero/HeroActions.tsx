import { MagneticHeroLink } from './MagneticHeroLink';

export function HeroAction({ variant }: { variant: 'primary' | 'story' }) {
  const primary = variant === 'primary';

  return (
    <MagneticHeroLink
      href={primary ? 'https://wa.me/923001680938' : '#about'}
      className={`relative flex h-16 w-full shrink-0 items-center rounded-2xl text-xl leading-6 font-medium whitespace-nowrap ${primary ? 'pr-16 pl-[15px] text-white' : 'bg-white pr-14 pl-3 text-ink'}`}
      style={primary ? {
        backgroundImage: 'linear-gradient(90deg, rgb(17, 26, 53) 0%, rgb(26, 39, 80) 24.038%, rgb(10, 15, 31) 55.288%, rgb(31, 47, 96) 75%, rgb(43, 64, 133) 100%)',
      } : undefined}
    >
      {primary ? 'Get in Touch' : 'Read my story'}
      <img
        src={primary ? '/assets/hero-button-primary-arrow.svg' : '/assets/hero-button-story-arrow.svg'}
        width={44}
        height={47}
        style={{ width: 'auto', height: 'auto' }}
        alt=""
        className={`absolute top-[calc(50%-0.33px)] block max-w-none -translate-y-1/2 ${primary ? 'right-[12.67px]' : 'right-[8.67px] rotate-90'}`}
      />
    </MagneticHeroLink>
  );
}

export function HeroActions() {
  return (
    <div className="relative z-30 flex flex-col gap-3 px-6 pb-6 min-[40rem]:px-10 md:hidden">
      <HeroAction variant="primary" />
      <HeroAction variant="story" />
    </div>
  );
}
