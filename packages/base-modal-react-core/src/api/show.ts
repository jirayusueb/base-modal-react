import type { ComponentType } from 'react';
import { getModalId } from '../core/id';
import { dispatch } from '../core/store';
import { showModal as showModalAction } from '../core/actions';
import { createShowCallback } from '../core/callbacks';
import { isRegistered, registerModal } from '../core/registry';

/**
 * Show a modal imperatively by component.
 * @template T - The type of the resolved promise value
 * @param modal - A modal component
 * @param args - Props to pass to the modal component
 * @returns A promise that resolves when the modal calls `resolve()`
 */
export function show<T>(
  modal: ComponentType<any>,
  args?: Record<string, unknown>,
): Promise<T>;

/**
 * Show a modal imperatively by ID.
 * @template T - The type of the resolved promise value
 * @param modal - The string ID of a registered modal
 * @param args - Props to pass to the modal component
 * @returns A promise that resolves when the modal calls `resolve()`
 */
export function show<T>(
  modal: string,
  args?: Record<string, unknown>,
): Promise<T>;

export function show(
  modal: string | ComponentType,
  args?: Record<string, unknown>,
): Promise<unknown> {
  const modalId = getModalId(modal);
  if (typeof modal !== 'string' && !isRegistered(modalId)) {
    registerModal(modalId, modal as ComponentType<{ id: string }>);
  }

  dispatch(showModalAction(modalId, args));
  const callback = createShowCallback(modalId);
  return callback.promise;
}
