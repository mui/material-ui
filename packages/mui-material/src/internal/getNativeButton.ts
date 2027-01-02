import type * as React from 'react';
import unwrapRenderElement from './unwrapRenderElement';

/**
 * Resolves Base UI's `nativeButton` for a slot. An explicit value wins. Otherwise a host element
 * decides, from the replacement slot or else the `render` element: only `button` is native.
 * A component or a render callback can render anything, so it gets the default.
 */
export default function getNativeButton(
  nativeButton: boolean | undefined,
  slot: React.ElementType | undefined,
  render: unknown,
  defaultNativeButton: boolean,
) {
  if (nativeButton !== undefined) {
    return nativeButton;
  }
  const type = slot ?? unwrapRenderElement(render)?.type;
  return typeof type === 'string' ? type === 'button' : defaultNativeButton;
}
