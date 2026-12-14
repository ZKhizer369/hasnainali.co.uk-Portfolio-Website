const parts = [
  { label: 'Part One', title: 'How People See' },
  { label: 'Part Two', title: 'What Shapes Us' },
  { label: 'Part Three', title: 'Problems and Frameworks' },
  { label: 'Part Four', title: 'Society and the Individual' },
];

function ContentsSheet() {
  return (
    <article
      aria-label="Manuscript contents"
      className="manuscript-contents relative isolate flex min-h-[520px] w-full flex-col justify-between overflow-clip rounded-sm bg-canvas px-6 py-10 shadow-[0_8px_32px_rgb(20_33_61/6%)] min-[80rem]:absolute min-[80rem]:top-0 min-[80rem]:left-[38.8889%] min-[80rem]:h-[520px] min-[80rem]:w-[61.1111%] min-[80rem]:pr-[4.4444cqw] min-[80rem]:pl-[26.6667cqw]"
    >
      <div className="flex shrink-0 flex-col gap-6">
        <h3 className="font-serif text-[15px] leading-6 font-normal text-muted italic">Contents</h3>
        <ol className="m-0 list-none divide-y divide-rule p-0">
          {parts.map((part) => (
            <li key={part.label} className="flex flex-col gap-1 py-4">
              <p className="text-[13px] leading-5 text-muted">{part.label}</p>
              <p className="font-serif text-lg leading-7 tracking-[-0.09px] min-[80rem]:text-[clamp(14px,2.5cqw,18px)]">
                {part.title}
              </p>
            </li>
          ))}
        </ol>
      </div>
      <p className="shrink-0 text-[13px] leading-5 text-muted">In draft</p>
    </article>
  );
}

function OpeningSheet() {
  return (
    <article
      aria-label="Manuscript opening page"
      className="manuscript-opening relative z-10 isolate flex min-h-[560px] w-full flex-col justify-between gap-6 overflow-clip rounded-sm bg-canvas px-6 py-10 shadow-[0_16px_48px_rgb(20_33_61/8%)] min-[80rem]:absolute min-[80rem]:top-16 min-[80rem]:left-0 min-[80rem]:h-[560px] min-[80rem]:w-[61.1111%] min-[80rem]:gap-0 min-[80rem]:px-[6.6667cqw] min-[80rem]:pt-12"
    >
      <div>
        <header className="flex flex-col gap-4">
          <div className="flex items-start justify-between gap-3 text-[11px] leading-5 text-muted min-[80rem]:text-[clamp(10px,1.8056cqw,13px)]">
            <p className="font-serif italic">Perspective Measures How</p>
            <p>Draft</p>
          </div>
          <div className="h-px bg-rule" />
        </header>
        <div className="flex flex-col gap-8 pt-12 min-[80rem]:pt-[8.8889cqw]">
          <div className="relative w-fit font-serif text-[clamp(18px,5.8vw,30px)] leading-[1.4] tracking-[-0.005em] min-[80rem]:text-[clamp(20px,4.1667cqw,30px)]">
            <p className="whitespace-nowrap">The same situation</p>
            <p className="whitespace-nowrap">can break one person</p>
            <p className="whitespace-nowrap">and build another.</p>
            <div className="pointer-events-none absolute top-[4em] left-[2.1667em] h-[1.4px] w-[208px]" aria-hidden="true">
              <img
                src="/assets/manuscript-pencil-underline.svg"
                width={210}
                height={4}
                style={{ width: 'auto', height: 'auto' }}
                loading="lazy"
                fetchPriority="low"
                alt=""
                className="absolute -top-px -left-px block max-w-none origin-top-left scale-75 min-[80rem]:scale-[0.85] min-[90rem]:scale-100"
              />
            </div>
          </div>
          <div className="flex flex-col gap-3 font-serif text-[15px] leading-[26px] text-muted min-[80rem]:text-[clamp(13px,2.0834cqw,15px)]">
            <p>
              Perspective is not simply a viewpoint. It is the lens through which everything else
              gets filtered — decisions, relationships, ambition, and identity.
            </p>
            <p>It is not about getting pumped up. It is about getting clear.</p>
          </div>
        </div>
      </div>
      <p className="w-full text-center text-[13px] leading-5 text-muted">i</p>
    </article>
  );
}

export function Manuscript() {
  return (
    <div className="manuscript relative isolate mx-auto flex w-full max-w-[720px] flex-col gap-6 min-[80rem]:block min-[80rem]:h-[668px] min-[80rem]:[container-type:inline-size]">
      <div className="pointer-events-none absolute top-10 left-[13.8889%] -z-10 size-[560px]" aria-hidden="true">
        <img
          src="/assets/manuscript-mint-glow.svg"
          width={880}
          height={880}
          loading="lazy"
          fetchPriority="low"
          alt=""
          className="absolute -top-40 -left-40 block max-w-none"
        />
      </div>
      <OpeningSheet />
      <ContentsSheet />
    </div>
  );
}
