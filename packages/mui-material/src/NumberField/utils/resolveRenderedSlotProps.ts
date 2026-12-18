import * as React from 'react';

type RenderElement = React.ReactElement<React.HTMLAttributes<HTMLElement>>;

const REACT_LAZY_TYPE = Symbol.for('react.lazy');

// A Server Component can pass a `render` element in a lazy wrapper.
// Base UI unwraps it in the same way before it renders the element.
function getRenderElement(render: unknown): RenderElement | undefined {
  if (React.isValidElement<React.HTMLAttributes<HTMLElement>>(render)) {
    return render;
  }
  if ((render as { $$typeof?: unknown } | null | undefined)?.$$typeof !== REACT_LAZY_TYPE) {
    return undefined;
  }
  const element = React.Children.toArray(render as React.ReactNode)[0];
  return React.isValidElement<React.HTMLAttributes<HTMLElement>>(element) ? element : undefined;
}

/**
 * Keeps label and ARIA references in sync with the ID on the rendered element.
 * A replacement slot uses the ID from its slot props. Otherwise, `useRender` gives
 * an explicit ID on the JSX element precedence over the slot ID.
 */
export default function resolveRenderedSlotProps<
  Props extends { id?: string | undefined; render?: unknown },
>(props: Props, replacementSlot: React.ElementType | undefined) {
  if (replacementSlot) {
    return { ...props, render: undefined };
  }
  const element = getRenderElement(props.render);
  return element ? { ...props, id: element.props.id ?? props.id } : props;
}
