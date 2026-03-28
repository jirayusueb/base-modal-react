## Document ID: PRD-001
**Created**: 2026-03-27
**Feature**: project-refinement-v2
**Version**: v2.0

### Related Documents
- **Technical Design**: TEC-001 (See [Architecture](#architecture), [API Design](#api-design))
- **Implementation Progress**: PRG-001 (See [Status Summary](#status-summary), [Tasks](#tasks))
- **Research**: RES-001 (See [Design Decisions](#design-decisions))

### Overview
Comprehensive modernization of `@ebay/nice-modal-react` — a zero-dependency modal management library for React. This refinement modernizes the entire toolchain, drops legacy React support, restructures the codebase into a modular architecture, and extracts UI library helpers into independent packages. The goal is a fast, type-safe, developer-friendly library built for React 19+.

### Business Value
- **Developer Experience**: Modern toolchain (bun, oxlint, tsdown) with instant feedback loops
- **Performance**: Optimized builds with tree-shaking, smaller bundle, no legacy React compat code
- **Maintainability**: Modular architecture makes the core easy to understand, test, and extend
- **Ecosystem**: Separate helper packages reduce coupling and allow independent versioning
- **Type Safety**: Fully generic TypeScript with strict mode catches bugs at compile time

### User Stories
- **Library Consumer**: I want a minimal, zero-dependency modal library with first-class React 19 support and full TypeScript generics
- **Library Consumer**: I want tree-shakeable imports so I only bundle what I use
- **Library Consumer**: I want `useSyncExternalStore`-based state management for reliable concurrent rendering behavior
- **Library Consumer**: I want per-UI-library helper packages so I can install only what I need
- **Contributor**: I want a clear, modular source structure with fast tests and linting
- **Contributor**: I want a single `bun install` to get everything running — no yarn globals

### Functional Requirements

#### Toolchain Modernization
- **REQ-001**: Replace yarn with bun as the sole package manager
- **REQ-002**: Upgrade TypeScript from 4.3 to 5.9 with `"strict": true`
- **REQ-003**: Replace ESLint + Prettier with oxlint + oxfmt
- **REQ-004**: Replace Jest with Vitest for all testing
- **REQ-005**: Replace raw `tsc` build with tsdown for optimized output
- **REQ-006**: Add `package.json` `"exports"` field for proper ESM/CJS dual-package support

#### Codebase Restructuring
- **REQ-007**: Split monolithic `src/index.tsx` (683 lines) into focused modules under `src/`
- **REQ-008**: Adopt `src/core/`, `src/hooks/`, `src/context/`, `src/helpers/`, `src/types/` structure
- **REQ-009**: Extract UI library helpers (`antdModal`, `muiDialog`, `bootstrapDialog`, `shadcnDialog`) to separate packages (`antd`, `mui`, `bootstrap`, `shadcn`)
- **REQ-010**: Rewrite tests from `.test.js` (JavaScript) to `.test.ts` (TypeScript)

#### React 19 Support
- **REQ-011**: Drop support for React 16 and React 17; set minimum peer dependency to React 19
- **REQ-012**: Migrate to `useSyncExternalStore` for external state management
- **REQ-013**: Adopt `react-jsx` automatic JSX transform (drop `import React from 'react'`)
- **REQ-014**: Update `@types/react` and `@types/react-dom` to React 19 type definitions

#### Performance & DX
- **REQ-015**: Use `useSyncExternalStore` to prevent tearing in concurrent React features
- **REQ-016**: Ensure tree-shakeable exports — consumers only bundle used helpers
- **REQ-017**: Minimize re-renders with optimized context subscription patterns
- **REQ-018**: Provide detailed JSDoc/TSDoc comments on all public APIs
- **REQ-019**: Add pre-commit hooks via lefthook for lint + format + typecheck

#### Type Safety
- **REQ-020**: Enable `"strict": true` in tsconfig (replaces piecemeal strict flags)
- **REQ-021**: Make `NiceModalHandler<T>` fully generic with inferred props from component
- **REQ-022**: Make `useModal<T>()` infer modal props from the component passed to `create()`
- **REQ-023**: Type all module-level registries, callbacks, and state stores
- **REQ-024**: Add `@template` JSDoc tags for generic functions to improve IDE hints

### Non-Functional Requirements
- **Performance**: Bundle size < 3kb gzipped for core (excluding helpers)
- **Performance**: `bun install` < 5s, `bun test` < 3s, `bun run build` < 5s
- **Maintainability**: All source files < 200 lines each
- **Maintainability**: Test coverage >= 90% for core modules
- **Compatibility**: Supports React 19.x (client-only library)
- **Compatibility**: ESM-first with CJS fallback via `package.json` exports map

### Success Criteria
#### Phase 1: Foundation
- [ ] `bun install` works with zero yarn/npm residue
- [ ] `bun run build` produces optimized ESM + CJS with proper exports map
- [ ] `bun run lint` runs oxlint, `bun run format` runs oxfmt
- [ ] `bun run test` runs Vitest with coverage
- [ ] TypeScript 5.9 compiles with `"strict": true` and zero errors
- [ ] React 19 set as sole peer dependency

#### Phase 2: Restructuring
- [ ] Source split into modular architecture (no file > 200 lines)
- [ ] All existing tests passing as TypeScript under Vitest
- [ ] Test coverage >= 90% for core
- [ ] Public API surface unchanged (backward-compatible import paths)

#### Phase 3: Helper Extraction
- [ ] `@nice-modal-react/antd` package builds and publishes independently
- [ ] `@nice-modal-react/mui` package builds and publishes independently
- [ ] `@nice-modal-react/bootstrap` package builds and publishes independently
- [ ] `@nice-modal-react/shadcn` package builds and publishes independently
- [ ] Core package has zero UI library dependencies

#### Phase 4: Polish
- [ ] `useSyncExternalStore` integrated for concurrent-safe state
- [ ] Full generic type inference works end-to-end (`useModal<typeof MyModal>()`)
- [ ] All public APIs documented with TSDoc
- [ ] README updated with new usage patterns and installation instructions

### Timeline
| Phase | Duration | Description |
|-------|----------|-------------|
| Phase 1: Foundation | 1 week | Toolchain migration (bun, TS 5.9, oxlint, tsdown, vitest) |
| Phase 2: Restructuring | 1 week | Split monolith into modules, rewrite tests in TS |
| Phase 3: Helper Extraction | 1 week | Extract antd/mui/bootstrap/shadcn helpers to separate packages |
| Phase 4: Polish | 1 week | useSyncExternalStore, generics, TSDoc, README |

### Dependencies
- **Lefthook >= 2.0** — fast Git hooks manager (replaces husky)
- **Bun >= 1.2** — package manager and runtime
- **TypeScript 5.9** — compiler
- **oxlint >= 1.0** — linter (Rust-based)
- **oxfmt >= 1.0** — formatter
- **tsdown >= 0.6** — build tool (Rollup-based, TS-native)
- **Vitest >= 3.0** — test framework
- **React 19.x + ReactDOM 19.x** — peer dependencies
- **@testing-library/react >= 16.0** — React 19 compatible testing library

### Risks
| Risk | Impact | Mitigation |
|------|--------|------------|
| Breaking React 16/17 peer dep drop | High | Clear changelog, semver major bump to v2.0, migration guide |
| API surface changes during refactor | Medium | Comprehensive test suite ensures behavioral equivalence |
| oxlint missing ESLint rules | Low | Supplemented with oxlint plugins; unsupported rules documented |
| tsdown configuration complexity | Low | Well-documented tool, Rollup-compatible config |
| Generic type inference complexity | Medium | Iterative approach — get core working first, then enhance types |
