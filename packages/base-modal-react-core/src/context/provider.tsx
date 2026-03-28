import { useEffect, type FC, type ReactNode } from 'react';
import { setProviderMounted } from '../core/store';
import { BaseModalPlaceholder } from '../components/base-modal-placeholder';

/**
 * Context provider that enables BaseModal for the component tree.
 * Must wrap your application for modals to work.
 * @param props.children - Child components
 */
export const Provider: FC<{
  children?: ReactNode;
  dispatch?: (...args: unknown[]) => unknown;
  modals?: Record<string, unknown>;
}> = ({ children }) => {
  useEffect(() => {
    setProviderMounted(true);
    return () => {
      setProviderMounted(false);
    };
  }, []);

  setProviderMounted(true);

  return (
    <>
      {children}
      <BaseModalPlaceholder />
    </>
  );
};
