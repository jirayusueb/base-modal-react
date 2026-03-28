export interface ModalCallbacks {
  resolve: (args?: unknown) => void;
  reject: (args?: unknown) => void;
  promise: Promise<unknown>;
}

const modalCallbacks: Record<string, ModalCallbacks | undefined> = {};
const hideModalCallbacks: Record<string, ModalCallbacks | undefined> = {};

export function getShowCallback(modalId: string): ModalCallbacks | undefined {
  return modalCallbacks[modalId];
}

export function createShowCallback(modalId: string): ModalCallbacks {
  if (modalCallbacks[modalId]) return modalCallbacks[modalId]!;
  let resolveFn!: (args?: unknown) => void;
  let rejectFn!: (args?: unknown) => void;
  const promise = new Promise<unknown>((resolve, reject) => {
    resolveFn = resolve;
    rejectFn = reject;
  });
  modalCallbacks[modalId] = { resolve: resolveFn, reject: rejectFn, promise };
  return modalCallbacks[modalId]!;
}

export function deleteShowCallback(modalId: string): void {
  delete modalCallbacks[modalId];
}

export function getHideCallback(modalId: string): ModalCallbacks | undefined {
  return hideModalCallbacks[modalId];
}

export function createHideCallback(modalId: string): ModalCallbacks {
  if (hideModalCallbacks[modalId]) return hideModalCallbacks[modalId]!;
  let resolveFn!: (args?: unknown) => void;
  let rejectFn!: (args?: unknown) => void;
  const promise = new Promise<unknown>((resolve, reject) => {
    resolveFn = resolve;
    rejectFn = reject;
  });
  hideModalCallbacks[modalId] = { resolve: resolveFn, reject: rejectFn, promise };
  return hideModalCallbacks[modalId]!;
}

export function deleteHideCallback(modalId: string): void {
  delete hideModalCallbacks[modalId];
}

export function resetCallbacks(): void {
  for (const key of Object.keys(modalCallbacks)) {
    delete modalCallbacks[key];
  }
  for (const key of Object.keys(hideModalCallbacks)) {
    delete hideModalCallbacks[key];
  }
}
