import type * as React from 'react';

/** Whether React renders something for the node. `0` counts, an empty string and booleans don't. */
export default function isRenderableNode(node: React.ReactNode) {
  return node != null && typeof node !== 'boolean' && node !== '';
}
