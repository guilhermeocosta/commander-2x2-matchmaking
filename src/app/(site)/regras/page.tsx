import { readFileSync } from "node:fs";
import { join } from "node:path";

import { PageShell } from "@/components/site/page-shell";
import { renderMarkdown } from "@/lib/markdown";
import { pageMetadata, type PageInfo } from "@/lib/site";

const info: PageInfo = {
  path: "/regras",
  title: "Regras do Commander 2x2",
  description: "Regras completas do formato Commander 2x2",
};

export const metadata = pageMetadata(info);

// The page is prerendered, so the file is only read while building.
const html = renderMarkdown(
  readFileSync(join(process.cwd(), "src/content/regras/index.md"), "utf8")
);

export default function RulesPage() {
  return (
    <PageShell info={info} className="container mx-auto px-4 py-16">
      <div
        className="prose prose-base lg:prose-lg mx-auto"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </PageShell>
  );
}
