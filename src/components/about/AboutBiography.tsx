import { ScrollLinkedText } from './ScrollLinkedText';

export function AboutBiography({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="relative z-10 min-w-0 min-[40rem]:col-span-2 min-[64rem]:col-span-1 min-[64rem]:pt-[clamp(0px,calc(63.4615vw-650px),264px)]">
      <ScrollLinkedText
        direction="right"
        reducedMotion={reducedMotion}
        className="max-w-[427px]"
      >
        <h2 id="about-heading" className="font-semibold">
          <span className="block text-[36px] leading-[40px] tracking-[-0.02em] min-[40rem]:text-[40px] min-[64rem]:whitespace-nowrap min-[64rem]:text-[clamp(26px,calc(3.125vw-5px),40px)] min-[64rem]:leading-none">
            Both places shaped me.
          </span>
          <em className="block font-serif text-[32px] leading-[40px] font-bold tracking-[-0.01em] min-[40rem]:text-[36px] min-[64rem]:whitespace-nowrap min-[64rem]:text-[clamp(24px,calc(2.8125vw-4.5px),36px)] min-[64rem]:leading-[1.111111]">
            Neither defines me.
          </em>
        </h2>
        <div className="mt-6 flex flex-col gap-4 text-lg leading-7 text-muted">
          <p>
            I grew up in Islamabad, trained as a mechanical engineer, and learned about automotive
            factories in the UK. Now, I'm back in Pakistan, building businesses and offering help.
          </p>
          <p>
            As co-founder of AURTX Automation, I build businesses the way engineers build systems,
            and I'll tell you plainly whether I can help.
          </p>
        </div>
      </ScrollLinkedText>
    </div>
  );
}
