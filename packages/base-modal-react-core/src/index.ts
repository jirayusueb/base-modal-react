export type {
  BaseModalHandler,
  BaseModalState,
  BaseModalStore,
  BaseModalAction,
  BaseModalHocProps,
} from './types';

export { Provider } from './context/provider';
export { ModalDef } from './components/modal-def';
export { ModalHolder } from './components/modal-holder';
export { create } from './components/base-modal-hoc';
export { useModal } from './hooks/use-modal';
export { reducer, isMounted } from './core/reducer';
export { show } from './api/show';
export { hide } from './api/hide';
export { remove } from './api/remove';
export { register } from './api/register';
export { unregister } from './api/unregister';
export { getModal } from './core/registry';
export { createModalHandler } from './helpers/create-modal-handler';

import { Provider } from './context/provider';
import { ModalDef } from './components/modal-def';
import { ModalHolder } from './components/modal-holder';
import { create } from './components/base-modal-hoc';
import { useModal } from './hooks/use-modal';
import { reducer } from './core/reducer';
import { show } from './api/show';
import { hide } from './api/hide';
import { remove } from './api/remove';
import { register } from './api/register';
import { getModal } from './core/registry';

const BaseModal = {
  Provider,
  ModalDef,
  ModalHolder,
  create,
  register,
  getModal,
  show,
  hide,
  remove,
  useModal,
  reducer,
};

export default BaseModal;
