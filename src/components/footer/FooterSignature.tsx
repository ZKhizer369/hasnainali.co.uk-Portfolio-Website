export function FooterSignature() {
  return (
    <div className="flex w-full flex-col gap-8 [container-type:inline-size] min-[40rem]:gap-12 min-[80rem]:gap-[calc(64px_+_56*var(--footer-step))]">
      <div className="relative h-[12.833333cqw] w-full min-[80rem]:h-[calc(133.4667px_+_42.5333*var(--footer-step))]">
        <p className="absolute top-[2.513615cqw] left-[4.985337cqw] text-[14.595727cqw] leading-[6.954336cqw] font-semibold tracking-[-0.437872cqw] whitespace-nowrap">
          HASNAIN ALI
        </p>
      </div>
      <div className="flex w-full flex-col gap-4 min-[80rem]:gap-[calc(16px_+_var(--footer-step))]">
        <div aria-hidden="true" className="h-px w-full bg-rule" />
        <div className="flex w-full flex-col items-start justify-between gap-2 min-[40rem]:w-[calc(100%+8px)] min-[40rem]:flex-row min-[40rem]:flex-wrap min-[40rem]:items-center min-[80rem]:w-[calc(100%_-_12*var(--footer-step))]">
          <p className="text-[13px] leading-5 whitespace-nowrap text-muted min-[80rem]:text-[length:calc(13px_+_7*var(--footer-step))]">
            © {__BUILD_YEAR__} Hasnain Ali.
          </p>
          <nav
            aria-label="Footer navigation"
            className="-ml-2 flex items-center gap-4 self-end min-[40rem]:ml-0"
          >
            <span aria-hidden="true" className="h-11 w-[57px] shrink-0" />
            <a
              href="https://wa.me/923001680938"
              className="flex h-11 w-[71px] items-center rounded-[2px] px-2 text-[15px] leading-6 whitespace-nowrap text-muted transition-colors hover:text-ink hover:underline active:text-action min-[80rem]:w-auto min-[80rem]:text-[length:calc(15px_+_5*var(--footer-step))]"
            >
              Contact
            </a>
            <a
              href="#top"
              className="flex h-11 w-[111px] items-center rounded-[2px] px-2 text-[15px] leading-6 whitespace-nowrap text-muted transition-colors hover:text-ink hover:underline active:text-action min-[80rem]:w-auto min-[80rem]:text-[length:calc(15px_+_5*var(--footer-step))]"
            >
              Back to top ↑
            </a>
          </nav>
        </div>
      </div>
    </div>
  );
}
