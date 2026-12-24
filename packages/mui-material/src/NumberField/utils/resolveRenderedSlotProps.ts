import unwrapRenderElement from '../../internal/unwrapRenderElement';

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
  const element = unwrapRenderElement<{ id?: string | undefined }>(props.render);
  return element ? { ...props, id: element.props.id ?? props.id } : props;
}
