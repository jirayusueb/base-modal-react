import { describe, it, expect, beforeEach } from 'vitest';
import {
  getShowCallback,
  createShowCallback,
  deleteShowCallback,
  getHideCallback,
  createHideCallback,
  deleteHideCallback,
  resetCallbacks,
} from '../core/callbacks';
import { getModal, registerModal, isRegistered, resetRegistry, getRegistryEntry } from '../core/registry';

describe('callbacks', () => {
  beforeEach(() => {
    resetCallbacks();
  });

  it('getShowCallback returns undefined for unknown id', () => {
    expect(getShowCallback('unknown')).toBeUndefined();
  });

  it('getHideCallback returns undefined for unknown id', () => {
    expect(getHideCallback('unknown')).toBeUndefined();
  });

  it('createShowCallback returns same callback on duplicate call', () => {
    const cb1 = createShowCallback('test');
    const cb2 = createShowCallback('test');
    expect(cb1).toBe(cb2);
  });

  it('createHideCallback returns same callback on duplicate call', () => {
    const cb1 = createHideCallback('test');
    const cb2 = createHideCallback('test');
    expect(cb1).toBe(cb2);
  });

  it('createShowCallback callback resolves and rejects', async () => {
    const cb = createShowCallback('test');
    cb.resolve('value');
    const result = await cb.promise;
    expect(result).toBe('value');

    const cb2 = createHideCallback('test2');
    cb2.reject(new Error('test error'));
    await expect(cb2.promise).rejects.toThrow('test error');
  });

  it('deleteShowCallback removes callback', () => {
    createShowCallback('test');
    deleteShowCallback('test');
    expect(getShowCallback('test')).toBeUndefined();
  });

  it('deleteHideCallback removes callback', () => {
    createHideCallback('test');
    deleteHideCallback('test');
    expect(getHideCallback('test')).toBeUndefined();
  });
});

describe('registry', () => {
  beforeEach(() => {
    resetRegistry();
  });

  it('getModal returns undefined for unknown id', () => {
    expect(getModal('unknown')).toBeUndefined();
  });

  it('getModal returns component for registered id', () => {
    const comp = () => null;
    registerModal('test', comp);
    expect(getModal('test')).toBe(comp);
  });

  it('isRegistered returns correct status', () => {
    expect(isRegistered('test')).toBe(false);
    registerModal('test', () => null);
    expect(isRegistered('test')).toBe(true);
  });

  it('registerModal updates props on re-register', () => {
    const comp = () => null;
    registerModal('test', comp, { a: 1 });
    registerModal('test', comp, { b: 2 });
    expect(getModal('test')).toBe(comp);
  });

  it('getRegistryEntry returns entry with comp and props', () => {
    const comp = () => null;
    registerModal('test', comp, { name: 'test' });
    const entry = getRegistryEntry('test');
    expect(entry?.comp).toBe(comp);
    expect(entry?.props).toEqual({ name: 'test' });
  });
});
