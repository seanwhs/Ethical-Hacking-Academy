// License: MIT — Ethical Hacking Academy portal tests.
import { describe, expect, it, beforeEach, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter as Router } from "react-router-dom";
import { RigorProvider, RigorToggle } from "@/components/RigorContext";
import { MdView } from "@/components/MdView";
import { parseMarkdown } from "@/lib/md";
import NotFound from "@/pages/NotFound";

// NOTE on React 19 + act(): this suite uses the RTL auto-act environment.

const sampleMd = [
  "## Rigor Tracks",
  "",
  ":::rigor Applied (Simulation)",
  "Hands-on steps for the lab pair.",
  ":::",
  "",
  ":::rigor Analytical (Standard)",
  "Analyze ten incidents and classify them.",
  ":::",
  "",
  ":::rigor Deep-Dive (Formal)",
  "Write a 900-word note on forward secrecy.",
  ":::",
].join("\n");

function MdHarness() {
  return (
    <RigorProvider>
      <RigorToggle />
      <MdView blocks={parseMarkdown(sampleMd)} />
    </RigorProvider>
  );
}

describe("MdView rigor filtering", () => {
  beforeEach(() => localStorage.clear());

  it("applied mode shows only the Applied track", async () => {
    render(<Router><MdHarness /></Router>);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Applied" }));
    expect(document.body.textContent).toContain("Hands-on steps");
    expect(document.body.textContent).not.toContain("forward secrecy");
  });

  it("analytical mode hides deep-dive, keeps applied and analytical", async () => {
    render(<Router><MdHarness /></Router>);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Analytical" }));
    expect(document.body.textContent).toContain("Hands-on steps");
    expect(document.body.textContent).toContain("Analyze ten incidents");
    expect(document.body.textContent).not.toContain("forward secrecy");
  });

  it("deep-dive mode shows everything and persists the choice", async () => {
    render(<Router><MdHarness /></Router>);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Deep-Dive" }));
    expect(document.body.textContent).toContain("forward secrecy");
    expect(localStorage.getItem("eha.rigor")).toBe("deep");
  });
});

describe("RigorToggle", () => {
  it("has accessible pressed state", async () => {
    localStorage.clear();
    render(<Router><RigorProvider><RigorToggle /></RigorProvider></Router>);
    const analytical = screen.getByRole("button", { name: "Analytical" });
    expect(analytical).toHaveAttribute("aria-pressed", "true");
    await userEvent.setup().click(screen.getByRole("button", { name: "Applied" }));
    expect(screen.getByRole("button", { name: "Applied" })).toHaveAttribute("aria-pressed", "true");
    expect(analytical).toHaveAttribute("aria-pressed", "false");
  });
});

describe("NotFound (404 fallback page)", () => {
  it("renders a 404 message and a library link", () => {
    render(<Router><NotFound /></Router>);
    expect(screen.getByTestId("not-found")).toBeInTheDocument();
    expect(screen.getByText(/404/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open the Library" })).toHaveAttribute("href", "/library");
  });
});

// Reader integration: fetch is mocked to serve manifest + a sample doc.
describe("content loader (integration, mocked fetch)", () => {
  const manifest = {
    version: 1,
    collections: [
      {
        id: "main-book",
        title: "Main Book",
        docs: [{ id: "main-book/ch-01", path: "main-book/ch-01.md", title: "Chapter 1: The Ethical Hacking Mindset", kind: "book", order: 0 }],
      },
    ],
    downloads: [],
  };
  const doc = "# Chapter 1: The Ethical Hacking Mindset\n\nBody text with **bold**.";

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      if (String(url).endsWith("manifest.json")) return new Response(JSON.stringify(manifest), { status: 200 });
      if (String(url).endsWith("main-book/ch-01.md")) return new Response(doc, { status: 200 });
      return new Response("not found", { status: 404 });
    }));
  });

  it("loadDoc fetches, parses, and exposes plain text; unknown docs throw", async () => {
    const { loadDoc } = await import("@/lib/content");
    const loaded = await loadDoc("main-book/ch-01");
    expect(loaded.doc.title).toContain("Chapter 1");
    expect(loaded.blocks.some((b) => b.kind === "heading")).toBe(true);
    expect(loaded.text).toContain("Body text with bold");
    await expect(loadDoc("nope/nope")).rejects.toThrow(RangeError);
  });
});
