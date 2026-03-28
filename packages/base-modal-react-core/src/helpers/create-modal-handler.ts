import { type ComponentType, type ComponentProps } from 'react';
import type { BaseModalHocProps } from '../types';

/**
 * Create a typed modal handler with `show` and `hide` methods.
 * @template T - The modal component type
 * @returns An object with typed `show` and `hide` methods for use with {@link useModal}
 */
export function createModalHandler<T extends ComponentType<any>>(): {
  show: (args?: Omit<ComponentProps<T>, keyof BaseModalHocProps>) => Promise<unknown>;
  hide: () => void;
} {
  return Object.create(null);
}
