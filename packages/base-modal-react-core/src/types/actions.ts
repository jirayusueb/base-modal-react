/** Discriminated union of actions dispatched to the modal store. */
export type BaseModalAction =
  | { type: 'base-modal/show'; payload: { modalId: string; args?: Record<string, unknown> } }
  | { type: 'base-modal/hide'; payload: { modalId: string } }
  | { type: 'base-modal/remove'; payload: { modalId: string } }
  | { type: 'base-modal/set-flags'; payload: { modalId: string; flags: Record<string, unknown> } };
