/** State of a single modal instance. */
export interface BaseModalState {
  /** Unique identifier for the modal. */
  id: string;
  /** Args/props passed to the modal. */
  args?: Record<string, unknown>;
  /** Whether the modal is currently visible. */
  visible?: boolean;
  /** Whether visibility should be delayed (used internally). */
  delayVisible?: boolean;
  /** Whether the modal should remain mounted when hidden. */
  keepMounted?: boolean;
}

/** Global store mapping modal IDs to their state. */
export interface BaseModalStore {
  [key: string]: BaseModalState;
}
