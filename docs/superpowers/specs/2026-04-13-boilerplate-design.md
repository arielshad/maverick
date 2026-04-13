# Boilerplate Design Spec — Clean Architecture TypeScript Monorepo

**Date**: 2026-04-13
**Approach**: Scorched Earth (C) — Fork repo, nuke business code, scaffold example entity
**Target audience**: Personal — future projects by Ariel
**Source repo**: @shepai/cli

---

## Overview

Strip the Shep CLI repo down to a reusable boilerplate that retains all battle-tested infrastructure (CI/CD, TypeSpec, Clean Architecture, Storybook, testing, Claude Code integration, git hooks, security scanning) while removing all Shep-specific business logic. Scaffold a single example entity (`Item`) that demonstrates every architectural layer end-to-end, including a custom AI chat layer built with Vercel AI SDK.

---

## Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Presentation layers | Web only (Next.js) | Lean starting point; CLI/TUI/Electron removed |
| AI infrastructure | Keep agent abstraction + custom chat UI | Agent resolution pattern is reusable; CopilotKit rejected (too coupled) |
| Database | Repository pattern + one example SQLite impl | Pattern is universal; swap persistence per project |
| Chat framework | Custom build with Vercel AI SDK (`ai` package) | 80% of CopilotKit value at 10% weight, no lock-in |
| Package name | `@myapp/*` placeholder | Find-and-replace per project |

---

## Section 1: Keep vs Delete Manifest

### KEEP (Infrastructure)

| Category | Files/Dirs | Notes |
|----------|-----------|-------|
| CI/CD | `.github/workflows/ci.yml`, `pr-check.yml`, `claude.yml` | Remove Electron build jobs |
| Git hooks | `.husky/` (all 3 hooks) | Unchanged |
| Linting | `eslint.config.mjs`, `.prettierrc`, `.prettierignore`, `.editorconfig` | Remove CLI/TUI/Electron overrides |
| Commit lint | `commitlint.config.mjs` | Unchanged |
| Lint-staged | `.lintstagedrc.mjs` | Unchanged |
| Release | `release.config.mjs` | Remove Electron artifacts |
| Testing | `vitest.config.ts`, `playwright.config.ts` | Keep both vitest projects (web + node); node project needed for infrastructure/integration tests. Remove `@cli` alias. |
| Docker | `Dockerfile` | Rewrite for Next.js standalone |
| Storybook | `.storybook/main.ts`, `preview.tsx` | Strip mocks to 1-2 examples |
| TypeSpec | `tsp/`, `tspconfig.yaml` | Gut to one example entity |
| Claude Code | `.claude/rules/`, `.claude/hooks/`, `.claude/skills/` | Keep all rules, adapt CLAUDE.md |
| Package configs | `tsconfig.json`, `tsconfig.build.json`, `pnpm-workspace.yaml` | Drop CLI/Electron workspaces |
| Security | `.gitleaksignore`, Gitleaks + Semgrep CI jobs | Unchanged |
| Issue templates | `.github/ISSUE_TEMPLATE/` | Unchanged |
| Gitignore | `.gitignore`, `.dockerignore` | Unchanged |
| UI primitives | `components/ui/`, `components/providers/`, `components/layouts/` | Genericize layout |
| i18n | `translations/en/` | Strip to example keys, drop other languages |

### DELETE (Business Logic)

