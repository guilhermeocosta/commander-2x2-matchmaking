import { structuredData, type PageInfo } from "@/lib/site";

/** The `<main>` of a public page, with its structured data. */
export function PageShell({
  info,
  className,
  children,
}: {
  info: PageInfo;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredData(info) }}
      />
      <main className={className}>{children}</main>
    </>
  );
}
