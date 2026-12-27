/* License: MIT — Ethical Hacking Academy / SecurityLab Console
 * Storage adapter: detect a usable localStorage and fall back to in-memory state
 * when it is partitioned/blocked (sandboxed iframe on the portal). The UI reads
 * `persistent` ONCE and renders an honest banner when false — see tutorials part-09. */

export interface KVStore {
  get(key: string): string | null;
  set(key: string, value: string): void;
  clear(): void;
  readonly persistent: boolean;
}

export function detectStore(): KVStore {
  try {
    const probe = "__sl_probe__";
    localStorage.setItem(probe, "1");
    localStorage.removeItem(probe);
    return {
      persistent: true,
      get: (k) => localStorage.getItem(k),
      set: (k, v) => localStorage.setItem(k, v),
      clear: () => localStorage.clear(),
    };
  } catch {
    const mem = new Map<string, string>();
    return {
      persistent: false,
      get: (k) => mem.get(k) ?? null,
      set: (k, v) => void mem.set(k, v),
      clear: () => mem.clear(),
    };
  }
}