| Category | Files/Dirs | Why |
|----------|-----------|-----|
| Specs | `specs/` (all 100+ dirs) | Product-specific |
| CHANGELOG | `CHANGELOG.md` | Start fresh |
| LESSONS | `LESSONS.md` | Project-specific (recreate empty) |
| Domain code | All Shep entities, value objects, factories, errors | Replace with example |
| Use cases | All 15+ use case directories | Replace with example CRUD |
| Infrastructure services | All services (agent executors, PR sync, daemon, etc.) | Replace with example |
| Repositories | All SQLite repos + migrations | Replace with one example |
| CLI/TUI presentation | `src/presentation/cli/`, `src/presentation/tui/` | Not needed |
| Electron | `packages/electron/` | Not needed |
| Business components | `components/features/`, `components/assistant-ui/` | Shep-specific UI |
| App routes | All Next.js routes except skeleton | Shep pages |
| Storybook mocks | 50+ server action mocks | Replace with 1-2 examples |
| E2E tests | All existing Playwright tests | Replace with skeleton |
| Unit/integration tests | All existing tests | Replace with example tests |
| Non-English translations | `translations/{ar,de,es,fr,he,pt,ru,uk}/` | Re-add per project |
| APIs | `apis/` (generated) | Will regenerate from example TypeSpec |
| Scripts | `scripts/spec-*.ts` | Shep-specific spec tooling |
| AGENTS.md | Current content | Rewrite for generic agent pattern |
| README | Current content | Rewrite for boilerplate |
| Docs | `docs/` (all) | Essentials in CLAUDE.md + AGENTS.md |
| example-spec.yaml | Shep spec example | Not needed |
| skills-lock.json | Shep skills lock | Regenerate |
| CONTRIBUTING.md | Shep-specific | Not needed |
| CONTRIBUTING-AGENTS.md | Shep-specific | Not needed |

---

## Section 2: Example Domain — "Item" Entity

A single entity that proves every layer of the architecture works end-to-end.

### TypeSpec Model (`tsp/domain/entities/item.tsp`)

```typespec
model Item {
  id: string;
  title: string;
  description?: string;
  status: ItemStatus;
  createdAt: utcDateTime;
  updatedAt: utcDateTime;
}

enum ItemStatus {
  draft,
  active,
  archived,
}
```

### Clean Architecture Flow

- **Domain** (`packages/core/src/domain/`): Generated types from TypeSpec + `ItemStatus` enum
- **Application ports** (`packages/core/src/application/ports/output/`): `IItemRepository` interface (create, list, getById, update, delete)
- **Application use case** (`packages/core/src/application/use-cases/items/`): `ItemUseCases` class — CRUD operations, injected via DI
- **Infrastructure** (`packages/core/src/infrastructure/`):
  - `repositories/SqliteItemRepository` — implements `IItemRepository`
  - `persistence/sqlite/migrations/001-create-items.ts` — single migration
  - `di/container.ts` — DI registration
- **Web presentation** (`src/presentation/web/`):
  - `app/items/page.tsx` — items list page
  - `app/items/[id]/page.tsx` — item detail page
  - `app/actions/items.ts` — server actions calling use cases
  - `components/items/` — ItemTable, ItemForm, ItemCard components (with `.stories.tsx` each)

---

## Section 3: AI/Chat Component Layer

Custom-built alternative to CopilotKit, using Vercel AI SDK.

### Dependencies

- `ai` — Vercel AI SDK (provider-agnostic streaming, tool calling)
- `@ai-sdk/anthropic` — Anthropic provider
- `@ai-sdk/openai` — OpenAI provider

### Hooks (`src/presentation/web/hooks/ai/`)

| Hook | Purpose | Inspired by |
|------|---------|-------------|
| `useChat` | Thin wrapper on Vercel AI SDK's `useChat`, configured for Next.js route handler | Vercel AI SDK |
| `useAIContext` | Register app state injected into LLM system prompt. Components call `useAIContext("items", items)` | CopilotKit `useCopilotReadable` |
| `useAIAction` | Register frontend tools the LLM can invoke. Components define `useAIAction("createItem", schema, handler)` | CopilotKit `useCopilotAction` |

### Components (`src/presentation/web/components/ai/`)

| Component | Purpose |
|-----------|---------|
| `ChatPanel` | Full-height chat (messages + input), built with shadcn primitives |
| `ChatSidebar` | Slide-out sidebar variant wrapping ChatPanel |
| `ChatMessage` | Single message bubble with markdown + code highlighting |
| `StreamingText` | Animated streaming text display |
| `ToolCallRenderer` | Renders tool call results inline |

### Backend (`src/presentation/web/app/api/chat/route.ts`)

- Next.js route handler using `streamText` from Vercel AI SDK
- Reads registered tools from AI context
- Provider selection via `AI_PROVIDER` env var (anthropic | openai)

