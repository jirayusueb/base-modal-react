/**
 * The handler to manage a modal returned by {@link useModal}.
 * @template T - The type of props passed to the modal
 */
export interface BaseModalHandler<T = Record<string, unknown>> {
  /** Unique identifier for the modal instance. */
  id: string;
  /** Whether the modal is currently visible. */
  visible: boolean;
  /** The args/props most recently passed to {@link show}. */
  args: T | undefined;
  /** Whether the modal should remain mounted when hidden. */
  keepMounted: boolean;
  /** Show the modal, optionally passing new args. Returns a promise that resolves when the modal calls `resolve()`. */
  show: (args?: T) => Promise<unknown>;
  /** Hide the modal. Returns a promise that resolves when the modal calls `resolveHide()`. */
  hide: () => Promise<unknown>;
  /** Remove the modal from the React tree entirely. */
  remove: () => void;
  /** Resolve the promise returned by {@link show}, passing an optional value. */
  resolve: (args?: unknown) => void;
  /** Reject the promise returned by {@link show}, passing an optional reason. */
  reject: (args?: unknown) => void;
  /** Resolve the promise returned by {@link hide}, passing an optional value. */
  resolveHide: (args?: unknown) => void;
}
