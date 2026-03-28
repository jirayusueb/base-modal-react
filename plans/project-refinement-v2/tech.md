## Document ID: TEC-001
**Created**: 2026-03-27
**Feature**: project-refinement-v2

### Related Documents
- **Product Requirements**: PRD-001 (See [Functional Requirements](#functional-requirements), [Success Criteria](#success-criteria))
- **Implementation Progress**: PRG-001 (See [Files](#files), [Quality Metrics](#quality-metrics))
- **Research**: RES-001 (See [Comparisons](#comparisons), [Design Decisions](#design-decisions))

### Overview
Full rewrite of the library toolchain and internal architecture. The external API remains backward-compatible while internals are restructured into focused modules. React 19 is the minimum version, enabling `useSyncExternalStore` for concurrent-safe state. Build, test, and lint tooling are all replaced with modern Rust-based / ESM-native alternatives.

### Architecture

#### Module Breakdown
```
src/
├── index.ts                      # Public API barrel export
├── core/
│   ├── store.ts                  # Modal store (useSyncExternalStore-based)
│   ├── registry.ts               # Modal component registry (Symbol-keyed)
│   ├── actions.ts                # Action creators (show, hide, remove, setFlags)
│   ├── reducer.ts                # State reducer for modal state transitions
│   └── scheduler.ts              # Transition scheduling (delayVisible, mount timing)
├── context/
│   ├── nice-modal-context.ts     # React context definition
│   ├── provider.tsx              # Provider component (wraps store)
│   └── inner-provider.tsx        # Internal provider with useReducer integration
├── hooks/
│   ├── use-modal.ts              # useModal<T> hook (generic, typed)
│   ├── use-modal-store.ts        # useSyncExternalStore subscription hook
│   └── use-modal-id.ts           # Auto-ID generation hook (Symbol-based)
├── components/
│   ├── nice-modal-placeholder.tsx # Auto-renders registered modals
│   ├── modal-def.tsx             # Declarative modal registration
│   ├── modal-holder.tsx          # Declarative props binding
│   └── nice-modal-hoc.tsx        # create() HOC factory
├── api/
│   ├── show.ts                   # NiceModal.show() imperative API
│   ├── hide.ts                   # NiceModal.hide() imperative API
│   ├── remove.ts                 # NiceModal.remove() imperative API
│   ├── register.ts               # NiceModal.register() API
│   └── unregister.ts             # NiceModal.unregister() API
├── helpers/                      # Core helper utilities (not UI-specific)
│   └── create-modal-handler.ts   # createModalHandler<T>() factory
└── types/
    ├── index.ts                  # Re-exports all types
    ├── handler.ts                # NiceModalHandler<T> interface
    ├── state.ts                  # NiceModalState, NiceModalStore types
    ├── actions.ts                # NiceModalAction discriminated union
    └── hoc.ts                    # NiceModalHocProps type
```

#### Data Flow
1. Consumer calls `NiceModal.show(MyComponent, { props })` or `useModal(MyComponent).show()`
2. `show.ts` dispatches action to module-level store via `dispatch()`
3. `store.ts` reduces action, producing new `NiceModalState`
4. `use-modal-store.ts` (backed by `useSyncExternalStore`) notifies all subscribers
5. `nice-modal-placeholder.tsx` re-renders, mounting/visibleing the modal component
6. Modal receives props via `NiceModalHocProps` + injected `handler`
7. `scheduler.ts` handles `delayVisible` for CSS transitions (mount → visible in next frame)

**Components:**
- **Store (`core/store.ts`)**: Central state container using `useSyncExternalStore` pattern. Implements REQ-015 from PRD-001.
- **Registry (`core/registry.ts`)**: `Map<symbol | string, ComponentType>` for modal registration. Replaces module-level `MODAL_REGISTRY` object.
- **Provider (`context/Provider.tsx`)**: React context provider that connects store to React tree. Implements REQ-011 from PRD-001.

### Technology Stack
| Technology | Version | Purpose |
|------------|---------|---------|
| Bun | >= 1.2 | Package manager, test runner, script runner (replaces yarn/npm) |
| TypeScript | 5.9 | Compiler with strict mode, modern generics |
| oxlint | >= 1.0 | Linter (Rust-based, replaces ESLint) |
| oxfmt | >= 1.0 | Formatter (Rust-based, replaces Prettier) |
| tsdown | >= 0.6 | Build tool — Rollup-based, TS-native dts generation, dual output |
| Vitest | >= 3.0 | Test framework (native ESM, Vite-powered, replaces Jest) |
| @testing-library/react | >= 16.0 | React component testing (React 19 compatible) |
| React | >= 19.0 | Peer dependency (sole supported version) |
| @types/react | >= 19.0 | React type definitions |
| Changesets | latest | Versioning and changelog management for monorepo helpers |
| Lefthook | >= 2.0 | Git hooks manager (replaces husky) |

### Design Patterns

- **Flux/Reducer Pattern**: State changes flow through dispatched actions → reducer → new state → re-render. Same as current implementation, but modularized.
- **useSyncExternalStore**: Replaces direct `useContext` + `useReducer` for store subscription. Prevents tearing in concurrent rendering. See RES-001 Decision 3.
- **Symbol-keyed Registration**: Modal components are registered with `Symbol` IDs by default for uniqueness. String IDs supported for imperative `show('modal-id')` usage.
- **HOC + Hook Dual API**: `create()` HOC wraps components; `useModal()` hook provides imperative control. Both share the same typed `NiceModalHandler<T>`.
- **Barrel Exports**: `src/index.ts` re-exports all public APIs. `src/types/index.ts` re-exports all types. Tree-shakeable.

### Service Architecture

**Packages (monorepo via bun workspaces):**
```
packages/
├── nice-modal-react/           # Core package (@ebay/nice-modal-react)
│   ├── src/
│   ├── package.json
│   └── tsdown.config.ts
├── nice-modal-antd/            # Ant Design helpers (@nice-modal-react/antd)
│   ├── src/
│   ├── package.json
│   └── tsdown.config.ts
├── nice-modal-mui/             # MUI helpers (@nice-modal-react/mui)
│   ├── src/
│   ├── package.json
│   └── tsdown.config.ts
├── nice-modal-bootstrap/       # Bootstrap helpers (@nice-modal-react/bootstrap)
│   ├── src/
│   ├── package.json
│   └── tsdown.config.ts
└── nice-modal-shadcn/          # shadcn/ui helpers (@nice-modal-react/shadcn)
    ├── src/
    ├── package.json
    └── tsdown.config.ts
```

### Error Handling
| Error Type | Handling Strategy |
|------------|-------------------|
| Missing Provider | Throw descriptive error with suggestion to wrap in `<NiceModal.Provider>` |
| Invalid modal ID (show/hide) | Log warning, no-op (same as current) |
| Unregistered modal ID | Log warning with registered IDs list for debugging |
| Invalid dispatch action | Log warning, no-op (unknown action types ignored) |
| Transition timing mismatch | scheduler.ts handles gracefully via requestAnimationFrame |
| Generic type mismatch | TypeScript compile-time error (strict mode) |

### Data Models
```typescript
// core/actions.ts — Discriminated union for state transitions
type NiceModalAction =
  | { type: 'nice-modal/show'; id: string | symbol; args?: Record<string, unknown> }
  | { type: 'nice-modal/hide'; id: string | symbol }
  | { type: 'nice-modal/remove'; id: string | symbol }
  | { type: 'nice-modal/set-flags'; id: string | symbol; flags: { keepMounted?: boolean } };

// types/state.ts — Individual modal state
interface NiceModalState {
  id: string | symbol;
  visible: boolean;
  args: Record<string, unknown>;
  keepMounted: boolean;
}

// types/state.ts — Global modal store
interface NiceModalStore {
  [modalId: string]: NiceModalState;
}

// types/handler.ts — Fully generic modal handler
interface NiceModalHandler<T extends Record<string, unknown> = Record<string, unknown>> {
  id: string | symbol;
  visible: boolean;
  args: T;
  show(args?: Partial<T>): Promise<void>;
  hide(): Promise<void>;
  remove(): Promise<void>;
  resolve<TResolved = void>(value?: TResolved): void;
  reject<TRejected = unknown>(reason?: TRejected): void;
  keepMounted(keep?: boolean): void;
}
```

**Note:** ES2023 target enables native `Array.prototype.findLast`, `Object.groupBy`, `Hashbang` grammar, and change array by copy methods at runtime. TypeScript 5.9 fully supports ES2023 lib.

### API Design

#### Public API (unchanged surface, improved internals)
```typescript
// hooks/use-modal.ts — Generic modal hook with inferred types
function useModal<TComponent extends ComponentType<any>>(
  component: TComponent
): NiceModalHandler<ComponentProps<TComponent>>;

function useModal(id: string): NiceModalHandler;

// components/nice-modal-hoc.tsx — HOC factory
function create<TProps extends Record<string, unknown>>(
  component: ComponentType<TProps & NiceModalHocProps>
): ComponentType<Omit<TProps, keyof NiceModalHocProps>>;

// api/show.ts
function show<TProps extends Record<string, unknown> = Record<string, unknown>>(
  component: ComponentType<TProps> | string,
  args?: TProps
): Promise<NiceModalHandler<TProps>>;

// api/hide.ts
function hide(id: string | symbol | ComponentType): Promise<void>;

// api/remove.ts
function remove(id: string | symbol | ComponentType): Promise<void>;

// api/register.ts
function register(id: string, component: ComponentType): void;

// api/unregister.ts
function unregister(id: string): void;

// context/provider.tsx
const Provider: FC<{ modals?: ReactNode }>;

// helpers/create-modal-handler.ts — Typed handler factory
function createModalHandler<T extends Record<string, unknown> = Record<string, unknown>>(
  id: string | symbol
): NiceModalHandler<T>;
```

### Configuration

#### `tsconfig.json`
```json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2023", "DOM", "DOM.Iterable"],
    "jsx": "react-jsx",
    "strict": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": false,
    "outDir": "dist",
    "rootDir": "src"
  },
  "include": ["src"],
  "exclude": ["node_modules", "dist", "**/*.test.ts", "**/*.test.tsx"]
}
```

#### `tsdown.config.ts` (per package)
```typescript
import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  clean: true,
  sourcemap: true,
  minify: false,
  package.json: true,
});
```

#### `package.json` exports (core)
```json
{
  "name": "@ebay/nice-modal-react",
  "version": "2.0.0",
  "type": "module",
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.cjs",
      "types": "./dist/index.d.ts"
    }
  },
  "files": ["dist"],
  "peerDependencies": {
    "react": ">=19.0.0",
    "react-dom": ">=19.0.0"
  },
  "devDependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "typescript": "^5.9.0",
    "vitest": "^3.0.0",
    "@testing-library/react": "^16.0.0",
    "@testing-library/jest-dom": "^6.0.0",
    "oxlint": "^1.0.0",
    "tsdown": "^0.6.0",
    "changesets": "^3.0.0",
    "lefthook": "^2.0.0"
  },
  "scripts": {
    "build": "tsdown",
    "dev": "tsdown --watch",
    "test": "vitest",
    "test:coverage": "vitest run --coverage",
    "lint": "oxlint src/",
    "format": "oxfmt --write src/",
    "typecheck": "tsc --noEmit",
    "check": "bun run typecheck && bun run lint && bun run test",
    "prepare": "lefthook install"
  }
}
```

### Testing Strategy

- **Unit Tests**: Each module gets its own test file mirroring the `src/` structure
  ```
  src/
  ├── core/
  │   ├── store.ts
  │   └── store.test.ts
  ├── hooks/
  │   ├── useModal.ts
  │   └── useModal.test.ts
  ...
  ```
- **Integration Tests**: `src/__tests__/` for cross-module scenarios (Provider + useModal + show/hide)
- **Coverage Target**: >= 90% for core, >= 80% for each helper package
- **Test Utilities**: Custom `renderWithProvider()` wrapper in `src/__tests__/utils.tsx`
- **All tests in TypeScript**: `.test.ts` / `.test.tsx` files with full type checking

#### `vitest.config.ts`
```typescript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['src/__tests__/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/__tests__/**'],
      thresholds: {
        branches: 90,
        functions: 90,
        lines: 90,
        statements: 90,
      },
    },
  },
});
```