### Agent Integration

- `IAgentExecutorProvider` interface kept from current repo
- `ItemAssistantAgent` — example agent that answers questions about items and demonstrates tool calling (create/update items)
- Wired through DI, demonstrates the agent-agnostic pattern

### Storybook

Every AI component gets a `.stories.tsx` with mocked streaming data.

**Estimated total**: ~600-800 lines of custom code across hooks + components.

---

## Section 4: Project Structure

```
/
├── .claude/                        # Rules, hooks, skills (kept as-is)
│   ├── rules/                      # 5 rule files (updated scopes)
│   ├── hooks/                      # TypeSpec formatting hook
│   └── skills/                     # All skills kept
├── .github/
│   ├── workflows/                  # ci.yml, pr-check.yml, claude.yml
│   └── ISSUE_TEMPLATE/             # Bug, feature, docs templates
├── .husky/                         # pre-commit, commit-msg, prepare-commit-msg
├── .storybook/                     # Config + 1-2 example mocks
├── packages/
│   └── core/
│       └── src/
│           ├── domain/
│           │   └── generated/      # TypeSpec output (Item types)
│           ├── application/
│           │   ├── use-cases/
│           │   │   └── items/      # ItemUseCases
│           │   └── ports/
│           │       └── output/     # IItemRepository, IAgentExecutorProvider
│           └── infrastructure/
│               ├── di/             # DI container (tsyringe)
│               ├── repositories/   # SqliteItemRepository
│               ├── persistence/
│               │   └── sqlite/
│               │       └── migrations/  # 001-create-items.ts
│               └── services/
│                   └── agents/     # Example agent executor
├── src/
│   └── presentation/
│       └── web/                    # Next.js app
│           ├── app/
│           │   ├── page.tsx        # Dashboard home
│           │   ├── items/          # Example CRUD page + chat sidebar
│           │   ├── settings/       # Settings shell
│           │   ├── api/
│           │   │   └── chat/       # AI chat route handler
│           │   └── actions/        # Server actions (items)
│           ├── components/
│           │   ├── ui/             # shadcn primitives (kept from current)
│           │   ├── ai/             # ChatPanel, ChatSidebar, ChatMessage, etc.
│           │   ├── items/          # ItemTable, ItemForm, ItemCard
│           │   ├── layouts/        # AppShell, SidebarNav (genericized)
│           │   └── providers/      # ThemeProvider, AIContextProvider
│           ├── hooks/
│           │   └── ai/             # useChat, useAIContext, useAIAction
│           └── lib/                # Utilities
├── tests/
│   ├── unit/
│   │   ├── use-cases/              # ItemUseCases tests
│   │   ├── infrastructure/         # SqliteItemRepository tests
│   │   └── presentation/web/       # Component tests
│   ├── integration/
│   │   └── items/                  # Item flow integration tests
│   └── e2e/
│       └── web/                    # Playwright: homepage, items CRUD, chat
├── tsp/
│   ├── main.tsp                    # Entry point
│   ├── common/                     # Base types
│   └── domain/
│       └── entities/
│           └── item.tsp            # Example entity
├── apis/                           # Generated OpenAPI + JSON Schema
├── translations/
│   └── en/                         # English only
├── CLAUDE.md                       # Adapted for boilerplate
├── AGENTS.md                       # Generic agent pattern docs
├── LESSONS.md                      # Empty structure
├── README.md                       # Boilerplate usage guide
├── Dockerfile                      # Next.js standalone multi-stage
├── package.json
├── pnpm-workspace.yaml             # Root + core + web (no CLI/Electron)
├── tsconfig.json
├── vitest.config.ts                # Web project only
├── playwright.config.ts
├── eslint.config.mjs
├── commitlint.config.mjs
├── release.config.mjs
├── .lintstagedrc.mjs
├── .prettierrc
├── .gitignore
├── .dockerignore
├── .editorconfig
├── .nvmrc
└── tspconfig.yaml
```

---

## Section 5: CI/CD Adaptations

### ci.yml Changes

