import { describe, it, expect } from 'vitest';
import { reducer, resetMounted, markMounted } from './reducer';
import type { BaseModalStore } from '../types';

describe('reducer', () => {
  beforeEach(() => {
    resetMounted();
  });

  it('returns empty state for unknown action', () => {
    const result = reducer(undefined, { type: 'some-unknown-action' } as any);
    expect(result).toEqual({});
    const same = reducer(result, { type: 'another-unknown-action' } as any);
    expect(same).toBe(result);
  });

  it('handles base-modal/show action', () => {
    const result = reducer({}, {
      type: 'base-modal/show',
      payload: { modalId: 'test-modal', args: { name: 'test' } },
    });
    expect(result['test-modal']).toEqual({
      id: 'test-modal',
      args: { name: 'test' },
      visible: false,
      delayVisible: true,
    });
  });

  it('handles base-modal/show for already mounted modal', () => {
    markMounted('test-modal');
    const result = reducer({}, {
      type: 'base-modal/show',
      payload: { modalId: 'test-modal' },
    });
    expect(result['test-modal']?.visible).toBe(true);
    expect(result['test-modal']?.delayVisible).toBe(false);
  });

  it('handles base-modal/hide action', () => {
    const state: BaseModalStore = {
      'test-modal': { id: 'test-modal', visible: true },
    };
    const result = reducer(state, {
      type: 'base-modal/hide',
      payload: { modalId: 'test-modal' },
    });
    expect(result['test-modal']?.visible).toBe(false);
  });

  it('base-modal/hide for non-existent modal returns same state', () => {
    const state: BaseModalStore = {};
    const result = reducer(state, {
      type: 'base-modal/hide',
      payload: { modalId: 'non-existent' },
    });
    expect(result).toBe(state);
  });

  it('handles base-modal/remove action', () => {
    const state: BaseModalStore = {
      'test-modal': { id: 'test-modal', visible: true },
    };
    const result = reducer(state, {
      type: 'base-modal/remove',
      payload: { modalId: 'test-modal' },
    });
    expect(result['test-modal']).toBeUndefined();
  });

  it('handles base-modal/set-flags action', () => {
    const state: BaseModalStore = {
      'test-modal': { id: 'test-modal' },
    };
    const result = reducer(state, {
      type: 'base-modal/set-flags',
      payload: { modalId: 'test-modal', flags: { keepMounted: true } },
    });
    expect(result['test-modal']?.keepMounted).toBe(true);
  });

  it('does not mutate the original state', () => {
    const state: BaseModalStore = {
      'test-modal': { id: 'test-modal', visible: true },
    };
    reducer(state, {
      type: 'base-modal/hide',
      payload: { modalId: 'test-modal' },
    });
    expect(state['test-modal']?.visible).toBe(true);
  });
});
