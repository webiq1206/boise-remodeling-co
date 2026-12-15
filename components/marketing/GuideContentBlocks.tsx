import type { TocHeading } from '@/lib/content-utils';

/** A second paragraph gives longer answers a visual pause without changing
 * prices, unit labels, qualifiers or the order of the source text. */
export function ReadingCopy({ text }: { text: string }) {
  if (text.length < 260) return <>{text}</>;
  const breaks = Array.from(text.matchAll(/[.!?] (?=[A-Z])/g), m => (m.index ?? 0) + 2);
  const split = breaks.find(offset => offset >= 100 && text.length - offset >= 65);
  if (!split) return <>{text}</>;
  return <>{text.slice(0, split)}<span className="reading-sentence">{text.slice(split)}</span></>;
}

interface GuideContentBlocksProps {
  quickAnswer?: string;
  keyTakeaways?: string[];
  children: React.ReactNode;
}

export function GuideContentBlocks({
  quickAnswer,
  keyTakeaways,
  children,
}: GuideContentBlocksProps) {
  return (
    <div className="space-y-8">
      {quickAnswer && (
        <div
          className="quick-answer rounded-lg border border-accent/20 bg-accent/5 p-5 md:p-6"
          data-speakable="summary"
        >
          <p className="text-xs font-normal uppercase tracking-wider text-accent-legible mb-2">Quick answer</p>
          <p className="text-foreground leading-relaxed"><ReadingCopy text={quickAnswer} /></p>
        </div>
      )}

      {keyTakeaways && keyTakeaways.length > 0 && (
        <details className="key-takeaways reading-points" open={!quickAnswer}>
          <summary>Key takeaways ({keyTakeaways.length})</summary>
          <ul className="space-y-2 text-sm md:text-base text-foreground list-disc pl-5">
            {keyTakeaways.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </details>
      )}

      {children}
    </div>
  );
}

interface GuideJumpChipsProps {
  headings: TocHeading[];
}

/** Phone and tablet contents: one closed row that opens to every section, in place of a wall of chips. */
export function GuideJumpChips({ headings }: GuideJumpChipsProps) {
  const h2s = headings.filter((h) => h.level === 2);
  if (h2s.length < 2) return null;

  return (
    <details className="lx-toc lg:hidden" data-testid="guide-jump-chips">
      <summary>
        <span>On this page</span>
        <span className="lx-toc-count">{h2s.length} sections</span>
      </summary>
      <nav aria-label="Jump to section">
        <ol>
          {h2s.map((h) => (
            <li key={h.id}>
              <a href={`#${h.id}`}>{h.text}</a>
            </li>
          ))}
        </ol>
      </nav>
    </details>
  );
}

export { GuideSidebarToc } from './GuideSidebarToc';
