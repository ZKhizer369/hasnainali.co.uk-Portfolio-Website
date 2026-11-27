import { HeroAction } from '../hero/HeroActions';
import { ConnectGridBackground } from './ConnectGridBackground';

export function ConnectSection() {
  return (
    <section
      id="connect"
      aria-labelledby="connect-heading"
      className="relative isolate flex flex-col items-center gap-12 overflow-hidden bg-transparent px-6 pt-20 pb-16 text-ink min-[40rem]:px-10 min-[40rem]:pt-28 min-[40rem]:pb-20 min-[80rem]:gap-16 min-[80rem]:px-[120px] min-[80rem]:pt-40 min-[80rem]:pb-[120px]"
    >
      <ConnectGridBackground />
      <div className="relative flex w-full flex-col items-center gap-10">
        <header className="flex w-full flex-col items-center gap-6 text-center">
          <p className="text-[13px] leading-5 font-medium tracking-[1.04px] text-muted uppercase">
            Let's connect
          </p>
          <h2
            id="connect-heading"
            className="text-[34px] leading-10 font-normal tracking-[-0.68px] min-[80rem]:text-[56px] min-[80rem]:leading-16 min-[80rem]:tracking-[-1.12px]"
          >
            <span className="block">Have something</span>
            <em className="block font-serif text-[30px] tracking-[-0.3px] min-[80rem]:text-[52px] min-[80rem]:tracking-[-0.52px]">
              worth building?
            </em>
          </h2>
          <p className="max-w-[560px] text-base leading-6 text-muted min-[80rem]:text-lg min-[80rem]:leading-7">
            Whether you have a business idea, a collaboration opportunity, or a challenge worth
            solving, let's start a conversation.
          </p>
        </header>
        <div className="w-full min-[40rem]:w-[205px]">
          <HeroAction variant="primary" />
        </div>
      </div>
    </section>
  );
}
