import type { BaseModalHandler } from '@base-modal-react/core';

export function shadcnDialog(
  modal: BaseModalHandler,
): {
  open: boolean;
  onOpenChange: (open: boolean) => void;
} {
  return {
    open: modal.visible,
    onOpenChange: (open: boolean) => {
      if (!open) {
        modal.hide();
        modal.resolveHide();
        if (!modal.keepMounted) {
          modal.remove();
        }
      }
    },
  };
}

export function shadcnSheet(
  modal: BaseModalHandler,
): {
  open: boolean;
  onOpenChange: (open: boolean) => void;
} {
  return shadcnDialog(modal);
}
