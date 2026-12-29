export interface TextSpan {
  text: string;
  style: 'plain' | 'bold' | 'italic' | 'code';
}

export interface TextLine {
  kind: 'paragraph' | 'heading' | 'item';
  /** The bullet or number of an item. */
  marker?: string;
  spans: TextSpan[];
}

const SPANS = /\*\*(.+?)\*\*|__(.+?)__|`([^`]+)`|\*(\S(?:.*?\S)?)\*/g;

function spansOf(text: string): TextSpan[] {
  const spans: TextSpan[] = [];
  let at = 0;
  for (const match of text.matchAll(SPANS)) {
    if (match.index > at) spans.push({ text: text.slice(at, match.index), style: 'plain' });
    const [whole, bold, bold2, code, italic] = match;
    if (code) spans.push({ text: code, style: 'code' });
    else if (italic) spans.push({ text: italic, style: 'italic' });
    else spans.push({ text: bold ?? bold2, style: 'bold' });
    at = match.index + whole.length;
  }
  if (at < text.length) spans.push({ text: text.slice(at), style: 'plain' });
  return spans;
}

/** The little Markdown the assistant writes. Anything else stays as it is, as text. */
export function parseRichText(source: string): TextLine[] {
  return source
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const heading = /^#{1,6}\s+(.*)$/.exec(line);
      if (heading) return { kind: 'heading', spans: spansOf(heading[1]) };
      const item = /^(?:([-*•])|(\d+[.)]))\s+(.*)$/.exec(line);
      if (item) return { kind: 'item', marker: item[2] ?? '•', spans: spansOf(item[3]) };
      return { kind: 'paragraph', spans: spansOf(line) };
    });
}
