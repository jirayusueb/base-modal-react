import { useEffect, type ComponentType, type FC } from 'react';
import { BaseModalIdContext } from '../context/base-modal-id-context';
import { useModal } from '../hooks/use-modal';
import { useModalStore, dispatch } from '../core/store';
import { markMounted, markUnmounted } from '../core/reducer';
import { setModalFlags } from '../core/actions';
import type { BaseModalHocProps } from '../types';

/**
 * Create a modal component from a regular component.
 * The wrapped component will receive an `id` prop and can use {@link useModal} internally.
 * @template P - The props type of the original component (excluding {@link BaseModalHocProps})
 * @param Comp - The component to wrap as a modal
 * @returns A new component that can be shown/hidden via the BaseModal API.
 */
export function create<P extends Record<string, unknown>>(
  Comp: ComponentType<P & BaseModalHocProps>,
): FC<P & BaseModalHocProps> {
  const HocWrapper: FC<P & BaseModalHocProps> = ({
    defaultVisible,
    keepMounted,
    id,
    ...props
  }) => {
    const { args, show } = useModal(id);
    const modals = useModalStore();
    const shouldMount = !!modals[id];

    useEffect(() => {
      if (defaultVisible) {
        show();
      }
      markMounted(id);
      return () => {
        markUnmounted(id);
      };
    }, [id, show, defaultVisible]);

    useEffect(() => {
      if (keepMounted) {
        dispatch(setModalFlags(id, { keepMounted: true }));
      }
    }, [id, keepMounted]);

    const delayVisible = modals[id]?.delayVisible;
    useEffect(() => {
      if (delayVisible) {
        show(args);
      }
    }, [delayVisible, args, show]);

    if (!shouldMount) return null;

    return (
      <BaseModalIdContext.Provider value={id}>
        <Comp {...(props as unknown as P)} id={id} {...args} />
      </BaseModalIdContext.Provider>
    );
  };

  HocWrapper.displayName = `BaseModal(${Comp.displayName || Comp.name || 'Anonymous'})`;
  return HocWrapper;
}
