import { describe, expect, it } from "vitest";

import { headingId, renderMarkdown } from "./markdown";

describe("headingId", () => {
  it("keeps accents and drops punctuation", () => {
    expect(headingId("Como funciona?")).toBe("como-funciona");
    expect(headingId("Recursos e comunicação")).toBe("recursos-e-comunicação");
  });
});

describe("renderMarkdown", () => {
  it("drops the frontmatter and gives headings an id", () => {
    expect(renderMarkdown('---\ntitle: "X"\n---\n\n## Vitória e derrota\n')).toBe(
      '<h2 id="vitória-e-derrota">Vitória e derrota</h2>\n'
    );
  });

  it("keeps the <aside> blocks of the rules", () => {
    expect(renderMarkdown("<aside>\n⚠️ Aviso\n</aside>\n")).toContain(
      "<aside>\n⚠️ Aviso\n</aside>"
    );
  });
});
