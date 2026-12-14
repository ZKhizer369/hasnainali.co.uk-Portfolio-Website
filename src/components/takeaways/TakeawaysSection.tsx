import { TakeawayLedger } from './TakeawayLedger';

export function Takeaways() {
  return (
    <section
      id="takeaways"
      aria-labelledby="takeaways-heading"
      className="bg-canvas px-6 pt-16 pb-20 text-ink [--takeaways-step:clamp(0px,calc((100vw_-_1280px)/1220),1px)] min-[40rem]:px-10 min-[80rem]:px-20 min-[80rem]:py-32 max-md:pb-5"
    >
      <div className="flex w-full flex-col gap-10 min-[80rem]:gap-20">
        <header className="flex flex-col gap-6 min-[80rem]:grid min-[80rem]:grid-cols-[minmax(0,calc(50%_+_201*var(--takeaways-step)))_minmax(0,1fr)] min-[80rem]:items-center min-[80rem]:gap-0">
          <h2
            id="takeaways-heading"
            className="max-w-[560px] text-[34px] leading-10 font-normal tracking-[-0.68px] min-[80rem]:min-h-[calc(128px_+_30*var(--takeaways-step))] min-[80rem]:text-[length:calc(56px_+_18*var(--takeaways-step))] min-[80rem]:leading-16 min-[80rem]:tracking-[calc(-1.12px_-_0.36*var(--takeaways-step))]"
          >
            <span className="block">Lessons from</span>
            <em className="block font-serif text-[30px] tracking-[-0.3px] min-[80rem]:text-[length:calc(52px_+_22*var(--takeaways-step))] min-[80rem]:tracking-[calc(-0.52px_-_0.22*var(--takeaways-step))]">
              building.
            </em>
          </h2>
          <p className="max-w-[560px] text-base leading-6 text-muted min-[80rem]:min-h-[calc(56px_+_13*var(--takeaways-step))] min-[80rem]:max-w-[calc(560px_+_292*var(--takeaways-step))] min-[80rem]:text-[length:calc(18px_+_9*var(--takeaways-step))] min-[80rem]:leading-7">
            Engineering and entrepreneurship both involve knowing what to question, simplify, and
            leave behind. These are the lessons I carry into building businesses.
          </p>
        </header>
        <TakeawayLedger />
      </div>
    </section>
  );
}
