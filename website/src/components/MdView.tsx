import { Fragment, useMemo } from "react";
import { parseInline, rigorVisibleBlock, type Block } from "@/lib/mdview-types";
import { cn } from "@/lib/utils";
import { useRigor } from "@/components/RigorContext";

// License: MIT — Ethical Hacking Academy portal.
// Renders parsed Markdown blocks with rigor filtering and highlighted code.

function Inline({ runs }: { runs: ReturnType<typeof parseInline> }) {
  return (
    <>
      {runs.map((r, i) => {
        if (r.t === "bold") return <strong key={i}>{r.v}</strong>;
        if (r.t === "italic") return <em key={i}>{r.v}</em>;
        if (r.t === "code") return <code key={i}>{r.v}</code>;
        return <Fragment key={i}>{r.v}</Fragment>;
      })}
    </>
  );
}

const CALLOUT_STYLES: Record<string, { label: string; bar: string; bg: string; text: string }> = {
  keyconcept: { label: "KEY CONCEPT", bar: "border-l-primary", bg: "bg-[#e8f3f1]", text: "text-primary" },
  pitfall: { label: "PITFALL TRAP", bar: "border-l-accent", bg: "bg-[#fdeee6]", text: "text-accent" },
  rigor: { label: "RIGOR TRACK", bar: "border-l-[#6b9dad]", bg: "bg-[#eef4f8]", text: "text-[#3d6b7d]" },
  misconception: { label: "MISCONCEPTION", bar: "border-l-[#9687a8]", bg: "bg-[#f3eff9]", text: "text-[#5e4f74]" },
};

export function MdView({ blocks }: { blocks: readonly Block[] }) {
  const { rigor } = useRigor();
  const rendered = useMemo(
    () =>
      blocks.map((b, i) => {
        switch (b.kind) {
          case "heading": {
            const Tag = (`h${Math.min(b.level, 4)}`) as "h1" | "h2" | "h3" | "h4";
            return <Tag key={i}>{b.text}</Tag>;
          }
          case "para":
            return (
              <p key={i}>
                <Inline runs={b.runs} />
              </p>
            );
          case "list":
            return b.ordered ? (
              <ol key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>
                    <Inline runs={it} />
                  </li>
                ))}
              </ol>
            ) : (
              <ul key={i}>
                {b.items.map((it, j) => (
                  <li key={j}>
                    <Inline runs={it} />
                  </li>
                ))}
              </ul>
            );
          case "table":
            return (
              <div key={i} className="overflow-x-auto">
                <table>
                  <thead>
                    <tr>
                      {b.header.map((h, j) => (
                        <th key={j}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((row, j) => (
                      <tr key={j}>
                        {row.map((c, k) => (
                          <td key={k}>{c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          case "code":
            return (
              <pre key={i}>
                <code dangerouslySetInnerHTML={{ __html: b.html }} />
              </pre>
            );
          case "image":
            return (
              <figure key={i}>
                <img src={b.src} alt={b.alt} loading="lazy" />
                <figcaption>{b.alt}</figcaption>
              </figure>
            );
          case "callout": {
            if (!rigorVisibleBlock(b, rigor)) return null;
            const style = CALLOUT_STYLES[b.callout] ?? CALLOUT_STYLES.keyconcept!;
            const label = b.callout === "rigor" && b.title ? `RIGOR TRACK — ${b.title}` : style.label + (b.title && b.callout !== "rigor" ? ` — ${b.title}` : "");
            return (
              <aside key={i} className={cn("callout", style.bar, style.bg)} data-callout={b.callout}>
                <div className={cn("callout-label", style.text)}>{label}</div>
                <p>
                  <Inline runs={b.runs} />
                </p>
              </aside>
            );
          }
        }
      }),
    [blocks, rigor]
  );
  return <div className="md-body">{rendered}</div>;
}
