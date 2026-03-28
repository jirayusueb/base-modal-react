import { describe, it, expect, vi } from 'vitest';
import type { BaseModalHandler } from '@base-modal-react/core';
import { muiDialog, muiDialogV5 } from './index';

function createMockHandler(overrides: Partial<BaseModalHandler> = {}): BaseModalHandler {
  return {
    id: 'test',
    visible: true,
    args: {},
    keepMounted: false,
    show: vi.fn(),
    hide: vi.fn(),
    remove: vi.fn(),
    resolve: vi.fn(),
    reject: vi.fn(),
    resolveHide: vi.fn(),
    ...overrides,
  };
}

describe('muiDialog', () => {
  it('returns open state from handler', () => {
    const handler = createMockHandler({ visible: true });
    const props = muiDialog(handler);
    expect(props.open).toBe(true);
  });

  it('onClose calls hide', () => {
    const handler = createMockHandler();
    const props = muiDialog(handler);
    props.onClose();
    expect(handler.hide).toHaveBeenCalled();
  });

  it('onExited resolves hide and removes modal', () => {
    const handler = createMockHandler();
    const props = muiDialog(handler);
    props.onExited();
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).toHaveBeenCalled();
  });

  it('onExited does not remove when keepMounted', () => {
    const handler = createMockHandler({ keepMounted: true });
    const props = muiDialog(handler);
    props.onExited();
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).not.toHaveBeenCalled();
  });
});

describe('muiDialogV5', () => {
  it('returns open state from handler', () => {
    const handler = createMockHandler({ visible: true });
    const props = muiDialogV5(handler);
    expect(props.open).toBe(true);
  });

  it('onClose calls hide', () => {
    const handler = createMockHandler();
    const props = muiDialogV5(handler);
    props.onClose();
    expect(handler.hide).toHaveBeenCalled();
  });

  it('TransitionProps.onExited resolves hide and removes', () => {
    const handler = createMockHandler();
    const props = muiDialogV5(handler);
    props.TransitionProps.onExited();
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).toHaveBeenCalled();
  });

  it('TransitionProps.onExited does not remove when keepMounted', () => {
    const handler = createMockHandler({ keepMounted: true });
    const props = muiDialogV5(handler);
    props.TransitionProps.onExited();
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).not.toHaveBeenCalled();
  });
});
