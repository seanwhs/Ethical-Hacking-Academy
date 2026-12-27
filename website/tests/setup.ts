// License: MIT — Ethical Hacking Academy portal test setup.
import "@testing-library/jest-dom/vitest";
import "fake-indexeddb/auto";

// jsdom lacks IndexedDB in some paths; fake-indexeddb/auto wires it globally.
// matchMedia shim for components using media queries
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }),
});
