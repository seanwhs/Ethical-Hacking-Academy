/* License: MIT — Ethical Hacking Academy portal.
 * MdView types + rigor visibility rules (kept separate for unit testing). */
import { parseInline, type Block, type CalloutBlock, type InlineRun } from "./md";
import { rigorVisible, type Rigor } from "./rigor";

export { parseInline };
export type { Block, InlineRun };

export function rigorVisibleBlock(block: Block, rigor: Rigor): boolean {
  if (block.kind !== "callout") return true;
  const c = block as CalloutBlock;
  if (c.callout !== "rigor") return true;
  return rigorVisible(rigor, c.title);
}
