import { unregisterModal } from '../core/registry';

/**
 * Unregister a modal by its ID.
 * @param id - The ID of the modal to unregister
 */
export function unregister(id: string): void {
  unregisterModal(id);
}
