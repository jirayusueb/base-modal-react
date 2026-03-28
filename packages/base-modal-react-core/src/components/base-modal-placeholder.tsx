import type { JSX } from 'react';
import { useModalStore } from '../core/store';
import { getRegistryEntry } from '../core/registry';
import { isMounted } from '../core/reducer';

export function BaseModalPlaceholder(): JSX.Element | null {
  const modals = useModalStore();
  const visibleModalIds = Object.keys(modals).filter((id) => !!modals[id]);

  for (const id of visibleModalIds) {
    if (!getRegistryEntry(id) && !isMounted(id)) {
      console.warn(
        `No modal found for id: ${id}. Please check the id or if it is registered or declared via JSX.`,
      );
    }
  }

  const toRender = visibleModalIds
    .filter((id) => !!getRegistryEntry(id))
    .map((id) => {
      const entry = getRegistryEntry(id);
      return entry ? { id, ...entry } : null;
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry != null);

  return (
    <>
      {toRender.map((t) => (
        <t.comp key={t.id} id={t.id} {...t.props} />
      ))}
    </>
  );
}
