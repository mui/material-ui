import * as React from 'react';

const REACT_LAZY_TYPE = Symbol.for('react.lazy');

/**
 * Returns the element passed to a `render` prop, or `undefined` for a callback or a non-element.
 * A Server Component can pass the element in a lazy wrapper. Base UI unwraps it in the same way
 * before it renders the element.
 */
export default function unwrapRenderElement<Props>(
  render: unknown,
): React.ReactElement<Props> | undefined {
  if (React.isValidElement<Props>(render)) {
    return render;
  }
  if ((render as { $$typeof?: unknown } | null | undefined)?.$$typeof !== REACT_LAZY_TYPE) {
    return undefined;
  }
  const element = React.Children.toArray(render as React.ReactNode)[0];
  return React.isValidElement<Props>(element) ? element : undefined;
}
