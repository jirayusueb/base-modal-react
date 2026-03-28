import type { ComponentType } from 'react';
import { getModalId } from '../core/id';
import { dispatch } from '../core/store';
import { removeModal as removeModalAction } from '../core/actions';
import { deleteShowCallback, deleteHideCallback } from '../core/callbacks';

/**
 * Remove a modal from the React tree by component or ID.
 * @param modal - A modal component or string ID of a registered modal
 */
export function remove(modal: string | ComponentType): void {
  const modalId = getModalId(modal);
  dispatch(removeModalAction(modalId));
  deleteShowCallback(modalId);
  deleteHideCallback(modalId);
}
