# Third-Party Notices

This repository is FOSS-only. Direct and notable transitive dependencies, their versions, SPDX license identifiers, upstream URLs, and copyright/attribution notices are listed below.

## Website portal (`website/`) — direct dependencies

| Package | Version (range) | License (SPDX) | Upstream | Copyright / attribution |
| --- | --- | --- | --- | --- |
| react | ^19.1.0 | MIT | https://react.dev | © Meta Platforms, Inc. and affiliates |
| react-dom | ^19.1.0 | MIT | https://react.dev | © Meta Platforms, Inc. and affiliates |
| react-router-dom | ^7.6.0 | MIT | https://reactrouter.com | © Shopify, Inc. |
| three | ^0.172.0 | MIT | https://threejs.org | © 2010–2026 three.js authors |
| @react-three/fiber | ^9.1.2 | MIT | https://github.com/pmndrs/react-three-fiber | © The pmnd.rs authors |
| @react-three/drei | ^10.0.6 | MIT | https://github.com/pmndrs/drei | © The pmnd.rs authors |
| @radix-ui/react-dialog | ^1.1.4 | MIT | https://www.radix-ui.com | © WorkOS / Radix UI contributors |
| @radix-ui/react-tabs | ^1.1.2 | MIT | https://www.radix-ui.com | © WorkOS / Radix UI contributors |
| @radix-ui/react-tooltip | ^1.1.6 | MIT | https://www.radix-ui.com | © WorkOS / Radix UI contributors |
| class-variance-authority | ^0.7.1 | Apache-2.0 | https://cva.style | © Joe Bell |
| clsx | ^2.1.1 | MIT | https://github.com/lukeed/clsx | © Luke Edwards |
| tailwind-merge | ^2.6.0 | MIT | https://github.com/dcastil/tailwind-merge | © Dany Castillo |
| lucide-react | ^0.469.0 | ISC | https://lucide.dev | © Lucide contributors |

Website dev dependencies (MIT/Apache-2.0 unless noted): vite (MIT), @vitejs/plugin-react (MIT), typescript (Apache-2.0), tailwindcss (MIT), tailwindcss-animate (MIT), postcss (MIT), autoprefixer (MIT), vitest (MIT), @vitest/coverage-v8 (MIT), jsdom (MIT), @testing-library/react (MIT), @testing-library/user-event (MIT), @testing-library/jest-dom (MIT), fake-indexeddb (MIT), @playwright/test (Apache-2.0), @types/react, @types/react-dom, @types/three, @types/node (MIT).

Fonts are loaded at runtime from Google Fonts and are NOT redistributed here: Archivo (© Omnibus-Type), Inter (© Rasmus Andersson), IBM Plex Mono (© IBM) — all SIL Open Font License 1.1.

## Reference application (`app/`) — dev tooling only, zero runtime dependencies

| Package | Version (range) | License (SPDX) | Upstream |
| --- | --- | --- | --- |
| typescript | ^5.7.2 | Apache-2.0 | https://typescriptlang.org |
| vite | ^6.0.7 | MIT | https://vite.dev |
| vitest | ^3.0.5 | MIT | https://vitest.dev |
| @vitest/coverage-v8 | ^3.0.5 | MIT | https://vitest.dev |
| tsx | ^4.19.2 | MIT | https://github.com/esbuild-kit/tsx |
| @types/node | ^22.10.2 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |

WebCrypto SHA-256 is provided by the platform (browser/Node built-in), not a package. MD5 is an original implementation of RFC 1321 (IETF; RFCs are freely reusable with attribution) shipped for education only.

## Concept attributions (cited in text)

- Cyber Kill Chain: E. M. Hutchins, M. J. Cloppert, R. M. Amin, "Intelligence-Driven Computer Network Defense" (2011).
- OWASP Top 10 category names: OWASP Foundation (CC BY-SA 4.0), https://owasp.org.
- RFC 1321 (MD5): IETF, R. Rivest, 1992.
- MITRE ATT&CK: © The MITRE Corporation, used by reference in text.

## Verification

Run `npm ci && npm run audit:licenses` (see scripts/audit/) or inspect the lockfiles (`app/package-lock.json`, `website/package-lock.json`) for the exact resolved versions. No proprietary or copyleft-incompatible SDKs are used anywhere in this repository.
