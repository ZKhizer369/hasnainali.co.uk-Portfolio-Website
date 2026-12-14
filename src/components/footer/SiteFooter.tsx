import { FooterIntro } from './FooterIntro';
import { FooterSignature } from './FooterSignature';
import { FooterSocialLinks } from './FooterSocialLinks';

export function SiteFooter({ page = 'home' }: { page?: 'home' | 'legal' }) {
  const homePath = page === 'home' ? '' : '/';
  return (
    <footer
      aria-labelledby="footer-heading"
      className="relative isolate bg-canvas px-6 pt-20 pb-10 text-ink [--footer-step:clamp(0px,calc((100vw_-_1280px)/1220),1px)] min-[40rem]:px-10 min-[40rem]:pt-24 min-[80rem]:pt-[120px] min-[80rem]:pr-[calc(120px_-_78*var(--footer-step))] min-[80rem]:pb-[calc(40px_+_47*var(--footer-step))] min-[80rem]:pl-[calc(120px_-_49*var(--footer-step))]"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <img
          src="/assets/footer/mist-left.svg"
          loading="lazy"
          fetchPriority="low"
          alt=""
          width={1500}
          height={1700}
          className="absolute top-[-460px] left-[-760px] block max-w-none min-[80rem]:top-[calc(-460px_+_95*var(--footer-step))] min-[80rem]:left-[calc(-760px_+_586*var(--footer-step))]"
        />
        <img
          src="/assets/footer/mint-right.svg"
          loading="lazy"
          fetchPriority="low"
          alt=""
          width={1500}
          height={1700}
          className="absolute top-[-460px] right-[-760px] block max-w-none min-[80rem]:top-[calc(-460px_+_79*var(--footer-step))] min-[80rem]:right-[calc(-760px_+_446*var(--footer-step))]"
        />
        <div className="absolute inset-0 bg-white/1" />
      </div>
      <div className="relative flex w-full flex-col gap-20 min-[40rem]:gap-24 min-[80rem]:gap-[calc(120px_-_48*var(--footer-step))]">
        <div className="grid grid-cols-1 gap-y-12 min-[40rem]:gap-y-16 min-[80rem]:flex min-[80rem]:items-start min-[80rem]:justify-between min-[80rem]:gap-x-20">
          <FooterIntro connectHref={`${homePath}#connect`} />
          <FooterSocialLinks />
        </div>
        <FooterSignature homePath={homePath} />
      </div>
    </footer>
  );
}
