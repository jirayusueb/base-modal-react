import { describe, it, expect, vi } from 'vitest';
import type { BaseModalHandler } from '@base-modal-react/core';
import { antdModal, antdModalV5, antdDrawer, antdDrawerV5 } from './index';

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

describe('antdModal', () => {
  it('returns visible state from handler', () => {
    const handler = createMockHandler({ visible: true });
    const props = antdModal(handler);
    expect(props.visible).toBe(true);
  });

  it('onOk calls hide', () => {
    const handler = createMockHandler();
    const props = antdModal(handler);
    props.onOk();
    expect(handler.hide).toHaveBeenCalled();
  });

  it('onCancel calls hide', () => {
    const handler = createMockHandler();
    const props = antdModal(handler);
    props.onCancel();
    expect(handler.hide).toHaveBeenCalled();
  });

  it('afterClose resolves hide and removes modal', () => {
    const handler = createMockHandler();
    const props = antdModal(handler);
    props.afterClose();
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).toHaveBeenCalled();
  });

  it('afterClose does not remove when keepMounted', () => {
    const handler = createMockHandler({ keepMounted: true });
    const props = antdModal(handler);
    props.afterClose();
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).not.toHaveBeenCalled();
  });
});

describe('antdModalV5', () => {
  it('returns open instead of visible', () => {
    const handler = createMockHandler({ visible: true });
    const props = antdModalV5(handler);
    expect(props.open).toBe(true);
    expect((props as Record<string, unknown>).visible).toBeUndefined();
  });

  it('onOk calls hide', () => {
    const handler = createMockHandler();
    const props = antdModalV5(handler);
    props.onOk();
    expect(handler.hide).toHaveBeenCalled();
  });

  it('afterClose resolves hide and removes', () => {
    const handler = createMockHandler();
    const props = antdModalV5(handler);
    props.afterClose();
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).toHaveBeenCalled();
  });
});

describe('antdDrawer', () => {
  it('returns visible state from handler', () => {
    const handler = createMockHandler({ visible: true });
    const props = antdDrawer(handler);
    expect(props.visible).toBe(true);
  });

  it('onClose calls hide', () => {
    const handler = createMockHandler();
    const props = antdDrawer(handler);
    props.onClose();
    expect(handler.hide).toHaveBeenCalled();
  });

  it('afterVisibleChange(false) resolves hide and removes', () => {
    const handler = createMockHandler();
    const props = antdDrawer(handler);
    props.afterVisibleChange(false);
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).toHaveBeenCalled();
  });

  it('afterVisibleChange(true) does not remove', () => {
    const handler = createMockHandler();
    const props = antdDrawer(handler);
    props.afterVisibleChange(true);
    expect(handler.resolveHide).not.toHaveBeenCalled();
    expect(handler.remove).not.toHaveBeenCalled();
  });

  it('afterVisibleChange(false) does not remove when keepMounted', () => {
    const handler = createMockHandler({ keepMounted: true });
    const props = antdDrawer(handler);
    props.afterVisibleChange(false);
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).not.toHaveBeenCalled();
  });
});

describe('antdDrawerV5', () => {
  it('returns open instead of visible', () => {
    const handler = createMockHandler({ visible: true });
    const props = antdDrawerV5(handler);
    expect(props.open).toBe(true);
  });

  it('onClose calls hide', () => {
    const handler = createMockHandler();
    const props = antdDrawerV5(handler);
    props.onClose();
    expect(handler.hide).toHaveBeenCalled();
  });

  it('afterOpenChange(false) resolves hide and removes', () => {
    const handler = createMockHandler();
    const props = antdDrawerV5(handler);
    props.afterOpenChange(false);
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).toHaveBeenCalled();
  });
});
