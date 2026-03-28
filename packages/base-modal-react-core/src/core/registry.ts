import type { ComponentType } from 'react';
import type { BaseModalHocProps } from '../types/hoc';

interface RegistryEntry {
  comp: ComponentType<BaseModalHocProps>;
  props?: Record<string, unknown>;
}

const registry: Record<string, RegistryEntry> = {};

export function getModal(modalId: string): ComponentType<BaseModalHocProps> | undefined {
  return registry[modalId]?.comp;
}

export function registerModal(
  modalId: string,
  comp: ComponentType<BaseModalHocProps>,
  props?: Record<string, unknown>,
): void {
  if (!registry[modalId]) {
    registry[modalId] = { comp, props };
  } else {
    registry[modalId]!.props = props;
  }
}

export function unregisterModal(modalId: string): void {
  delete registry[modalId];
}

export function isRegistered(modalId: string): boolean {
  return modalId in registry;
}

export function getRegistryEntry(modalId: string): RegistryEntry | undefined {
  return registry[modalId];
}

export function resetRegistry(): void {
  for (const key of Object.keys(registry)) {
    delete registry[key];
  }
}
