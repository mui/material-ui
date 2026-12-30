import resolveComponentProps from '@mui/utils/resolveComponentProps';
import warnUnsupportedComponentProp from './warnUnsupportedComponentProp';

/**
 * Drops `component` from every `slotProps` entry. Components built on Base UI customize the
 * element with `render`, but `useSlot` still honors a `component` passed from JavaScript.
 * In development, `componentName` tells which component logs the error about it.
 */
export default function omitComponentFromSlotProps<SlotProps extends object>(
  slotProps: SlotProps | undefined,
  componentName: string,
): SlotProps | undefined {
  return (
    slotProps &&
    (Object.fromEntries(
      Object.entries(slotProps).map(([name, slotProp]) => [
        name,
        (ownerState: object) => {
          const props = resolveComponentProps(slotProp, ownerState);
          warnUnsupportedComponentProp(componentName, props, name);
          return { ...props, component: undefined };
        },
      ]),
    ) as SlotProps)
  );
}
