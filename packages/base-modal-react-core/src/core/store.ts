import { useSyncExternalStore } from 'react';
import { reducer } from './reducer';
import type { BaseModalAction, BaseModalStore } from '../types';

type Listener = () => void;

let state: BaseModalStore = {};
const listeners = new Set<Listener>();
let providerMounted = false;

function emitChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): BaseModalStore {
  return state;
}

export function dispatch(action: BaseModalAction): void {
  if (!providerMounted) {
    throw new Error(
      'No dispatch method detected, did you embed your app with BaseModal.Provider?',
    );
  }
  state = reducer(state, action);
  emitChange();
}

export function useModalStore(): BaseModalStore {
  return useSyncExternalStore(subscribe, getSnapshot);
}

export function setProviderMounted(mounted: boolean): void {
  providerMounted = mounted;
}

export function getStoreSnapshot(): BaseModalStore {
  return state;
}

export function resetStore(): void {
  state = {};
  providerMounted = false;
}
