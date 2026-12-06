<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# One Zero Three — Project Instructions

## Default coding approach

- For coding, review, and design tasks in this project, follow `.agents/skills/ponytail/SKILL.md` at its `full` level by default. Read it before making a change and prefer the smallest complete solution that fits the existing project patterns.
- Keep all project-specific requirements in this file, especially the Next.js, security, localization, and backend handoff rules. They remain in force alongside the skill.

## Project and stack

- This is the One Zero Three Egyptian mobile-accessories storefront. Arabic is the default locale and uses RTL; English is served under `/en` and uses LTR.
- The installed project uses Next.js 16.4.6 App Router, React 19.3.0, TypeScript 5.9.3, next-intl 4.16.2, and Tailwind CSS 4.3.3.
- npm is the repository package manager: `package-lock.json` (lockfile v3) is the only lockfile. `package.json` does not pin a `packageManager` or Node version. Next.js 16.4.6 requires Node.js >=20.9.0. Do not change Node or dependency versions without an explicit need and approval.
- Run commands from the repository root (the directory containing this file and `package.json`). No VS Code extension is required to run the project; the npm scripts invoke the local tools.

## Project map

- `src/app/[locale]/`: localized App Router pages and route layouts.
- `src/features/`: feature UI and behavior for home, catalog, cart, checkout, orders, accounts, and offers.
- `src/shared/`: reusable design-system UI.
- `src/store/cart.tsx`: cart context and browser persistence.
- `src/lib/commerce/`: local catalog, order-request helpers, configuration, formatting.
- `src/lib/i18n/` and `src/messages/{ar,en}.json`: locale routing, request configuration, navigation and messages.
- `src/styles/tokens.css`: shared visual tokens.
- `design-preview/backend-planning/`: architecture, infrastructure, owner decisions, and implementation handoff documents.

## Local commands

- `npm ci`: reproduce the dependency tree from `package-lock.json` on a clean machine; this is a setup step, not an automatic action during code review.
- `npm run dev`: start Next.js locally at `http://localhost:3000`.
- `npm run dev:lan`: expose the development server on `0.0.0.0`; only use when LAN access is intended.
- `npm run lint`: ESLint.
- `npm run typecheck`: TypeScript (`tsc --noEmit`).
- `npm run test`: Vitest unit/component tests.
- `npm run test:e2e`: Playwright tests; this also requires the matching Playwright browser binaries.
- `npm run build` / `npm run start`: production build and local serving. `next build` writes to `.next`; do not run it while a development server is using that directory unless the operator has agreed to stop that server or use an isolated output.

## UI, localization, and accessibility

- Follow the existing design tokens and neighboring components. Do not introduce a new visual system, dependencies, or broad redesign for a scoped feature task.
- Preserve both locales. Use next-intl routing helpers (`Link`, `useRouter`, `localeHref`) for navigation; use the existing locale message files or the established localized component pattern. Do not hard-code locale prefixes in internal links.
- Keep RTL/LTR direction, readable Arabic typography, responsive layouts, keyboard focus, semantic controls, and reduced-motion behavior.
- Keep UI components separate from catalog/service internals. Prefer typed feature contracts and adapters. Do not create fake API routes or claim Demo data is production data.
- Preserve current catalog, cart, checkout, order and WhatsApp behavior unless the task explicitly asks for a change. Reuse current shipping, price and validation rules; do not invent commercial policies.

## TypeScript and Next.js

- TypeScript strict mode is enabled. Keep types explicit; do not add `any`, suppressions, or ignore-build flags to hide errors.
- Respect Server/Client Component boundaries. Keep secrets and server-only modules out of client imports. Authenticate and authorize each real mutation on the server.
- Before changing Next.js APIs, read the relevant installed guide in `node_modules/next/dist/docs/` as required by the generated block above.
- Do not trust browser prices, balances, coupon quotes, inventory, or order totals for production decisions.

## Environment and security

- `.env.local` is ignored by Git. Never print, commit, copy to a client component, or include real values from environment files in logs, documentation, tests, screenshots, or bundles.
- Current template variables are `NEXT_PUBLIC_WHATSAPP_NUMBER` and `NEXT_PUBLIC_SITE_URL` (both optional for local browsing). Local Demo auth can also read `DEMO_ACCOUNT_ENABLED`, `DEMO_ACCOUNT_PHONE`, `DEMO_ACCOUNT_PASSWORD_HASH`, and `DEMO_SESSION_SECRET`; Demo sign-in is explicitly development-only. Do not enable those Demo values in production.
- Do not place credentials or personal contact data in JSX, client code, or public environment variables. Use synthetic data in tests.

## Backend handoff gate

- Before any backend/database/auth/infrastructure implementation, read `design-preview/backend-planning/VS-CODE-HANDOFF.md`, all relevant files under `design-preview/backend-planning/final-approval/`, and the current `implementation-ready/` handoff docs.
- The final architecture and owner-decision register are recommendations awaiting explicit owner approval. Do not infer approval from a document title or create APIs, schema, services, credentials, packages, deployments, or external integrations without a task authorizing that implementation.
- Preserve the existing worktree. Never reset, clean, delete, or overwrite unrelated modified/untracked files, and never create commits unless asked.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

When the user types `/graphify`, use the installed graphify skill or instructions before doing anything else.

Rules:
- When graphify-out/graph.json exists, use the graph before your first grep, search or source-file read for a codebase question, and put this rule in every subagent prompt that explores code. For a precise structural lookup, run a terse `file:line` command — `graphify def NAME`, `graphify callers NAME` / `graphify callees NAME` (add `--depth 3` for callers of callers), `graphify chain FROM TO`, `graphify importers FILE`, `graphify tests NAME`, or `graphify outline FILE`; `callers` already cross-checks with rg, so do not grep again to confirm. Use `graphify query "<question>"` for a broad question about how a feature spans files. Read raw files only for the lines these commands point to. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. When the answer is under a Markdown heading, `graphify section "<heading>"` prints that section's text, so the .md need not be opened. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- Dirty graphify-out/ files are expected after hooks or incremental updates; dirty graph files are not a reason to skip graphify. Only skip graphify if the task is about stale or incorrect graph output, or the user explicitly says not to use it.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
- A committed graphify-out/graph.json is rewritten whole on every build, so a large diff to it in a pull request is expected. Do not flag it as churn or suggest skipping the graph rebuild or its hooks.

## Caveman Compression

- Use `.agents/skills/caveman-compression/SKILL.md` for compact internal project maps and technical summaries. Its project-local NLP tool is offline and English-only; preserve exact routes, file paths, identifiers, and constraints, then check the compressed facts.
- Do not use Caveman compression for user-facing Arabic, legal terms, or security-critical instructions.
