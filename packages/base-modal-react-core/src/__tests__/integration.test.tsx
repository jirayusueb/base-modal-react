import { describe, it, expect, beforeEach, vi } from 'vitest';
import React, { useEffect, useRef } from 'react';
import { render, screen, waitFor, act, cleanup } from '@testing-library/react';
import {
  useModal,
  Provider,
  ModalDef,
  ModalHolder,
  register,
  unregister,
  create,
  reducer,
  show,
  hide,
  remove,
  createModalHandler,
} from '../index';
import { resetStore } from '../core/store';
import { resetRegistry } from '../core/registry';
import { resetCallbacks } from '../core/callbacks';
import { resetMounted } from '../core/reducer';
import { resetUidSeed } from '../core/id';

function resetAll() {
  cleanup();
  resetStore();
  resetRegistry();
  resetCallbacks();
  resetMounted();
  resetUidSeed();
}

beforeEach(() => {
  resetAll();
});

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return <div>Something went wrong.</div>;
    return this.props.children;
  }
}

const TestModal = ({
  visible = false,
  onExited,
  onClose,
  onCancel,
  children,
}: {
  visible?: boolean;
  onExited?: () => void;
  onClose?: () => void;
  onCancel?: () => void;
  children?: React.ReactNode;
}) => {
  const lastVisibleRef = useRef(visible);
  const lastVisible = lastVisibleRef.current;
  useEffect(() => {
    if (!visible && lastVisible) {
      const timer = setTimeout(() => onExited?.(), 30);
      return () => clearTimeout(timer);
    }
  }, [visible, onExited, lastVisible]);

  lastVisibleRef.current = visible;
  return (
    <div>
      TestModal {visible ? 'true' : 'false'}{' '}
      <div>{children}</div>
      <p>
        <button onClick={onClose}>Close</button>
      </p>
      <p>
        <button onClick={onCancel}>Cancel</button>
      </p>
    </div>
  );
};

const HocTestModal = create(({ name = 'nate' }: { name?: string }) => {
  const modal = useModal();
  const doRemove = () => modal.remove();

  return (
    <TestModal visible={modal.visible} onExited={doRemove} onClose={doRemove}>
      <label>{name}</label>
      <div>HocTestModal</div>
    </TestModal>
  );
});

const testUseModal = async (modal: ReturnType<typeof useModal>, props: Record<string, unknown> = {}) => {
  expect(screen.queryByText('HocTestModal')).not.toBeInTheDocument();

  const resolved: unknown[] = [];
  let rejected: Error | null = null;

  act(() => {
    modal.show(props).then((res = true) => resolved.push(res));
  });

  act(() => {
    modal.show(props).then((res = true) => resolved.push(res));
  });
  expect(screen.queryByText('HocTestModal')).toBeInTheDocument();
  expect(screen.queryByText('bood')).toBeInTheDocument();

  act(() => {
    modal.resolve({ resolved: true });
    modal.hide();
  });

  expect(screen.queryByText('HocTestModal')).toBeInTheDocument();

  await waitFor(() => {
    expect(screen.queryByText('HocTestModal')).not.toBeInTheDocument();
  });

  expect(resolved).toEqual([{ resolved: true }, { resolved: true }]);
  expect(rejected).toBe(null);

  act(() => {
    modal.show().catch((err: Error) => {
      rejected = err;
    });
  });

  act(() => {
    modal.reject(new Error('sample error'));
    modal.hide();
  });

  await waitFor(() => {
    expect(screen.queryByText('HocTestModal')).not.toBeInTheDocument();
  });
  expect(rejected?.message).toBe('sample error');
};

