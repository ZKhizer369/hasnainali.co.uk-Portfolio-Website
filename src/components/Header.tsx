import { useEffect, useRef, useState } from 'react';

const navigation = [
  { label: 'Who I am', href: '#about' },
  { label: 'Ventures', href: '#ventures' },
  { label: 'Journey', href: '#journey' },
  { label: 'Writing', href: '#perspective' },
  { label: 'Work with me', href: '#connect' },
];

export function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    drawer.current?.querySelector<HTMLAnchorElement>('a')?.focus();

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
        menuButton.current?.focus();
      }
    }

    function onResize() {
      if (window.matchMedia('(min-width: 75rem)').matches) setIsOpen(false);
    }

    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [isOpen]);

  function closeMenu() {
    setIsOpen(false);
    menuButton.current?.focus();
  }

  return (
    <header className="hero-header relative z-50 mx-6 pt-6 min-[40rem]:mx-10">
      <nav aria-label="Main navigation" className="relative flex h-14 items-center justify-between min-[75rem]:overflow-clip">
        <a href="#top" className="shrink-0 text-[27px] leading-7 font-semibold tracking-[-0.5px] min-[40rem]:text-[32px] min-[40rem]:tracking-normal">
          Hasnain Ali
        </a>

        <div className="hidden h-[58px] w-[558px] translate-x-[3px] items-center gap-[13px] rounded-full border border-sage bg-mist/18 px-[14px] py-[7px] min-[75rem]:flex">
          {navigation.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              className="flex h-11 shrink-0 items-center rounded-xs px-2 text-lg leading-6 text-muted transition-colors duration-300 ease-fluid hover:text-ink hover:underline hover:underline-offset-4 active:text-ink"
            >
              {label}
            </a>
          ))}
        </div>

        <button
          ref={menuButton}
          type="button"
          aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isOpen}
          aria-controls="navigation-drawer"
          onClick={() => setIsOpen((open) => !open)}
          className="relative flex size-12 items-center justify-center rounded-full border border-sage bg-mist/30 transition-colors duration-300 ease-fluid hover:bg-sage/40 min-[75rem]:hidden"
        >
          <span className={`absolute h-px w-5 bg-ink transition-transform duration-500 ease-fluid motion-reduce:transition-none ${isOpen ? 'rotate-45' : '-translate-y-[3px]'}`} />
          <span className={`absolute h-px w-5 bg-ink transition-transform duration-500 ease-fluid motion-reduce:transition-none ${isOpen ? '-rotate-45' : 'translate-y-[3px]'}`} />
        </button>
      </nav>

      <div
        ref={drawer}
        id="navigation-drawer"
        inert={!isOpen}
        className={`absolute inset-x-0 top-[92px] grid overflow-hidden rounded-3xl border border-sage bg-canvas/95 shadow-[0_16px_40px_-24px_rgba(20,33,61,0.28)] backdrop-blur-xl transition-[grid-template-rows,opacity,visibility,transform] duration-500 ease-fluid motion-reduce:transition-none min-[75rem]:hidden ${isOpen ? 'visible translate-y-0 grid-rows-[1fr] opacity-100' : 'invisible -translate-y-2 grid-rows-[0fr] opacity-0'}`}
      >
        <div className="min-h-0 overflow-hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col p-3">
            {navigation.map(({ label, href }) => (
              <a
                key={label}
                href={href}
                onClick={closeMenu}
                className="flex min-h-12 items-center rounded-xl px-4 text-lg text-muted transition-colors duration-300 ease-fluid hover:bg-sage/25 hover:text-ink focus-visible:-outline-offset-2"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </div>
    </header>
  );
}
