import type { BaseModalHandler } from '@base-modal-react/core';

export function bootstrapDialog(
  modal: BaseModalHandler,
): { show: boolean; onHide: () => void; onExited: () => void } {
  return {
    show: modal.visible,
    onHide: () => modal.hide(),
    onExited: () => {
      modal.resolveHide();
      !modal.keepMounted && modal.remove();
    },
  };
}
