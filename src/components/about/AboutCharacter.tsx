import { ScrollLinkedText } from './ScrollLinkedText';

const socialLinks = [
  { name: 'Instagram', mask: "[mask-image:url('/assets/about-instagram.svg')]", color: 'hover:text-[#C13584] focus-visible:text-[#C13584]', position: 'left-0 top-0.5', href: 'https://www.instagram.com/r0zail?mdxt=MXRhdW1za2JzNmNuNA==' },
  { name: 'LinkedIn', mask: "[mask-image:url('/assets/about-linkedin.svg')]", color: 'hover:text-[#0A66C2] focus-visible:text-[#0A66C2]', position: 'left-[75px] top-0.5', href: 'https://www.linkedin.com/in/hasnain-ali-eng?utm_source=share_via&utm_content=profile&utm_medium=member_android' },
  { name: 'Facebook', mask: "[mask-image:url('/assets/about-facebook.svg')]", color: 'hover:text-[#1877F2] focus-visible:text-[#1877F2]', position: 'left-[153px] top-0', href: 'https://www.facebook.com/share/1PqGYMrgWA/' },
];

export function AboutCharacter({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="relative z-10 flex min-w-0 flex-col gap-8 min-[40rem]:justify-between min-[64rem]:pr-2.5">
      <ScrollLinkedText
        direction="left"
        reducedMotion={reducedMotion}
        className="min-[64rem]:mt-[37px]"
      >
        <p className="text-[40px] leading-[1.2] font-semibold tracking-[-0.02em] text-muted min-[40rem]:text-[32px] min-[64rem]:text-[clamp(26px,calc(3.125vw-5px),40px)] min-[64rem]:whitespace-nowrap">
          <span className="block">Frameworks over</span>
          <span className="block">guesswork.</span>
          <span className="block">Transparency</span>
          <span className="block">over optics.</span>
        </p>
      </ScrollLinkedText>
      <nav
        aria-label="Social profiles"
        className="relative h-[50px] w-[201px] shrink-0 min-[64rem]:-ml-6"
      >
        {socialLinks.map(({ name, mask, color, position, href }) => (
          <a
            key={name}
            href={href}
            aria-label={name}
            className={`absolute block size-12 rounded-sm text-muted transition-colors duration-300 motion-reduce:transition-none ${position} ${color}`}
          >
            <span aria-hidden="true" className={`block size-full bg-current mask-center mask-no-repeat [mask-size:100%_100%] ${mask}`} />
          </a>
        ))}
      </nav>
    </div>
  );
}
