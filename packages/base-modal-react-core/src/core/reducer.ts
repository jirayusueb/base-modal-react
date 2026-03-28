import type { BaseModalStore, BaseModalAction } from '../types';

const ALREADY_MOUNTED: Record<string, boolean> = {};

export function isMounted(modalId: string): boolean {
  return !!ALREADY_MOUNTED[modalId];
}

export function markMounted(modalId: string): void {
  ALREADY_MOUNTED[modalId] = true;
}

export function markUnmounted(modalId: string): void {
  delete ALREADY_MOUNTED[modalId];
}

export function resetMounted(): void {
  for (const key of Object.keys(ALREADY_MOUNTED)) {
    delete ALREADY_MOUNTED[key];
  }
}

export function reducer(
  state: BaseModalStore = {},
  action: BaseModalAction,
): BaseModalStore {
  switch (action.type) {
    case 'base-modal/show': {
      const { modalId, args } = action.payload;
      return {
        ...state,
        [modalId]: {
          ...state[modalId],
          id: modalId,
          args,
          visible: !!ALREADY_MOUNTED[modalId],
          delayVisible: !ALREADY_MOUNTED[modalId],
        },
      };
    }
    case 'base-modal/hide': {
      const { modalId } = action.payload;
      if (!state[modalId]) return state;
      return {
        ...state,
        [modalId]: {
          ...state[modalId],
          visible: false,
        },
      };
    }
    case 'base-modal/remove': {
      const { modalId } = action.payload;
      const newState = { ...state };
      delete newState[modalId];
      return newState;
    }
    case 'base-modal/set-flags': {
      const { modalId, flags } = action.payload;
      const existing = state[modalId];
      if (!existing) return state;
      return {
        ...state,
        [modalId]: {
          ...existing,
          ...flags,
        },
      };
    }
    default:
      return state;
  }
}
