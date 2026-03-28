/** Props injected into modals created with {@link create}. */
export interface BaseModalHocProps {
  /** Unique identifier for the modal instance. */
  id: string;
  /** Whether the modal should be visible on initial mount. */
  defaultVisible?: boolean;
  /** Whether the modal should remain mounted when hidden. */
  keepMounted?: boolean;
}
