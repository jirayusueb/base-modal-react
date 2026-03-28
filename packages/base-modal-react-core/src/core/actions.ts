import type { BaseModalAction } from '../types/actions';

export function showModal(modalId: string, args?: Record<string, unknown>): BaseModalAction {
  return {
    type: 'base-modal/show',
    payload: { modalId, args },
  };
}

export function hideModal(modalId: string): BaseModalAction {
  return {
    type: 'base-modal/hide',
    payload: { modalId },
  };
}

export function removeModal(modalId: string): BaseModalAction {
  return {
    type: 'base-modal/remove',
    payload: { modalId },
  };
}

export function setModalFlags(
  modalId: string,
  flags: Record<string, unknown>,
): BaseModalAction {
  return {
    type: 'base-modal/set-flags',
    payload: { modalId, flags },
  };
}
