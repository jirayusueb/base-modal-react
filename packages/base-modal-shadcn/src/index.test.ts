import { describe, it, expect, vi } from 'vitest';
import type { BaseModalHandler } from '@base-modal-react/core';
import { shadcnDialog, shadcnSheet } from './index';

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

describe('shadcnDialog', () => {
  it('returns open state from handler', () => {
    const handler = createMockHandler({ visible: true });
    const props = shadcnDialog(handler);
    expect(props.open).toBe(true);
  });

  it('onOpenChange(true) does nothing', () => {
    const handler = createMockHandler();
    const props = shadcnDialog(handler);
    props.onOpenChange(true);
    expect(handler.hide).not.toHaveBeenCalled();
  });

  it('onOpenChange(false) hides, resolves, and removes', () => {
    const handler = createMockHandler();
    const props = shadcnDialog(handler);
    props.onOpenChange(false);
    expect(handler.hide).toHaveBeenCalled();
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).toHaveBeenCalled();
  });

  it('onOpenChange(false) does not remove when keepMounted', () => {
    const handler = createMockHandler({ keepMounted: true });
    const props = shadcnDialog(handler);
    props.onOpenChange(false);
    expect(handler.hide).toHaveBeenCalled();
    expect(handler.resolveHide).toHaveBeenCalled();
    expect(handler.remove).not.toHaveBeenCalled();
  });
});

describe('shadcnSheet', () => {
  it('returns same interface as shadcnDialog', () => {
    const handler = createMockHandler({ visible: true });
    const dialog = shadcnDialog(handler);
    const sheet = shadcnSheet(handler);
    expect(sheet.open).toBe(dialog.open);
    expect(typeof sheet.onOpenChange).toBe('function');
  });
});
