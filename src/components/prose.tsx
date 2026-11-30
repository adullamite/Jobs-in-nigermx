import type { ReactNode } from "react";

/** Renders simple article text: blank lines split paragraphs, "## " starts a heading, "- " a bullet. */
export function Prose({ text }: { text: string }) {
  const blocks = text.replace(/\r\n/g, "\n").split(/\n{2,}/);
  return (
    <div className="space-y-4 leading-relaxed">
      {blocks.map((block, i) => {
        const lines = block.split("\n").filter(Boolean);
        if (lines.length && lines.every((l) => /^[-*] /.test(l))) {
          return (
            <ul key={i} className="list-disc space-y-1 pl-6">
              {lines.map((l, j) => <li key={j}>{l.slice(2)}</li>)}
            </ul>
          );
        }
        if (block.startsWith("## ")) return <h2 key={i} className="pt-2 text-xl font-bold">{block.slice(3)}</h2>;
        return <p key={i} className="whitespace-pre-line">{block}</p>;
      })}
    </div>
  );
}

export function PageShell({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <div className="container-page max-w-3xl py-8 sm:py-12">
      <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
      {intro && <p className="mt-3 text-lg text-muted">{intro}</p>}
      <div className="mt-8 space-y-6 leading-relaxed [&_h2]:pt-2 [&_h2]:text-xl [&_h2]:font-bold [&_li]:ml-5 [&_li]:list-disc [&_a]:text-blue [&_a]:underline">
        {children}
      </div>
    </div>
  );
}
