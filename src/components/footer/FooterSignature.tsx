export function FooterSignature({ homePath = '' }: { homePath?: '' | '/' }) {
  const links = [
    { label: 'About', href: `${homePath}#about` },
    { label: 'Contact', href: `${homePath}#connect` },
    { label: 'Legal', href: '/legal/' },
    { label: 'WhatsApp', href: 'https://wa.me/923001680938' },
    { label: 'Back to top ↑', href: '#top' },
  ];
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
            className="-ml-2 flex max-w-[calc(100%+8px)] flex-wrap items-center justify-end gap-x-2 self-end min-[40rem]:ml-0"
          >
            {links.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                className="flex h-11 min-w-11 items-center rounded-[2px] px-2 text-[15px] leading-6 whitespace-nowrap text-muted transition-colors hover:text-ink hover:underline active:text-action min-[80rem]:text-[length:calc(15px_+_5*var(--footer-step))]"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
}
