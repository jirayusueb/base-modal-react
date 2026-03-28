import type { BaseModalHandler } from '@base-modal-react/core';

export function antdModal(
  modal: BaseModalHandler,
): { visible: boolean; onCancel: () => void; onOk: () => void; afterClose: () => void } {
  return {
    visible: modal.visible,
    onOk: () => modal.hide(),
    onCancel: () => modal.hide(),
    afterClose: () => {
      modal.resolveHide();
      if (!modal.keepMounted) modal.remove();
    },
  };
}

export function antdModalV5(
  modal: BaseModalHandler,
): { open: boolean; onCancel: () => void; onOk: () => void; afterClose: () => void } {
  const { onOk, onCancel, afterClose } = antdModal(modal);
  return {
    open: modal.visible,
    onOk,
    onCancel,
    afterClose,
  };
}

export function antdDrawer(
  modal: BaseModalHandler,
): { visible: boolean; onClose: () => void; afterVisibleChange: (visible: boolean) => void } {
  return {
    visible: modal.visible,
    onClose: () => modal.hide(),
    afterVisibleChange: (v: boolean) => {
      if (!v) {
        modal.resolveHide();
      }
      !v && !modal.keepMounted && modal.remove();
    },
  };
}

export function antdDrawerV5(
  modal: BaseModalHandler,
): { open: boolean; onClose: () => void; afterOpenChange: (visible: boolean) => void } {
  const { onClose, afterVisibleChange: afterOpenChange } = antdDrawer(modal);
  return {
    open: modal.visible,
    onClose,
    afterOpenChange,
  };
}
