# CLAUDE.md

Guidance for Claude Code working in this repository.

## Project

`@myapp/app` — Clean Architecture TypeScript monorepo with Next.js, TypeSpec, and AI integration. Provides a production-ready foundation for building web applications with clean separation of concerns, AI agent integration, and strong type safety.

## Spec Workflow

**All feature work MUST begin with `/shep-kit:new-feature`.** This invokes the skills system to guide spec creation before implementation begins.

`/shep-kit:new-feature → /shep-kit:research → /shep-kit:plan → /shep-kit:implement → /shep-kit:commit-pr`

Specs live in `specs/NNN-feature-name/`. **Edit YAML only — Markdown is auto-generated.**

## Commands

| Command               | Purpose                              |
| --------------------- | ------------------------------------ |
| `pnpm build`          | Build for production (fast, for dev) |
| `pnpm build:release`  | Full production build (CI/packaging) |
| `pnpm test`           | Run all tests                        |
| `pnpm test:unit`      | Unit tests only                      |
| `pnpm test:int`       | Integration tests only               |
| `pnpm test:e2e`       | Playwright e2e tests                 |
| `pnpm lint:fix`       | Fix lint issues                      |
| `pnpm validate`       | Lint + format + typecheck + tsp      |
| `pnpm dev:web`        | Start Next.js dev server             |
| `pnpm dev:storybook`  | Start Storybook                      |

## Architecture

Clean Architecture — four layers in `packages/core/src/` (dependencies point inward):

- `domain/` — TypeSpec-generated types, no external deps
- `application/` — Use cases, output port interfaces
- `infrastructure/` — External concerns: DB (SQLite), agents, services, DI container
- `presentation/` — Web UI only (`src/presentation/web/` — Next.js)

## Mandatory Rules

- **MANDATORY — TDD**: Write failing tests FIRST (RED → GREEN → REFACTOR). Every plan phase must define explicit TDD cycles. See [tdd-guide](./docs/development/tdd-guide.md).
- **MANDATORY — TypeSpec-first**: Domain models defined in `tsp/`. Run `pnpm tsp:compile` to generate `packages/core/src/domain/generated/output.ts`. Never edit generated files. See [typespec-guide](./docs/development/typespec-guide.md).
- **MANDATORY — Agent resolution**: No component may hardcode an agent type. All resolution flows through `IAgentExecutorProvider`. See [AGENTS.md](./AGENTS.md).
- **MANDATORY — Storybook stories**: Every web UI component MUST have a colocated `.stories.tsx` file. Commits without stories will be rejected.
- **MANDATORY — Spec-driven**: All features start with `/shep-kit:new-feature`. No implementation without a spec.
- **MANDATORY — Own every failure**: You are the ONLY developer. Every test failure, CI failure, and security scan failure is YOUR responsibility. NEVER use the words "unrelated", "pre-existing", or "not our changes". See [integrity rules](./.claude/rules/integrity.md).
- **MANDATORY — Read LESSONS.md**: You MUST read `LESSONS.md` at the start of every session before writing any code. It contains hard-won lessons from past mistakes. Ignoring it means repeating failures that have already been solved.

## Commit Format

[Conventional Commits](https://www.conventionalcommits.org/): `<type>(<scope>): <subject>`

| Types  | feat, fix, docs, style, refactor, perf, test, build, ci, chore, revert   |
| Scopes | shep-kit, web, api, domain, agents, tsp, deps, config, dx, release, ci   |

## Key Docs

| Topic                   | Doc                                                                         |
| ----------------------- | --------------------------------------------------------------------------- |
| Architecture overview   | [docs/architecture/overview.md](./docs/architecture/overview.md)            |
| Repository pattern + DI | [docs/architecture/repository-pattern.md](./docs/architecture/repository-pattern.md) |
| Agent system            | [AGENTS.md](./AGENTS.md)                                                    |
| TypeSpec guide          | [docs/development/typespec-guide.md](./docs/development/typespec-guide.md)  |
| Testing guide           | [docs/development/tdd-guide.md](./docs/development/tdd-guide.md)            |
| Implementation patterns | [docs/development/implementation-guide.md](./docs/development/implementation-guide.md) |
| CI/CD + Docker          | [docs/development/cicd.md](./docs/development/cicd.md)                      |
| Web UI architecture     | [docs/ui/architecture.md](./docs/ui/architecture.md)                        |
| pnpm workspaces + setup | [docs/development/setup.md](./docs/development/setup.md)                    |

## General

### 1. Self-Improvement Loop

- After ANY correction from the user — including bug reports, unexpected behavior reports, and "why didn't X work?" questions — **immediately** update `LESSONS.md` (project root) with the pattern. Do NOT wait to be asked.
- This includes: bugs you fix, missing wiring you add, patterns you got wrong, anything the user had to tell you that you should have caught yourself.
- Write rules for yourself that prevent the same mistake
- Ruthlessly iterate on these lessons until mistake rate drops
- Review lessons at session start for relevant project
- Keep lessons short and concise

### 2. Demand Elegance (Balanced)

- For non-trivial changes: pause and ask "is there a more elegant way?"
- If a fix feels hacky: "Knowing everything I know now, implement the elegant solution"
- Skip this for simple, obvious fixes — don't over-engineer
- Challenge your own work before presenting it
