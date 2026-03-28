import { describe, it, expect, vi } from 'vitest';
import type { BaseModalHandler } from '@base-modal-react/core';
import { bootstrapDialog } from './index';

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

describe('bootstrapDialog', () => {
  it('returns show state from handler', () => {
    const handler = createMockHandler({ visible: true });
    const props = bootstrapDialog(handler);
    expect(props.show).toBe(true);
  });

  it('onHide calls hide', () => {
    const handler = createMockHandler();
    const props = bootstrapDialog(handler);
    props.onHide();
    expect(handler.hide).toHaveBeenCalled();
  });

  it('onExited resolves hide and removes modal', () => {
    const handler = createMockHandler();
    const props = bootstrapDialog(handler);
    props.onExited();
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).toHaveBeenCalled();
  });

  it('onExited does not remove when keepMounted', () => {
    const handler = createMockHandler({ keepMounted: true });
    const props = bootstrapDialog(handler);
    props.onExited();
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).not.toHaveBeenCalled();
  });
});