| Job | Action |
|-----|--------|
| Code Quality (lint, format, typecheck) | Keep as-is |
| Unit Tests (ubuntu + windows) | Keep, update test paths |
| E2E Web | Keep as-is |
| Storybook build | Keep as-is |
| Security (Gitleaks, Semgrep) | Keep as-is |
| Semantic Release | Keep, remove Electron artifact upload |
| Dev Release (PR npm tags) | Keep as-is |
| E2E CLI | **Remove** |
| E2E TUI | **Remove** |
| Electron builds (mac/win/linux) | **Remove** |

### pr-check.yml

Unchanged (commitlint + PR title validation).

### claude.yml

Unchanged (Claude Code on issues/PRs).

### Dockerfile

Rewritten for Next.js standalone:
1. **deps**: pnpm install --prod
2. **builder**: Full install → TypeSpec generate → `next build` (standalone output)
3. **runtime**: Alpine, non-root user, `.next/standalone` + `.next/static` + `public/`
4. Entrypoint: `node server.js`

### release.config.mjs

Remove Electron assets from `@semantic-release/github` plugin. Everything else unchanged.

---

## Section 6: CLAUDE.md & Developer Experience

### CLAUDE.md

- Project description: "Clean Architecture TypeScript monorepo with Next.js, TypeSpec, and AI integration"
- Commands: Remove CLI/TUI/Electron commands
- Architecture: Same 4 layers, note Web-only presentation
- Mandatory rules: 6 kept (TDD, TypeSpec-first, agent resolution, Storybook, own every failure, LESSONS.md). "Spec-driven" rule adapted to be generic (not tied to `/shep-kit` skills)
- Commit scopes: `web, api, domain, agents, tsp, deps, config, dx, release, ci`

### .claude/rules/

All 5 files kept. `commit-conventions.md` updated with trimmed scopes.

### .claude/hooks/

Kept (TypeSpec formatting hook).

### .claude/skills/

All kept — they work generically.

### Fresh Files

- **LESSONS.md**: Empty structure (header + sections, no content)
- **CHANGELOG.md**: Empty (semantic release populates)
- **README.md**: Boilerplate usage guide (clone, rename @myapp, start building)
- **AGENTS.md**: Documents generic `IAgentExecutorProvider` pattern

### Removed Files

- `CONTRIBUTING.md`, `CONTRIBUTING-AGENTS.md`
- All `docs/` subdirectories
- `example-spec.yaml`
- `scripts/`

---

## Dependency Changes

### Add

- `ai` (Vercel AI SDK)
- `@ai-sdk/anthropic`
- `@ai-sdk/openai`

### Remove (CLI/TUI/Electron — no longer needed)

- `commander`, `@inquirer/prompts`, `picocolors`, `cli-table3` (CLI framework)
- `node-pty`, `tree-kill`, `node-notifier`, `which` (terminal/process management)
- `@langchain/core`, `@langchain/langgraph`, `@langchain/langgraph-checkpoint-sqlite` (replaced by Vercel AI SDK)
- `@anthropic-ai/claude-agent-sdk` (replaced by `@ai-sdk/anthropic`)
- `@cubone/react-file-manager` (Shep-specific UI)
- `tabulator-tables` (Shep-specific UI)
- `@assistant-ui/react` (replaced by custom chat layer)

### package.json Cleanup

- Remove `bin` field (no CLI entry point)
- Update `main`/`exports` fields for web-only project
- Remove `electron`, `electron-winstaller`, `node-pty` from `pnpm.onlyBuiltDependencies`
- Remove all CLI/TUI/Electron-related scripts

---

## Implementation Approach

1. Create a new branch from main
2. Delete all business code per the manifest
3. Clean up dependencies (add AI SDK, remove CLI/Electron deps, update package.json fields)
4. Scaffold the example `Item` entity through all layers (TypeSpec → domain → use case → infrastructure → web)
5. Build the AI/chat component layer
6. Adapt all config files (CI, Docker, vitest, CLAUDE.md, etc.)
7. Write example tests (unit, integration, E2E)
8. Write Storybook stories for all kept/new components
9. Verify everything passes: `pnpm validate && pnpm test && pnpm build:storybook`
