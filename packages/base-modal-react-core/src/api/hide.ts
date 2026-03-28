import type { ComponentType } from 'react';
import { getModalId } from '../core/id';
import { dispatch } from '../core/store';
import { hideModal as hideModalAction } from '../core/actions';
import { deleteShowCallback, createHideCallback } from '../core/callbacks';

/**
 * Hide a modal by component or ID.
 * @template T - The type of the resolved promise value
 * @param modal - A modal component or string ID of a registered modal
 * @returns A promise that resolves when the modal calls `resolveHide()`
 */
export function hide<T>(modal: string | ComponentType): Promise<T>;

export function hide(modal: string | ComponentType): Promise<unknown> {
  const modalId = getModalId(modal);
  dispatch(hideModalAction(modalId));
  deleteShowCallback(modalId);
  const callback = createHideCallback(modalId);
  return callback.promise;
}
