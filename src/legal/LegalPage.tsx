import { SiteFooter } from '../components/footer/SiteFooter';
import { legalSections } from './content';

export function LegalPage() {
  return (
    <>
      <header id="top" className="border-b border-rule px-6 py-6 min-[40rem]:px-10 min-[80rem]:px-[120px]">
        <a
          href="/"
          className="inline-flex min-h-11 items-center rounded-[2px] text-[15px] leading-6 text-muted transition-colors hover:text-ink hover:underline active:text-action"
        >
          ← Back to portfolio
        </a>
      </header>
      <main className="px-6 py-16 min-[40rem]:px-10 min-[40rem]:py-24">
        <article aria-labelledby="legal-heading" className="mx-auto w-full max-w-[760px]">
          <h1
            id="legal-heading"
            className="mb-12 text-[40px] leading-tight font-normal tracking-[-0.8px] min-[40rem]:mb-16 min-[40rem]:text-[56px] min-[40rem]:tracking-[-1.12px]"
          >
            Legal <em className="font-serif">&amp; Privacy</em>
          </h1>
          <div className="flex flex-col gap-10 min-[40rem]:gap-12">
            {legalSections.map(({ id, heading, paragraphs }) => (
              <section key={id} aria-labelledby={id}>
                <h2 id={id} className="mb-4 text-2xl leading-8 font-medium tracking-[-0.48px]">
                  {heading}
                </h2>
                <div className="flex flex-col gap-4 text-base leading-7 text-muted min-[40rem]:text-lg min-[40rem]:leading-8">
                  {paragraphs.map((paragraph, index) => (
                    <p key={index}>
                      {paragraph.map((part, partIndex) => typeof part === 'string' ? part : (
                        <a
                          key={partIndex}
                          href={part.href}
                          className="rounded-[2px] break-words text-ink underline decoration-rule underline-offset-4 transition-colors hover:decoration-ink active:text-action"
                        >
                          {part.label}
                        </a>
                      ))}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>
      </main>
      <SiteFooter page="legal" />
    </>
  );
}
