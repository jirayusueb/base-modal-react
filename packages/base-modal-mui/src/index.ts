import type { BaseModalHandler } from '@base-modal-react/core';

export function muiDialog(
  modal: BaseModalHandler,
): { open: boolean; onClose: () => void; onExited: () => void } {
  return {
    open: modal.visible,
    onClose: () => modal.hide(),
    onExited: () => {
      modal.resolveHide();
      !modal.keepMounted && modal.remove();
    },
  };
}

export function muiDialogV5(
  modal: BaseModalHandler,
): { open: boolean; onClose: () => void; TransitionProps: { onExited: () => void } } {
  return {
    open: modal.visible,
    onClose: () => modal.hide(),
    TransitionProps: {
      onExited: () => {
        modal.resolveHide();
        !modal.keepMounted && modal.remove();
      },
    },
  };
}
