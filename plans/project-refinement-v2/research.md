## Document ID: RES-001
**Created**: 2026-03-27
**Feature**: project-refinement-v2
**Last Updated**: 2026-03-27

### Related Documents
- **Product Requirements**: PRD-001 (See [Business Value](#business-value), [Risks](#risks))
- **Technical Design**: TEC-001 (See [Technology Stack](#technology-stack), [Design Patterns](#design-patterns))
- **Implementation Progress**: PRG-001 (See [Quality Metrics](#quality-metrics), [Timeline](#timeline))

### Research Questions
1. What is the best build tool for a TypeScript library targeting ESM + CJS dual output in 2026?
2. How should state management be implemented for concurrent-safe React 19?
3. What is the optimal folder structure for a small-to-medium React library?
4. Should UI library helpers live in the core package or separate packages?
5. What Git hooks manager works best with bun and modern tooling?

### Background
**Context:** `@ebay/nice-modal-react` v1.x was built in 2021 with React 17-era tooling. The library has accumulated significant technical debt: outdated dependencies (TS 4.3, ESLint 7, Jest 27), no build optimization (raw tsc output), monolithic source (683-line single file), and no React 18/19 testing or compatibility work.

**Problem Statement:** The library needs a ground-up modernization to remain competitive, maintainable, and compatible with modern React while preserving its zero-dependency, lightweight identity.

**Goals:**
- Adopt 2026-era toolchain (bun, oxlint, tsdown, vitest)
- Achieve full TypeScript strictness with generic type inference
- Ensure concurrent-rendering safety with React 19
- Enable independent versioning for UI library integrations

### Findings

#### Finding 1: tsdown is the optimal build tool for TS libraries
**Discovery:** tsdown (by unjs) is a Rollup-based build tool purpose-built for TypeScript libraries. It handles dts generation natively, supports dual ESM/CJS output, and generates proper `package.json` exports maps automatically.

**Evidence:**
- Zero-config dual output (ESM + CJS) from a single `tsdown.config.ts`
- Built-in `@rollup/plugin-dts` integration for `.d.ts` generation
- `package.json: true` auto-generates `"exports"` field
- Used by popular libraries in the unjs ecosystem (unplugin, ofetch, etc.)
- Active maintenance, frequent releases

**Implications:** Eliminates the need for separate `tsc`, `rollup`, `dts-bundle-generator`, or `tsup` configurations. Single tool handles compilation, bundling, declaration generation, and package exports.

#### Finding 2: React 19 enables useSyncExternalStore for library state
**Discovery:** React 19's `useSyncExternalStore` is the recommended pattern for libraries that manage external state that React needs to subscribe to. It prevents "tearing" in concurrent rendering where different parts of the tree could see inconsistent state.

**Evidence:**
- React docs explicitly recommend `useSyncExternalStore` for library authors
- The current library uses `useReducer` via context, which can cause tearing with concurrent features like `startTransition` and `Suspense`
- Libraries like Zustand, Jotai, and Redux Toolkit have all adopted `useSyncExternalStore` for their React 19 integration

**Implications:** Migrating from `useContext` + `useReducer` to `useSyncExternalStore` provides concurrent safety without changing the external API.

#### Finding 3: oxlint is a viable ESLint replacement for TS projects
**Discovery:** oxlint (by oxc project) is a Rust-based linter that claims 50-100x faster performance than ESLint. As of 2026, it covers most TypeScript-specific rules and React hooks rules.

**Evidence:**
- Includes `@typescript-eslint`, `react-hooks`, `jest` rule sets natively
- Supports flat config format (oxlint doesn't use eslintrc)
- oxfmt companion tool handles formatting (replaces Prettier)
- Some niche rules from `eslint-plugin-testing-library` may need supplementation

**Implications:** Massive speed improvement for CI and local development. May need custom oxc plugin for any missing testing-library rules, or accept the gap as acceptable.

### Comparisons

#### Option Comparison: Build Tools
| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| **tsdown** | TS-native, dual output, dts built-in, auto exports, Rollup ecosystem | Newer project (less community examples) | ✅ Best fit — purpose-built for TS libraries |
| **tsup** | Popular, esbuild-based, fast | esbuild doesn't handle dts well (requires external plugin), less configurable | ❌ dts generation is fragile |
| **Vite library mode** | Vite ecosystem, HMR for dev | Designed for apps, not libraries; dts requires separate step | ❌ Overkill for library |
| **raw tsc (current)** | Simple, no config | No bundling/minification, no tree-shaking, manual CJS/ESM split | ❌ Current pain point |
| **Rollup + plugins** | Maximum control, gold standard | Complex config, multiple plugins needed (dts, resolve, commonjs) | ❌ Too much config for small lib |

#### Option Comparison: State Management for React 19
| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| **useSyncExternalStore** | Concurrent-safe, React-blessed, works outside React | Requires careful subscribe/snapshot implementation | ✅ Recommended — concurrent-safe by design |
| **useContext + useReducer (current)** | Simple, familiar | Can tear in concurrent mode, forces re-render of all consumers | ❌ Not concurrent-safe |
| **Zustand-like store** | Proven pattern, concise API | Adds dependency (violates zero-dep goal) | ❌ External dependency |
| **Jotai-like atoms** | Granular reactivity, modern | Adds dependency, different mental model | ❌ Overkill for modal state |

#### Option Comparison: Helper Package Strategy
| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| **Separate packages (monorepo)** | Independent versioning, zero deps in core, tree-shakeable | More config (workspace setup), publish workflow complexity | ✅ Recommended — clean separation |
| **Conditional exports in core** | Single package, simpler install | All code in one repo, can't version independently, larger install if using only one helper | ❌ Couples versioning |
| **Everything in core (current)** | Simplest setup | Bloats bundle even if only one helper used | ❌ Current approach — bloat |

#### Option Comparison: Test Framework
| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| **Vitest** | Native ESM, Vite-powered, Jest-compatible API, fast, great DX | Requires node environment config for jsdom | ✅ Recommended — best DX + speed |
| **Jest (current)** | Mature, huge ecosystem | Slow, complex ESM setup, heavy config for TS, legacy transform | ❌ Current pain point |
| **Node test runner** | Zero config, built-in | No DOM simulation, no watch mode in older Node, no snapshot testing | ❌ No jsdom |

#### Option Comparison: Git Hooks Managers
| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| **Lefthook** | Fast (Go-based), language-agnostic YAML config, bun compatible, parallel execution, skip/only controls | Requires separate install (`bun add lefthook`) | ✅ Recommended — fast, modern, bun-friendly |
| **Husky** | Most popular, npm-native | Node.js overhead, slower, less flexible config, `.husky/` directory clutter | ❌ Slower, Node.js overhead per hook |
| **simple-git-hooks** | Simple, uses package.json | No parallel execution, fewer features | ❌ Too minimal |
| **Yorkie** | Maintained by Yarn | Tied to Yarn ecosystem | ❌ Yarn-specific |

### Design Decisions

#### Decision 1: Monorepo with bun workspaces
**Question:** How should the core and helper packages be structured?

**Related Requirements:** REQ-001, REQ-009 (from [PRD-001](#functional-requirements))

**Decision:** Bun workspaces monorepo with root `package.json` referencing `packages/*`. Five packages: core, antd, mui, bootstrap, shadcn.

**Rationale:**
- Bun workspaces are fast and well-integrated with bun's package manager
- Allows shared dev dependencies (TypeScript, Vitest, oxlint)
- Changesets handles multi-package versioning and changelogs
- Each package has its own `tsdown.config.ts` for independent builds
- shadcn/ui is the fastest-growing React component ecosystem — first-class support is a competitive advantage

**Trade-offs:**
- ✅ Clean separation of concerns
- ✅ Independent versioning and publishing
- ✅ shadcn/ui reach (Tailwind CSS ecosystem)
- ⚠️ Slightly more complex initial setup
- ⚠️ Requires changeset workflow for publishing

#### Decision 2: ESM-first with CJS fallback
**Question:** What module format should the published packages target?

**Related Requirements:** REQ-005, REQ-006 (from [PRD-001](#functional-requirements))

**Decision:** Primary export is ESM (`.mjs`), CJS (`.cjs`) provided via conditional exports

**Rationale:**
- React ecosystem has been ESM-first since React 18
- Tree-shaking works natively with ESM
- CJS fallback ensures compatibility with older bundlers (Next.js Pages Router, etc.)
- `"type": "module"` in package.json signals ESM intent

**Trade-offs:**
- ✅ Modern tooling optimization (tree-shaking)
- ✅ Future-proof (Node.js CJS interop deprecation timeline)
- ⚠️ Dual output slightly increases build complexity

#### Decision 3: useSyncExternalStore vs useContext + useReducer
**Question:** How should the modal store integrate with React 19's rendering model?

**Related Requirements:** REQ-012, REQ-015 (from [PRD-001](#functional-requirements))

**Decision:** Migrate to `useSyncExternalStore` for the external modal store subscription

**Rationale:**
- `useSyncExternalStore` is React's official API for subscribing to external data sources
- Prevents tearing when React 19's concurrent features are active
- The modal store is conceptually external state (accessible via imperative `show`/`hide` APIs, not just React tree)
- Zustand, Jotai, and other state libraries have adopted this pattern successfully

**Implementation approach:**
- Keep the reducer internally for state transitions
- Expose `subscribe` and `getSnapshot` functions from the store module
- Components use `useSyncExternalStore(subscribe, getSnapshot)` to read state
- Provider still needed for React tree context (registry binding, modal mounting)

**Trade-offs:**
- ✅ Concurrent-safe rendering
- ✅ No tearing in concurrent mode
- ✅ Library consumers benefit from React 19's concurrent features
- ⚠️ Slightly more complex internal implementation
- ⚠️ `getSnapshot` must return stable references (use structural sharing)

#### Decision 4: TypeScript strict mode + noUncheckedIndexedAccess
**Question:** How strict should the TypeScript configuration be?

**Related Requirements:** REQ-020, REQ-021, REQ-022, REQ-023 (from [PRD-001](#functional-requirements))

**Decision:** Enable `"strict": true` plus `"noUncheckedIndexedAccess": true`

**Rationale:**
- `"strict": true` enables all strict family options at once (noImplicitAny, strictNullChecks, etc.)
- `"noUncheckedIndexedAccess"` catches `store[id]` returning `T | undefined` — critical for the registry pattern
- Together these provide maximum type safety with minimal false positives

**Trade-offs:**
- ✅ Catches bugs at compile time
- ✅ Forces explicit handling of `undefined` cases
- ⚠️ Initial migration effort (fixing existing type errors)
- ⚠️ Some verbose `undefined` checking code

#### Decision 5: Lefthook over Husky for Git hooks
**Question:** What Git hooks manager to use for pre-commit lint/format/typecheck?

**Related Requirements:** REQ-019 (from [PRD-001](#functional-requirements))

**Decision:** Use lefthook with YAML config for pre-commit hooks

**Rationale:**
- Go-based — fast execution, no Node.js startup overhead per hook
- Single `lefthook.yml` config file (no `.husky/` directory with shell scripts)
- Native parallel execution of independent checks (lint, format, typecheck run concurrently)
- Bun-compatible — works with `bun run` scripts without issues
- `skip` and `only` CLI controls for flexibility (`LEFTHOOK=0 bun commit` to skip)

**Trade-offs:**
- ✅ Faster hook execution (Go binary vs Node.js process)
- ✅ Single declarative config file
- ✅ Parallel execution support
- ⚠️ Less ecosystem familiarity than husky

#### Decision 6: ES2023 compile target
**Question:** What ECMAScript target should TypeScript compile to?

**Related Requirements:** REQ-005, REQ-006 (from [PRD-001](#functional-requirements))

**Decision:** Target ES2023 (`"target": "ES2023"`, `"lib": ["ES2023", "DOM", "DOM.Iterable"]`)

**Rationale:**
- React 19 minimum peer dependency means consumers are on modern runtimes
- ES2023 adds `Array.prototype.findLast`, `Array.fromAsync`, `Hashbang` grammar, change array by copy
- All modern browsers and Node.js 20+ support ES2023 natively
- TypeScript 5.9 has full ES2023 lib support
- No need for ES2022 — ES2023 provides meaningful new APIs at no additional transpilation cost

**Trade-offs:**
- ✅ Access to modern JS APIs without polyfills
- ✅ Clean output — no unnecessary downleveling
- ⚠️ Excludes IE11 and very old Node.js (< 20) — acceptable given React 19 requirement

### Recommendations

#### High Priority
1. **[REC-001] Adopt tsdown as the sole build tool**
   - **Related to:** REQ-005, REQ-006, [TEC-001 Technology Stack](#technology-stack)
   - **Why:** Single tool replaces tsc + rollup + dts plugins, auto-generates exports map
   - **Effort:** Low (well-documented, minimal config needed)
   - **Tracked in:** [PRG-001 Phase 1](#phase-1-foundation)

2. **[REC-002] Migrate to useSyncExternalStore before adding new features**
   - **Related to:** REQ-012, REQ-015, [TEC-001 Design Patterns](#design-patterns)
   - **Why:** Foundation for all concurrent-safe behavior; harder to retrofit later
   - **Effort:** Medium (requires careful refactoring of Provider + store interaction)
   - **Tracked in:** [PRG-001 Phase 4](#phase-4-polish)

3. **[REC-003] Use bun workspaces from day one of restructuring**
   - **Related to:** REQ-001, REQ-009, [TEC-001 Service Architecture](#service-architecture)
   - **Why:** Avoids painful monorepo migration later; workspace setup is straightforward with bun
   - **Effort:** Low (bun workspaces are simple `workspaces: ["packages/*"]` in root package.json)
   - **Tracked in:** [PRG-001 Phase 1](#phase-1-foundation)

#### Medium Priority
4. **[REC-004] Keep public API surface unchanged during Phase 2 restructuring**
   - **Related to:** REQ-007, [PRD-001 Success Criteria](#success-criteria)
   - **Why:** Zero breaking changes during internal refactor reduces risk; can be verified with existing tests
   - **Effort:** Medium (requires discipline to maintain barrel export compatibility)
   - **Tracked in:** [PRG-001 Phase 2](#phase-2-restructuring)

5. **[REC-005] Use changesets for monorepo version management**
   - **Related to:** REQ-009, [TEC-001 Service Architecture](#service-architecture)
   - **Why:** Industry standard for monorepo publishing; auto-generates changelogs; handles dependency graph
   - **Effort:** Low (well-established tool with good docs)
   - **Tracked in:** [PRG-001 Phase 3](#phase-3-helper-extraction)

### Experiments

#### Experiment 1: useSyncExternalStore with modal store
**Hypothesis:** Migrating from `useContext` + `useReducer` to `useSyncExternalStore` will not change the external API behavior but will provide concurrent safety.

**Results:**
- TBD (to be validated in Phase 4)

**Conclusion:** Will validate with React 19 StrictMode + concurrent features enabled.

#### Experiment 2: Bundle size comparison
**Hypothesis:** tsdown with tree-shaking will produce a smaller core bundle than raw tsc output.

**Results:**
- TBD (to be validated in Phase 1 after tsdown setup)

**Conclusion:** Will use `bundlesize` or `size-limit` to measure.

### Lessons Learned

#### Do's
- Enable strict TypeScript early — catching errors incrementally is easier than a big-bang migration
- Keep public API stable during internal refactoring — test-driven migration prevents regressions
- Use monorepo workspaces from the start — avoids painful extraction later
- Test against React 19 StrictMode from the beginning — catches concurrent issues early
- Use lefthook for Git hooks — faster than husky, single config file, parallel execution

#### Don'ts
- Don't try to change external API and internal structure simultaneously — do one at a time
- Don't skip `noUncheckedIndexedAccess` — the registry/map pattern in this library specifically benefits from it
- Don't keep legacy CI (Travis) alongside GitHub Actions — clean cutover avoids confusion
- Don't extract helpers before the core restructuring is complete — helpers depend on core types
- Don't use PascalCase or camelCase for file names — kebab-case consistently across the project
