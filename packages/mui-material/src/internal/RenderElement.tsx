'use client';

import * as React from 'react';
import { useRender } from '@base-ui/react/use-render';

interface RenderElementProps extends React.HTMLAttributes<HTMLElement> {
  internalRender?: useRender.RenderProp<any> | undefined;
  internalRenderState?: object | undefined;
}

/**
 * Renders a Base UI `render` prop in place of a Material slot's element. Pass it through the
 * slot's `component` or `as` prop so the rendered element keeps the slot's styles and context.
 * @ignore - internal component.
 */
const RenderElement = React.forwardRef(function RenderElement(
  props: RenderElementProps,
  ref: React.Ref<HTMLElement>,
) {
  const { internalRender: render, internalRenderState: state, ...other } = props;
  // Give the state to a render callback without passing it to useRender, which would add
  // its flags as data attributes. Base UI already sets them on the parts it owns.
  return useRender({
    render: typeof render === 'function' ? (renderProps) => render(renderProps, state) : render,
    props: other,
    ref,
  });
});

/**
 * Returns the props that make a default Material slot render through `RenderElement`.
 * A replacement slot owns its element, so it gets none.
 */
export function getRenderElementProps<State extends object>(
  elementProp: 'component' | 'as',
  render: useRender.RenderProp<State> | undefined,
  state: State,
  replacementSlot?: React.ElementType,
) {
  if (!render || replacementSlot) {
    return undefined;
  }
  return { [elementProp]: RenderElement, internalRender: render, internalRenderState: state };
}

export default RenderElement;
