import { useEffect, type FC } from 'react';
import { registerModal, unregisterModal } from '../core/registry';

/**
 * Declarative way to register a modal component with an ID.
 * Automatically unregisters on unmount.
 * @param props.id - Unique identifier for the modal
 * @param props.component - The modal component to register
 */
export const ModalDef: FC<{
  id: string;
  component: FC<Record<string, unknown>>;
}> = ({ id, component }) => {
  useEffect(() => {
    registerModal(id, component as FC<{ id: string }>);
    return () => {
      unregisterModal(id);
    };
  }, [id, component]);
  return null;
};
