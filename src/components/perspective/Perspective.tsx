import { Manuscript } from './Manuscript';

export function Perspective() {
  return (
    <section
      id="perspective"
      aria-labelledby="perspective-heading"
      className="relative z-10 isolate overflow-clip px-6 pt-20 pb-10 text-ink min-[40rem]:px-10 min-[40rem]:pt-24 min-[64rem]:px-20 min-[64rem]:pt-32"
    >
      <div className="mx-auto grid max-w-[1280px] gap-12 min-[40rem]:gap-16 min-[64rem]:min-h-[668px] min-[64rem]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] min-[64rem]:gap-[clamp(32px,5.5556vw,80px)]">
        <div className="relative z-10 flex max-w-[480px] flex-col gap-6 min-[64rem]:mt-[72.5px] min-[64rem]:gap-[22px] min-[64rem]:pt-[26px]">
          <h2
            id="perspective-heading"
            className="m-0 font-normal text-[40px] leading-[48px] tracking-[-0.8px] min-[40rem]:text-[48px] min-[40rem]:leading-[56px] min-[64rem]:text-[clamp(40px,3.889vw,56px)] min-[64rem]:leading-16 min-[64rem]:tracking-[-1.12px]"
          >
            <span className="block">Perspective</span>
            <em className="block font-serif text-[36px] tracking-[-0.36px] min-[40rem]:text-[44px] min-[64rem]:text-[clamp(36px,3.611vw,52px)] min-[64rem]:tracking-[-0.52px]">
              Measures How.
            </em>
          </h2>
          <div className="flex flex-col gap-4 text-lg leading-7 text-muted">
            <p>
              A book about how people understand life, form beliefs, make decisions, and create or
              destroy their own direction. It draws on psychology, genetics, philosophy and education,
              and on the social structures that shape expectations, particularly in Pakistan.
            </p>
            <p>
              It grows from the same systems thinking behind his engineering and business work:
              understand how someone sees a problem before trying to solve it. In his words, it is
              “the thing I wished existed”.
            </p>
          </div>
        </div>
        <Manuscript />
      </div>
    </section>
  );
}
