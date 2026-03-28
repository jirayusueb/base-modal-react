import type { ComponentType } from 'react';

const symModalId = Symbol('BaseModalId');
let uidSeed = 0;

export function getUid(): string {
  return `_base_modal_${uidSeed++}`;
}

export function getModalId(modal: string | ComponentType): string {
  if (typeof modal === 'string') return modal;
  const id = (modal as unknown as Record<symbol, string | undefined>)[symModalId];
  if (!id) {
    const newId = getUid();
    (modal as unknown as Record<symbol, string>)[symModalId] = newId;
    return newId;
  }
  return id;
}

export function resetUidSeed(): void {
  uidSeed = 0;
}
