import { takeaways, type Takeaway } from './takeawayContent';

function TakeawayCell({
  entry,
  positive,
}: {
  entry: Takeaway['avoid'];
  positive: boolean;
}) {
  const mark = positive ? 'do' : 'dont';

  return (
    <div
      className={`flex min-w-0 items-start gap-4 px-5 min-[80rem]:gap-5 min-[80rem]:px-10 min-[80rem]:py-8 ${
        positive ? 'rounded-xl bg-mist py-5 min-[80rem]:rounded-none min-[80rem]:bg-transparent' : ''
      }`}
    >
      <picture aria-hidden="true" className="block shrink-0">
        <source
          media="(min-width: 80rem)"
          srcSet={`/assets/takeaways-${mark}-desktop.svg`}
          width={32}
          height={32}
        />
        <img
          src={`/assets/takeaways-${mark}-mobile.svg`}
          width={28}
          height={28}
          loading="lazy"
          fetchPriority="low"
          alt=""
          className="block size-[28px] max-w-none min-[80rem]:size-[32px]"
        />
      </picture>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pt-0.5 min-[80rem]:gap-2">
        <p
          className={`text-[17px] leading-6 min-[80rem]:text-[length:calc(20px_+_6*var(--takeaways-step))] min-[80rem]:leading-7 ${
            positive ? 'font-medium text-ink' : 'text-muted'
          }`}
        >
          <span className="sr-only">{positive ? 'Do: ' : 'Don’t: '}</span>
          {entry.statement}
        </p>
        <p className="text-[15px] leading-[22px] text-muted min-[80rem]:text-[length:calc(15px_+_7*var(--takeaways-step))]">
          {entry.detail}
        </p>
      </div>
    </div>
  );
}

export function TakeawayLedger() {
  return (
    <div className="relative isolate">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-px right-0 bottom-0 -z-10 hidden rounded-2xl bg-mist min-[80rem]:left-[calc(50%_+_100px_-_34*var(--takeaways-step))] min-[80rem]:block"
      />
      <div
        aria-hidden="true"
        className="hidden min-[80rem]:grid min-[80rem]:grid-cols-[200px_repeat(2,minmax(0,1fr))]"
      >
        <div />
        <p className="px-10 pt-8 pb-2 font-serif text-[length:calc(16px_+_6*var(--takeaways-step))] leading-5 tracking-[calc(1.28px_+_0.48*var(--takeaways-step))] text-muted uppercase italic">
          Don't
        </p>
        <p className="px-10 pt-8 pb-2 font-serif text-[length:calc(13px_+_9*var(--takeaways-step))] leading-5 tracking-[calc(1.04px_+_0.72*var(--takeaways-step))] uppercase italic">
          Do
        </p>
      </div>
      <ul className="m-0 list-none p-0">
        {takeaways.map(({ topic, avoid, pursue }) => (
          <li
            key={topic}
            className="flex flex-col gap-4 border-t border-rule py-8 min-[80rem]:grid min-[80rem]:grid-cols-[200px_repeat(2,minmax(0,1fr))] min-[80rem]:gap-0 min-[80rem]:border-t-0 min-[80rem]:border-b min-[80rem]:py-0"
          >
            <h3 className="text-lg leading-7 font-medium min-[80rem]:py-8 min-[80rem]:pr-6 min-[80rem]:text-[length:calc(18px_+_9*var(--takeaways-step))]">
              {topic}
            </h3>
            <div className="min-[80rem]:contents">
              <TakeawayCell entry={avoid} positive={false} />
              <div aria-hidden="true" className="py-1 pl-[33.5px] min-[80rem]:hidden">
                <div className="h-6 w-px bg-rule" />
              </div>
              <TakeawayCell entry={pursue} positive />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
