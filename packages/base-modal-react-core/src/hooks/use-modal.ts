import { type ComponentType, type ComponentProps } from 'react';
import { useContext, useEffect, useCallback, useMemo } from 'react';
import { BaseModalIdContext } from '../context/base-modal-id-context';
import { useModalStore } from '../core/store';
import { getModalId } from '../core/id';
import {
  registerModal,
  isRegistered as checkRegistered,
} from '../core/registry';
import {
  createShowCallback,
  deleteShowCallback,
  getHideCallback,
  createHideCallback,
  deleteHideCallback,
} from '../core/callbacks';
import { show } from '../api/show';
import { hide } from '../api/hide';
import { remove } from '../api/remove';
import type { BaseModalHandler } from '../types';

type BaseModalArgs<T> = T extends ComponentType<any>
  ? Omit<ComponentProps<T>, 'id'>
  : Record<string, unknown>;

/**
 * Hook to get a modal handler. When called inside a modal created with {@link create},
 * returns the handler for the current modal. When called outside, takes a component or ID.
 * @returns A {@link BaseModalHandler} for managing the modal.
 */
export function useModal(): BaseModalHandler;

/**
 * Hook to get a modal handler by string ID.
 * @param modal - The string ID of a registered modal
 * @param args - Optional default args to pass when registering
 * @returns A {@link BaseModalHandler} for managing the modal.
 */
export function useModal(
  modal: string,
  args?: Record<string, unknown>,
): BaseModalHandler;

/**
 * Hook to get a typed modal handler by component.
 * @template C - The component type
 * @template P - The props type derived from the component
 * @param modal - The modal component
 * @param args - Optional default args to pass when registering
 * @returns A {@link BaseModalHandler} with a typed `show` method.
 */
export function useModal<
  C extends ComponentType<any>,
  P extends Partial<BaseModalArgs<C>>,
>(modal: C, args?: P): Omit<BaseModalHandler, 'show'> & { show: (args?: P) => Promise<unknown> };

export function useModal(
  modal?: string | ComponentType,
  args?: Record<string, unknown>,
): BaseModalHandler {
  const store = useModalStore();
  const contextModalId = useContext(BaseModalIdContext);
  let modalId: string | null = null;
  const isUseComponent = modal != null && typeof modal !== 'string';

  if (!modal) {
    modalId = contextModalId;
  } else {
    modalId = getModalId(modal);
  }

  if (!modalId) {
    throw new Error('No modal id found in BaseModal.useModal.');
  }

  const mid = modalId;

  useEffect(() => {
    if (isUseComponent && !checkRegistered(mid)) {
      registerModal(mid, modal as ComponentType<{ id: string }>, args);
    }
  }, [isUseComponent, mid, modal, args]);

  const modalInfo = store[mid];

  const showCallback = useCallback(
    (showArgs?: Record<string, unknown>) => show(mid, showArgs),
    [mid],
  );
  const hideCallback = useCallback(() => hide(mid), [mid]);
  const removeCallback = useCallback(() => remove(mid), [mid]);
  const resolveCallback = useCallback(
    (resolveArgs?: unknown) => {
      const cb = createShowCallback(mid);
      cb.resolve(resolveArgs);
      deleteShowCallback(mid);
    },
    [mid],
  );
  const rejectCallback = useCallback(
    (rejectArgs?: unknown) => {
      const cb = createShowCallback(mid);
      cb.reject(rejectArgs);
      deleteShowCallback(mid);
    },
    [mid],
  );
  const resolveHide = useCallback(
    (resolveArgs?: unknown) => {
      const cb = getHideCallback(mid) ?? createHideCallback(mid);
      cb.resolve(resolveArgs);
      deleteHideCallback(mid);
    },
    [mid],
  );

  return useMemo(
    () => ({
      id: mid,
      args: modalInfo?.args,
      visible: !!modalInfo?.visible,
      keepMounted: !!modalInfo?.keepMounted,
      show: showCallback,
      hide: hideCallback,
      remove: removeCallback,
      resolve: resolveCallback,
      reject: rejectCallback,
      resolveHide,
    }),
    [
      mid,
      modalInfo?.args,
      modalInfo?.visible,
      modalInfo?.keepMounted,
      showCallback,
      hideCallback,
      removeCallback,
      resolveCallback,
      rejectCallback,
      resolveHide,
    ],
  );
}
