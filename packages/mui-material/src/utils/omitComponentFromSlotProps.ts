import resolveComponentProps from '@mui/utils/resolveComponentProps';

/**
 * Drops `component` from every `slotProps` entry. Components built on Base UI customize the
 * element with `render`, but `useSlot` still honors a `component` passed from JavaScript.
 */
export default function omitComponentFromSlotProps<SlotProps extends object>(
  slotProps: SlotProps | undefined,
): SlotProps | undefined {
  return (
    slotProps &&
    (Object.fromEntries(
      Object.entries(slotProps).map(([name, slotProp]) => [
        name,
        (ownerState: object) => ({
          ...resolveComponentProps(slotProp, ownerState),
          component: undefined,
        }),
      ]),
    ) as SlotProps)
  );
}