describe('BaseModal', () => {
  it('throws error if no provider', () => {
    render(<div />);
    let err: Error | undefined;
    act(() => {
      try {
        show('test-modal-without-provider');
      } catch (e) {
        err = e as Error;
      }
    });
    expect(err).toBeInstanceOf(Error);
  });

  it('renders provider children correctly', () => {
    render(
      <Provider>
        <span>learn base modal</span>
      </Provider>,
    );
    expect(screen.getByText(/learn base modal/i)).toBeInTheDocument();
  });

  it('useModal by id of registered modal', async () => {
    const hocTestModalId = 'hoc-test-modal';
    register(hocTestModalId, HocTestModal, { name: 'bood' });
    let modal: ReturnType<typeof useModal>;
    const App = () => {
      modal = useModal(hocTestModalId);
      return <Provider />;
    };
    render(<App />);
    await testUseModal(modal!);
  });

  it('useModal by id of declared modal via JSX', async () => {
    let modal: ReturnType<typeof useModal>;
    const App = () => {
      modal = useModal('mytestmodal');
      return (
        <Provider>
          <HocTestModal id="mytestmodal" name="bood" />
        </Provider>
      );
    };
    render(<App />);
    await testUseModal(modal!);
  });

  it('useModal by id of declared modal via ModalDef', async () => {
    let modal: ReturnType<typeof useModal>;
    const App = () => {
      modal = useModal('mytestmodal2');
      return (
        <Provider>
          <ModalDef id="mytestmodal2" component={HocTestModal} />
        </Provider>
      );
    };
    render(<App />);
    await testUseModal(modal!, { name: 'bood' });
  });

  it('useModal by component directly', async () => {
    let modal: ReturnType<typeof useModal>;
    const App = () => {
      modal = useModal(HocTestModal, { name: 'bood' });
      return <Provider />;
    };
    render(<App />);
    await testUseModal(modal!);
  });

  it('show/hide modal by id with global API', async () => {
    const hocTestModalId = 'hoc-test-modal';
    register(hocTestModalId, HocTestModal);
    render(<Provider />);
    expect(screen.queryByText('HocTestModal')).not.toBeInTheDocument();

    act(() => {
      show(hocTestModalId);
    });
    expect(screen.queryByText('HocTestModal')).toBeInTheDocument();

    act(() => {
      hide(hocTestModalId);
    });
    expect(screen.queryByText('HocTestModal')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText('HocTestModal')).not.toBeInTheDocument();
    });
  });

  it('show/hide modal by component with global API', async () => {
    render(<Provider />);
    expect(screen.queryByText('HocTestModal')).not.toBeInTheDocument();

    act(() => {
      show(HocTestModal);
    });
    expect(screen.queryByText('HocTestModal')).toBeInTheDocument();

    act(() => {
      hide(HocTestModal);
    });
    expect(screen.queryByText('HocTestModal')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText('HocTestModal')).not.toBeInTheDocument();
    });
  });

  it('hide an invalid id does nothing', () => {
    render(<Provider />);
    expect(() => hide('abc')).not.toThrow();
  });

  it('dispatch invalid action does nothing', () => {
    const s1 = { p1: 'something' };
    const s2 = reducer(s1, { type: 'some-action' } as any);
    expect(s1).toBe(s2);
  });

  it('useModal without context provider throws', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <HocTestModal />
      </ErrorBoundary>,
    );
    expect(screen.queryByText('Something went wrong.')).toBeInTheDocument();
    spy.mockRestore();
  });

  it('invalid modal id shows warning', () => {
    render(<Provider />);
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    act(() => {
      show('invalidid');
    });
    expect(spy).toHaveBeenCalledWith(
      'No modal found for id: invalidid. Please check the id or if it is registered or declared via JSX.',
    );
    spy.mockRestore();
  });

  it('empty initial state', () => {
    const s = reducer(undefined, { type: 'some-action' } as any);
    expect(s).toEqual({});
  });

  it('modal with defaultVisible prop', async () => {
    render(
      <Provider>
        <HocTestModal defaultVisible id="default-visible-modal" />
      </Provider>,
    );

    expect(screen.queryByText('HocTestModal')).toBeInTheDocument();

    act(() => {
      hide('default-visible-modal');
    });

    await waitFor(() => {
      expect(screen.queryByText('HocTestModal')).not.toBeInTheDocument();
    });
  });

  it('unregister removes a modal from registry', async () => {
    const id = 'to-unregister';
    register(id, HocTestModal);
    render(<Provider />);

    act(() => { show(id); });
    expect(screen.queryByText('HocTestModal')).toBeInTheDocument();

    act(() => { hide(id); });
    await waitFor(() => {
      expect(screen.queryByText('HocTestModal')).not.toBeInTheDocument();
    });

    unregister(id);

    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    act(() => { show(id); });
    expect(spy).toHaveBeenCalledWith(
      `No modal found for id: ${id}. Please check the id or if it is registered or declared via JSX.`,
    );
    spy.mockRestore();
  });

  it('remove modal removes it from tree', async () => {
    render(<Provider />);
    act(() => { show(HocTestModal); });
    expect(screen.queryByText('HocTestModal')).toBeInTheDocument();

    act(() => { remove(HocTestModal); });
    expect(screen.queryByText('HocTestModal')).not.toBeInTheDocument();
  });

  it('ModalHolder with registered string id', async () => {
    const handler: Record<string, unknown> = {};
    register('hoc-test-modal', HocTestModal, { name: 'holder-test' });
    render(
      <Provider>
        <ModalHolder modal="hoc-test-modal" handler={handler} name="holder-test" />
      </Provider>,
    );

    act(() => { (handler as { show: (args?: unknown) => void }).show({ name: 'holder-test' }); });
    expect(screen.queryByText('HocTestModal')).toBeInTheDocument();

    act(() => { (handler as { hide: () => void }).hide(); });
    await waitFor(() => {
      expect(screen.queryByText('HocTestModal')).not.toBeInTheDocument();
    });
  });

  it('ModalHolder with component directly', async () => {
    const handler: Record<string, unknown> = {};
    render(
      <Provider>
        <ModalHolder modal={HocTestModal} handler={handler} name="direct-holder" />
      </Provider>,
    );

    act(() => { (handler as { show: (args?: unknown) => void }).show({ name: 'direct-holder' }); });
    expect(screen.queryByText('HocTestModal')).toBeInTheDocument();

    act(() => { (handler as { hide: () => void }).hide(); });
    await waitFor(() => {
      expect(screen.queryByText('HocTestModal')).not.toBeInTheDocument();
    });
  });

  it('ModalHolder throws for unregistered string id', () => {
    const handler = {};
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    render(
      <ErrorBoundary>
        <Provider>
          <ModalHolder modal="nonexistent-id" handler={handler} />
        </Provider>
      </ErrorBoundary>,
    );
    expect(screen.queryByText('Something went wrong.')).toBeInTheDocument();
    spy.mockRestore();
  });

  it('createModalHandler returns an empty object', () => {
    const handler = createModalHandler<typeof HocTestModal>();
    expect(handler).toEqual({});
  });

  it('modal with keepMounted stays in tree after hide', async () => {
    const KeepMountedModal = create(({ visible: _v, onClose }: { visible?: boolean; onClose?: () => void }) => {
      const modal = useModal();
      const doClose = () => {
        modal.resolveHide();
        if (!modal.keepMounted) modal.remove();
      };
      return (
        <div>
          KeepMountedModal
          <button onClick={onClose ?? doClose}>Close</button>
        </div>
      );
    });

    render(
      <Provider>
        <KeepMountedModal keepMounted id="keep-mounted-modal" />
      </Provider>,
    );

    act(() => { show('keep-mounted-modal'); });
    expect(screen.queryByText('KeepMountedModal')).toBeInTheDocument();

    act(() => { hide('keep-mounted-modal'); });

    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByText('KeepMountedModal')).toBeInTheDocument();
  });
});
