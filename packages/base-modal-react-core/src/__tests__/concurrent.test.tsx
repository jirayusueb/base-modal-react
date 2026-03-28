import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import React, { StrictMode, Suspense, useState, useEffect } from 'react';
import { render, screen, waitFor, act, cleanup } from '@testing-library/react';
import {
  useModal,
  Provider,
  ModalDef,
  create,
  show,
  hide,
  remove,
  register,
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

afterEach(() => {
  vi.useRealTimers();
});

const SimpleModal = create(() => {
  const modal = useModal();
  return (
    <div>
      SimpleModal {modal.visible ? 'open' : 'closed'}
      <button onClick={() => modal.remove()}>Remove</button>
    </div>
  );
});

describe('Concurrent rendering', () => {
  it('show/hide/remove lifecycle under StrictMode', () => {
    render(
      <StrictMode>
        <Provider>
          <SimpleModal id="strict-lifecycle" />
        </Provider>
      </StrictMode>,
    );

    expect(screen.queryByText('SimpleModal')).not.toBeInTheDocument();

    act(() => { show('strict-lifecycle'); });
    expect(screen.getByText(/SimpleModal open/)).toBeInTheDocument();

    act(() => { hide('strict-lifecycle'); });
    expect(screen.getByText(/SimpleModal closed/)).toBeInTheDocument();

    act(() => { remove('strict-lifecycle'); });
    expect(screen.queryByText('SimpleModal')).not.toBeInTheDocument();
  });

  it('multiple show/hide/remove cycles under StrictMode', () => {
    render(
      <StrictMode>
        <Provider>
          <SimpleModal id="multi-cycle" />
        </Provider>
      </StrictMode>,
    );

    for (let i = 0; i < 3; i++) {
      act(() => { show('multi-cycle'); });
      expect(screen.getByText(/SimpleModal open/)).toBeInTheDocument();

      act(() => { hide('multi-cycle'); });
      act(() => { remove('multi-cycle'); });
      expect(screen.queryByText('SimpleModal')).not.toBeInTheDocument();
    }
  });

  it('useSyncExternalStore snapshot consistency under StrictMode', () => {
    let storeSnapshot: unknown;
    const SnapshotChecker = () => {
      const modal = useModal('snapshot-modal');
      storeSnapshot = modal;
      return <div>snapshot-checker</div>;
    };

    render(
      <StrictMode>
        <Provider>
          <SnapshotChecker />
        </Provider>
      </StrictMode>,
    );

    expect(storeSnapshot).toBeDefined();
    expect(typeof storeSnapshot).toBe('object');
  });

  it('rapid show/hide/remove under StrictMode does not leak state', () => {
    render(
      <StrictMode>
        <Provider>
          <SimpleModal id="rapid-modal" />
        </Provider>
      </StrictMode>,
    );

    act(() => {
      show('rapid-modal');
      hide('rapid-modal');
      remove('rapid-modal');
      show('rapid-modal');
      hide('rapid-modal');
      remove('rapid-modal');
      show('rapid-modal');
    });

    expect(screen.getByText(/SimpleModal open/)).toBeInTheDocument();

    act(() => {
      hide('rapid-modal');
      remove('rapid-modal');
    });
    expect(screen.queryByText('SimpleModal')).not.toBeInTheDocument();
  });

  it('Suspense boundary does not interfere with modal rendering', () => {
    render(
      <StrictMode>
        <Provider>
          <Suspense fallback={<div>Loading...</div>}>
            <SimpleModal id="suspense-modal" />
          </Suspense>
        </Provider>
      </StrictMode>,
    );

    expect(screen.queryByText('SimpleModal')).not.toBeInTheDocument();
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();

    act(() => { show('suspense-modal'); });
    expect(screen.getByText(/SimpleModal open/)).toBeInTheDocument();

    act(() => { hide('suspense-modal'); });
    act(() => { remove('suspense-modal'); });
    expect(screen.queryByText('SimpleModal')).not.toBeInTheDocument();
  });

  it('modal with async Suspense content under StrictMode', async () => {
    const DelayedContent = () => {
      const [ready, setReady] = useState(false);

      useEffect(() => {
        const timer = setTimeout(() => setReady(true), 10);
        return () => clearTimeout(timer);
      }, []);

      if (!ready) {
        return <div>Loading content...</div>;
      }
      return <div>Loaded content</div>;
    };

    const SuspenseModal = create(() => {
      const modal = useModal();
      return (
        <div>
          <div>SuspenseModal {modal.visible ? 'open' : 'closed'}</div>
          <Suspense fallback={<div>Suspending...</div>}>
            <DelayedContent />
          </Suspense>
        </div>
      );
    });

    render(
      <StrictMode>
        <Provider>
          <SuspenseModal id="inner-suspense" />
        </Provider>
      </StrictMode>,
    );

    act(() => { show('inner-suspense'); });

    await waitFor(() => {
      expect(screen.queryByText('Loaded content')).toBeInTheDocument();
    });
    expect(screen.getByText(/SuspenseModal open/)).toBeInTheDocument();

    act(() => { hide('inner-suspense'); });
    act(() => { remove('inner-suspense'); });
    expect(screen.queryByText('SuspenseModal')).not.toBeInTheDocument();
  });

  it('registered modals work under StrictMode + Suspense', () => {
    register('registered-strict', SimpleModal);
    render(
      <StrictMode>
        <Provider>
          <Suspense fallback={<div>Loading...</div>}>
            <div>App content</div>
          </Suspense>
        </Provider>
      </StrictMode>,
    );

    act(() => { show('registered-strict'); });
    expect(screen.getByText(/SimpleModal open/)).toBeInTheDocument();

    act(() => { hide('registered-strict'); });
    act(() => { remove('registered-strict'); });
    expect(screen.queryByText('SimpleModal')).not.toBeInTheDocument();
  });

  it('ModalDef with StrictMode + Suspense', () => {
    render(
      <StrictMode>
        <Provider>
          <Suspense fallback={<div>Loading...</div>}>
            <ModalDef id="modaldef-strict" component={SimpleModal} />
          </Suspense>
        </Provider>
      </StrictMode>,
    );

    act(() => { show('modaldef-strict'); });
    expect(screen.getByText(/SimpleModal open/)).toBeInTheDocument();

    act(() => { hide('modaldef-strict'); });
    act(() => { remove('modaldef-strict'); });
    expect(screen.queryByText('SimpleModal')).not.toBeInTheDocument();
  });

  it('concurrent state reads via useSyncExternalStore are consistent', () => {
    const ModalA = create(() => {
      const modal = useModal();
      return <div>ModalA {modal.visible ? 'visible' : 'hidden'}</div>;
    });
    const ModalB = create(() => {
      const modal = useModal();
      return <div>ModalB {modal.visible ? 'visible' : 'hidden'}</div>;
    });

    render(
      <StrictMode>
        <Provider>
          <ModalA id="concurrent-a" />
          <ModalB id="concurrent-b" />
        </Provider>
      </StrictMode>,
    );

    act(() => {
      show('concurrent-a');
      show('concurrent-b');
    });

    expect(screen.getByText('ModalA visible')).toBeInTheDocument();
    expect(screen.getByText('ModalB visible')).toBeInTheDocument();

    act(() => {
      hide('concurrent-a');
      hide('concurrent-b');
    });

    expect(screen.getByText('ModalA hidden')).toBeInTheDocument();
    expect(screen.getByText('ModalB hidden')).toBeInTheDocument();
  });

  it('useSyncExternalStore does not cause tearing between concurrent reads', () => {
    let renderCount = 0;
    const Tracker = create(() => {
      const modal = useModal();
      renderCount++;
      return <div data-testid="tracker">{modal.visible ? 'v' : 'h'}</div>;
    });

    render(
      <StrictMode>
        <Provider>
          <Tracker id="tear-tracker" />
        </Provider>
      </StrictMode>,
    );

    const initialCount = renderCount;

    act(() => { show('tear-tracker'); });
    const afterShowCount = renderCount;
    expect(afterShowCount).toBeGreaterThan(initialCount);
    expect(screen.getByTestId('tracker')).toHaveTextContent('v');

    act(() => { hide('tear-tracker'); });
    expect(screen.getByTestId('tracker')).toHaveTextContent('h');

    const finalCount = renderCount;
    expect(finalCount).toBeGreaterThanOrEqual(afterShowCount);
  });

  it('multiple Provider mounts/unmounts under StrictMode', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { unmount } = render(
      <StrictMode>
        <Provider>
          <SimpleModal id="remount-test" />
        </Provider>
      </StrictMode>,
    );

    act(() => { show('remount-test'); });
    expect(screen.getByText(/SimpleModal open/)).toBeInTheDocument();

    unmount();

    render(
      <StrictMode>
        <Provider>
          <SimpleModal id="remount-test" />
        </Provider>
      </StrictMode>,
    );

    expect(screen.queryByText('SimpleModal')).not.toBeInTheDocument();

    act(() => { show('remount-test'); });
    expect(screen.getByText(/SimpleModal open/)).toBeInTheDocument();
    warnSpy.mockRestore();
  });
});
