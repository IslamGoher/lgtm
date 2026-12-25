// Find links in entry text: markdown links `[text](https://...)` and bare URLs `https://...`.

export type TextPart = { text: string; url: string | null };

const linkPattern = /\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/\S+)/g;

/** Split text into plain parts and link parts, in order. */
export function parseLinks(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;

  for (const match of text.matchAll(linkPattern)) {
    const [whole, label, markdownUrl] = match;
    let end = match.index + whole.length;
    let link: TextPart;

    if (markdownUrl) {
      link = { text: label, url: markdownUrl };
    } else {
      // A bare URL at the end of a sentence: "see https://x.com." → the "." is not part of the URL.
      const url = match[3].replace(/[.,;:!?)]+$/, "");
      end -= match[3].length - url.length;
      link = { text: url, url };
    }

    if (match.index > last) parts.push({ text: text.slice(last, match.index), url: null });
    parts.push(link);
    last = end;
  }

  if (last < text.length) parts.push({ text: text.slice(last), url: null });
  return parts;
}
