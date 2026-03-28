# Base Modal React

A small, zero-dependency utility to manage modals in React 19+. Uses `useSyncExternalStore` for concurrent-safe state management.

[![NPM](https://img.shields.io/npm/v/@base-modal-react/core.svg)](https://www.npmjs.com/package/@base-modal-react/core)
[![MIT licensed](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/jirayusueb/base-modal-react/blob/main/LICENSE)

## Packages

| Package | Description | Size (gzip) |
|---------|-------------|-------------|
| [`@base-modal-react/core`](./packages/base-modal-react-core) | Core library | ~3.4kb |
| [`@base-modal-react/antd`](./packages/base-modal-antd) | Ant Design helpers (Modal, Drawer) | ~0.35kb |
| [`@base-modal-react/mui`](./packages/base-modal-mui) | MUI helpers (Dialog) | ~0.24kb |
| [`@base-modal-react/bootstrap`](./packages/base-modal-bootstrap) | Bootstrap helpers (Dialog) | ~0.22kb |
| [`@base-modal-react/shadcn`](./packages/base-modal-shadcn) | shadcn/ui helpers (Dialog, Sheet) | ~0.23kb |

## Installation

```bash
# Core package
bun add @base-modal-react/core

# Helper packages (install what you need)
bun add @base-modal-react/antd
bun add @base-modal-react/mui
bun add @base-modal-react/bootstrap
bun add @base-modal-react/shadcn
```

**Peer dependencies:** React >= 19.0.0

## Quick Start

### 1. Wrap your app with `Provider`

```tsx
import { Provider } from '@base-modal-react/core';

function App() {
  return (
    <Provider>
      <YourApp />
    </Provider>
  );
}
```

### 2. Create your modal

```tsx
import { create, useModal } from '@base-modal-react/core';

const MyModal = create(({ name }: { name: string }) => {
  const modal = useModal();
  return (
    <dialog open={modal.visible}>
      Hello {name}!
      <button onClick={() => modal.hide()}>Close</button>
    </dialog>
  );
});
```

### 3. Show it anywhere

```tsx
import { show } from '@base-modal-react/core';
import { MyModal } from './MyModal';

function SomeDeepComponent() {
  return (
    <button onClick={() => show(MyModal, { name: 'World' })}>
      Open Modal
    </button>
  );
}
```

## API

### `show(component, args?)`

Show a modal imperatively. Returns a promise that resolves when `modal.resolve()` is called.

```ts
show(MyModal, { name: 'test' }).then((result) => console.log(result));
```

### `hide(id | component)`

Hide a modal. Returns a promise that resolves when `modal.resolveHide()` is called.

### `remove(id | component)`

Remove a modal from the React tree entirely.

### `register(id, component)`

Register a modal component with a string ID so it can be shown without importing.

### `unregister(id)`

Unregister a previously registered modal.

### `useModal(component?)` / `useModal(id?)`

Hook to control a modal. Returns a `BaseModalHandler`.

```tsx
const modal = useModal(MyModal);
modal.show({ name: 'test' });
modal.hide();
modal.resolve('done');
modal.reject(new Error('failed'));
```

### `create(Component)`

Higher-order component that wraps a component as a modal.

### `ModalDef`

Declarative way to register a modal via JSX.

```tsx
<ModalDef id="my-modal" component={MyModal} />
```

### `ModalHolder`

Bind props to a modal and get a handler object.

### `BaseModalHandler`

| Property | Description |
|----------|-------------|
| `id` | Modal ID |
| `visible` | Whether the modal is visible |
| `args` | Props passed via `show()` |
| `keepMounted` | Whether to keep in DOM after hide |
| `show(args?)` | Show the modal |
| `hide()` | Hide the modal |
| `remove()` | Remove from React tree |
| `resolve(value?)` | Resolve the `show()` promise |
| `reject(reason?)` | Reject the `show()` promise |
| `resolveHide(value?)` | Resolve the `hide()` promise |

## Helper Packages

### Ant Design

```tsx
import { antdModalV5, antdDrawerV5 } from '@base-modal-react/antd';

const modal = useModal();
<Modal {...antdModalV5(modal)}>Content</Modal>
<Drawer {...antdDrawerV5(modal)}>Content</Drawer>
```

### MUI

```tsx
import { muiDialogV5 } from '@base-modal-react/mui';

const modal = useModal();
<Dialog {...muiDialogV5(modal)}>Content</Dialog>
```

### Bootstrap

```tsx
import { bootstrapDialog } from '@base-modal-react/bootstrap';

const modal = useModal();
<Modal {...bootstrapDialog(modal)}>Content</Modal>
```

### shadcn/ui

```tsx
import { shadcnDialog, shadcnSheet } from '@base-modal-react/shadcn';

const modal = useModal();
<Dialog {...shadcnDialog(modal)}>Content</Dialog>
<Sheet {...shadcnSheet(modal)}>Content</Sheet>
```

## Development

```bash
# Install dependencies
bun install

# Run tests
bun run test

# Type check
bun run typecheck

# Lint
bun run lint

# Build all packages
bun run build

# Run all checks
bun run check
```

## Testing

```tsx
import { render, screen, act } from '@testing-library/react';
import { Provider, show, create, useModal } from '@base-modal-react/core';

const MyModal = create(() => {
  const modal = useModal();
  return <div>MyModal {modal.visible ? 'visible' : 'hidden'}</div>;
});

test('modal shows and hides', async () => {
  render(<Provider />);

  act(() => { show(MyModal); });
  expect(screen.getByText('visible')).toBeInTheDocument();

  act(() => { hide(MyModal); });
  await waitFor(() => {
    expect(screen.queryByText('visible')).not.toBeInTheDocument();
  });
});
```

## License

MIT

---

Originally forked from [@ebay/nice-modal-react](https://github.com/eBay/nice-modal-react).
