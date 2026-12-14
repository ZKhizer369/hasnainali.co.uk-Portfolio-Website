export function FooterIntro({ connectHref = '#connect' }: { connectHref?: string }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-8 min-[80rem]:w-[calc(510px_+_208*var(--footer-step))]">
      <div className="flex w-full flex-col items-start gap-6">
        <h2
          id="footer-heading"
          className="text-[34px] leading-10 font-normal tracking-[-0.68px] min-[80rem]:min-h-[calc(128px_+_48*var(--footer-step))] min-[80rem]:text-[length:calc(56px_+_18*var(--footer-step))] min-[80rem]:leading-16 min-[80rem]:tracking-[calc(-1.12px_-_0.36*var(--footer-step))]"
        >
          <a href={connectHref} className="block">
            <span className="block">Let's build</span>
            <em className="block font-serif text-[30px] tracking-[-0.3px] min-[80rem]:mt-[calc(21*var(--footer-step))] min-[80rem]:text-[length:calc(52px_+_22*var(--footer-step))] min-[80rem]:tracking-[calc(-0.52px_-_0.22*var(--footer-step))]">
              what matters.
            </em>
          </a>
        </h2>
        <p className="w-full max-w-[486px] text-lg leading-7 text-muted min-[80rem]:max-w-[calc(486px_+_214*var(--footer-step))] min-[80rem]:text-[length:calc(18px_+_10*var(--footer-step))]">
          Exploring ideas, building businesses, and connecting with people who see possibilities worth
          pursuing.
        </p>
      </div>
      <div className="relative h-11 w-full">
        <a
          href="mailto:contact@hasnainali.co.uk"
          className="absolute top-0 -left-2 flex h-11 items-center rounded-[2px] px-2 text-[15px] leading-6 whitespace-nowrap text-muted transition-colors hover:text-ink hover:underline active:text-action min-[80rem]:text-[length:calc(15px_+_11*var(--footer-step))]"
        >
          contact@hasnainali.co.uk
        </a>
      </div>
    </div>
  );
}
