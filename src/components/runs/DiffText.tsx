import type { HighlightRange } from "@/lib/domain";

const ACCESSIBLE_LABEL: Record<HighlightRange["kind"], string> = {
  removed: "removed",
  added: "added",
  matched: "matched",
};

export function DiffText({ text, ranges }: { text: string; ranges: HighlightRange[] }) {
  const validRanges = ranges
    .filter((range) => range.start >= 0 && range.start < range.end && range.end <= text.length)
    .sort((left, right) => left.start - right.start)
    .reduce<HighlightRange[]>((result, range) => {
      const previous = result.at(-1);
      if (previous && range.start < previous.end) return result;
      return [...result, range];
    }, []);

  const segments: Array<{ text: string; range?: HighlightRange }> = [];
  let cursor = 0;
  for (const range of validRanges) {
    if (range.start > cursor) segments.push({ text: text.slice(cursor, range.start) });
    segments.push({ text: text.slice(range.start, range.end), range });
    cursor = range.end;
  }
  if (cursor < text.length || segments.length === 0) segments.push({ text: text.slice(cursor) });

  return (
    <span className="diff-text">
      {segments.map((segment, index) => {
        if (!segment.range) return <span key={`${segment.text}-${index}`}>{segment.text}</span>;
        const label = ACCESSIBLE_LABEL[segment.range.kind];
        return <mark className={`diff-mark diff-mark-${segment.range.kind}`} key={`${segment.text}-${index}`}><span className="sr-only">[{label}: </span>{segment.text}<span className="sr-only">]</span></mark>;
      })}
    </span>
  );
}

