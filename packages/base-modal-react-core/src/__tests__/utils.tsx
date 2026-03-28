import { render, type RenderOptions, type RenderResult } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { Provider } from '../context/provider';

type ProviderRenderOptions = Omit<RenderOptions, 'wrapper'>;

export function renderWithProvider(
  ui: ReactElement,
  options?: ProviderRenderOptions,
): RenderResult {
  return render(ui, {
    wrapper: ({ children }: { children: ReactNode }) => <Provider>{children}</Provider>,
    ...options,
  });
}
