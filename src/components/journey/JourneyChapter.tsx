import type { JourneyChapter as Chapter } from './chapters';

const entryTypography = 'text-base leading-[1.4] sm:text-[17px] sm:leading-[1.5] lg:text-lg lg:leading-7';

export function JourneyChapter({ chapter }: { chapter: Chapter }) {
  return (
    <article className="journey-chapter relative px-2 py-3 sm:p-5">
      <p className="journey-date m-0 mb-3 text-[clamp(34px,5vw,64px)] leading-[1.08] font-bold tracking-[-0.02em] text-muted sm:mb-4 sm:leading-[1.11]">
        {chapter.date}
      </p>
      <div className="journey-content flex flex-col gap-2.5 sm:gap-3 lg:ml-30">
        {chapter.note && (
          <p className="journey-note m-0 text-[13px] leading-5 font-medium text-muted">
            {chapter.note}
          </p>
        )}
        <h3 className={`m-0 font-medium whitespace-pre-wrap ${entryTypography}`}>{chapter.title}</h3>
        {chapter.fact && <p className={`journey-fact m-0 ${entryTypography}`}>{chapter.fact}</p>}
        {chapter.rows && (
          <dl className="journey-ledger m-0 flex flex-col gap-2">
            {chapter.rows.map(({ year, entry }) => (
              <div
                className="journey-row grid grid-cols-[68px_minmax(0,1fr)] gap-2 sm:grid-cols-[82px_minmax(0,1fr)] sm:gap-3 lg:grid-cols-[96px_minmax(0,1fr)] lg:gap-4"
                key={`${year}-${entry}`}
              >
                <dt className="text-[13px] leading-[1.725] text-muted sm:text-[15px] sm:leading-[1.7] lg:leading-7">
                  {year}
                </dt>
                <dd className={`m-0 ${entryTypography}`}>{entry}</dd>
              </div>
            ))}
          </dl>
        )}
        {chapter.detail && (
          <p className="journey-detail m-0 text-[14px] leading-[1.5] text-muted sm:text-[15px] sm:leading-6">{chapter.detail}</p>
        )}
      </div>
    </article>
  );
}
