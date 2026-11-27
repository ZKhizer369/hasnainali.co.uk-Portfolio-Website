const footerSocialLinks = [
  { label: 'LinkedIn', icon: '/assets/footer/linkedin.svg', href: 'https://www.linkedin.com/in/hasnain-ali-eng?utm_source=share_via&utm_content=profile&utm_medium=member_android' },
  { label: 'Instagram', icon: '/assets/footer/instagram.svg', href: 'https://www.instagram.com/r0zail?mdxt=MXRhdW1za2JzNmNuNA==' },
  { label: 'Facebook', icon: '/assets/footer/facebook.svg', href: 'https://www.facebook.com/share/1PqGYMrgWA/' },
];

export function FooterSocialLinks() {
  return (
    <nav
      aria-label="Footer social links"
      className="flex min-w-0 flex-col gap-3 min-[80rem]:w-[calc(420px_+_66*var(--footer-step))] min-[80rem]:shrink-0"
    >
      {footerSocialLinks.map(({ label, icon, href }) => (
        <a
          key={label}
          href={href}
          className="group flex h-[72px] w-full items-center justify-between rounded-2xl bg-ink/4 px-6 text-lg leading-7 font-medium text-ink ring-1 ring-rule ring-inset transition-colors hover:bg-ink/8 hover:ring-ink/32 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink min-[80rem]:text-[length:calc(18px_+_8*var(--footer-step))]"
        >
          <span>{label}</span>
          <span className="flex size-6 shrink-0 items-center justify-center transition-transform group-hover:-translate-x-1 motion-reduce:transition-none min-[80rem]:size-[calc(24px_+_7*var(--footer-step))]">
            <img
              src={icon}
              loading="lazy"
              fetchPriority="low"
              alt=""
              width={24}
              height={24}
              className="block max-w-none shrink-0 min-[80rem]:scale-[calc(1_+_0.291666667*var(--footer-step)/1px)]"
            />
          </span>
        </a>
      ))}
    </nav>
  );
}
