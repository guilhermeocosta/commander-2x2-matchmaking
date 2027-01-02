import { Marked } from "marked";

/** The id of a heading, so links like `/regras#como-funciona` work: lowercase, dashes for spaces. */
export function headingId(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s/g, "-");
}

const marked = new Marked({
  renderer: {
    heading({ tokens, depth, text }) {
      return `<h${depth} id="${headingId(text)}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
    },
  },
});

/**
 * Markdown from this repo to HTML, without its frontmatter. HTML in the source is kept as it is,
 * so never pass text written by a visitor.
 */
export function renderMarkdown(source: string): string {
  return marked.parse(source.replace(/^---\n[\s\S]*?\n---\n/, ""), { async: false });
}
