import type { ComponentType } from 'react';
import { registerModal } from '../core/registry';

/**
 * Register a modal component with an ID.
 * @template T - The component type
 * @param id - Unique identifier for the modal
 * @param comp - The modal component to register
 * @param props - Optional default props to pass to the modal
 */
export function register<T extends ComponentType<any>>(
  id: string,
  comp: T,
  props?: Record<string, unknown>,
): void {
  registerModal(id, comp as ComponentType<{ id: string }>, props);
}
