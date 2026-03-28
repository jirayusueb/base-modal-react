import { useCallback, useMemo, type FC } from 'react';
import { getUid } from '../core/id';
import { getRegistryEntry } from '../core/registry';
import { show } from '../api/show';
import { hide } from '../api/hide';

/**
 * Bind props to a modal and attach `show`/`hide` methods to a handler object.
 * @param props.modal - A modal component or string ID of a registered modal
 * @param props.handler - An object that will receive `show` and `hide` methods
 * @param props.restProps - Additional props passed to the modal component
 */
export const ModalHolder: FC<{
  modal: string | FC<Record<string, unknown>>;
  handler: Record<string, unknown>;
  [key: string]: unknown;
}> = ({ modal, handler = {}, ...restProps }) => {
  const mid = useMemo(() => getUid(), []);
  const ModalComp =
    typeof modal === 'string' ? getRegistryEntry(modal)?.comp : modal;

  if (!handler) {
    throw new Error('No handler found in BaseModal.ModalHolder.');
  }
  if (!ModalComp) {
    throw new Error(`No modal found for id: ${modal} in BaseModal.ModalHolder.`);
  }

  const showHandler = useCallback(
    (args: unknown) => show(mid, args as Record<string, unknown>),
    [mid],
  );
  const hideHandler = useCallback(() => hide(mid), [mid]);

  (handler as Record<string, unknown>).show = showHandler;
  (handler as Record<string, unknown>).hide = hideHandler;

  return <ModalComp id={mid} {...restProps} />;
};
