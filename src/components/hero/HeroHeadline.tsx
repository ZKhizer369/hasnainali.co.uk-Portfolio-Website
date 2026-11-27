import { HeroAction } from './HeroActions';

export function HeroHeadline() {
  return (
    <div className="relative z-20 mx-6 pt-2 pb-4 [--hero-title-size:clamp(38px,4.6vw,84px)] min-[40rem]:mx-10 min-[40rem]:pt-8 min-[40rem]:pb-6 md:absolute md:inset-x-[5.555556%] md:top-[8vh] md:m-0 md:p-0">
      <p className="mb-4 max-w-[330px] text-base leading-7 font-medium min-[40rem]:text-lg md:mb-0">
        Hasnain Ali — founder, technologist and business builder
      </p>
      <h1 className="sr-only">Engineer by training. Entrepreneur by choice.</h1>
      <div className="flex flex-col justify-between gap-3 font-normal min-[40rem]:flex-row min-[40rem]:gap-4 md:absolute md:inset-x-0 md:top-[15vh]">
        <div className="flex flex-col items-start">
          <p aria-hidden="true" className="m-0 flex flex-col items-start">
            <span className="text-[clamp(42px,8vw,64px)] leading-none tracking-[-0.04em] md:text-[length:var(--hero-title-size)]">Engineer</span>
            <span className="font-serif text-[clamp(32px,5.2vw,46px)] leading-[1.21] tracking-[-0.02em] italic md:text-[clamp(28px,3.45vw,63px)]">by training.</span>
          </p>
          <div className="mt-6 hidden md:block"><HeroAction variant="primary" /></div>
        </div>
        <div className="flex flex-col items-end self-end text-right min-[40rem]:self-auto md:pt-[var(--hero-title-size)]">
          <p aria-hidden="true" className="m-0 flex flex-col items-end">
            <span className="text-[clamp(40px,8vw,64px)] leading-none tracking-[-0.04em] md:text-[length:var(--hero-title-size)]">Entrepreneur</span>
            <span className="font-serif text-[clamp(32px,5.2vw,46px)] leading-[1.21] tracking-[-0.02em] italic md:text-[clamp(28px,3.45vw,63px)]">by choice.</span>
          </p>
          <div className="mt-6 hidden md:block"><HeroAction variant="story" /></div>
        </div>
      </div>
    </div>
  );
}
