
/**
 * Reusable LTR-isolated indexed character strip for string structures (Suffix Trie,
 * Suffix Tree, Suffix Array). Highlights an active suffix range, a current cursor,
 * and zero or more matched spans.
 */
const CELL_CLASS = [
  'flex min-w-8 flex-col items-center rounded-[8px] border border-border',
  'bg-surface-2 px-1.5 pt-1 pb-1.5 font-mono',
].join(' ');

const CHAR_CLASS = 'mt-0.5 text-sm leading-[1.2] font-bold text-foreground';

export interface IndexedTextStripProps {
  text?: string;
  activeStart?: number;
  activeEnd?: number;
  cursorIndex?: number;
  matchRanges?: Array<[number, number]>;
  ariaLabel?: string;
}

export default function IndexedTextStrip({
  text = '',
  activeStart = -1,
  activeEnd = -1,
  cursorIndex = -1,
  matchRanges = [],
  ariaLabel = 'Indexed input string',
}: IndexedTextStripProps) {
  const chars = Array.from(text);

  const isInMatch = (idx: number) => matchRanges.some(([start, end]) => idx >= start && idx < end);

  return (
    <div
      className="ltr-keep w-full overflow-x-auto rounded-[12px] border border-border bg-surface px-2.5 py-2"
      role="region"
      aria-label={ariaLabel}
    >
      <div className="inline-flex min-w-max gap-[5px]" role="list">
        {chars.map((ch, idx) => {
          const isSentinel = ch === '$' && idx === chars.length - 1;
          const isCursor = idx === cursorIndex;
          const isActive = activeStart >= 0 && idx >= activeStart && (activeEnd < 0 || idx <= activeEnd);
          const isMatch = isInMatch(idx);

          const cellClasses = [CELL_CLASS];
          const charClasses = [CHAR_CLASS];
          if (isSentinel) {
            cellClasses.push('border-dashed');
            charClasses.push('text-accent-4');
          }
          if (isActive) {
            cellClasses.push(
              'border-[color-mix(in_srgb,var(--accent)_55%,var(--border))] bg-[color-mix(in_srgb,var(--accent)_12%,var(--surface))]',
            );
          }
          if (isMatch) {
            cellClasses.push('border-accent-3 bg-[color-mix(in_srgb,var(--accent3)_16%,var(--surface))]');
            charClasses.push('text-accent-3');
          }
          if (isCursor) {
            cellClasses.push('border-accent shadow-[0_0_0_2px_color-mix(in_srgb,var(--accent)_28%,transparent)]');
            charClasses.push('text-accent');
          }

          return (
            <div className={cellClasses.join(' ')} key={`${idx}-${ch}`} role="listitem">
              <span className="text-[10px] leading-[1.2] text-text-muted">{idx}</span>
              <span className={charClasses.join(' ')}>{ch}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
