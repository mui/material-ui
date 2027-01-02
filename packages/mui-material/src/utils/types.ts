import type { SxProps } from '@mui/system';
import type { BaseUIEvent } from '@base-ui/react/types';
import type { SlotComponentProps } from '@mui/utils/types';
import type { Theme } from '../styles';

export type {
  EventHandlers,
  WithOptionalOwnerState,
  SlotComponentProps,
  SlotComponentPropsWithSlotState,
  // Augment `DataAttributesOverrides` to opt in to typed `data-*` attributes on slot props.
  DataAttributesOverrides,
  WithDataAttributes,
} from '@mui/utils/types';

export type SlotCommonProps = {
  component?: React.ElementType | undefined;
  sx?: SxProps<Theme> | undefined;
};

export type SlotProps<
  TSlotComponent extends React.ElementType,
  TOverrides,
  TOwnerState,
> = SlotComponentProps<TSlotComponent, SlotCommonProps & TOverrides, TOwnerState>;

/**
 * Use the keys of `Slots` to make sure that K contains all of the keys
 *
 * @example CreateSlotsAndSlotProps<{ root: React.ElementType, decorator: React.ElementType }, { root: ..., decorator: ... }>
 */
export type CreateSlotsAndSlotProps<Slots, K extends Record<keyof Slots, any>> = {
  /**
   * The components used for each slot inside.
   * @default {}
   */
  slots?: Partial<Slots> | undefined;
  /**
   * The props used for each slot inside.
   * @default {}
   */
  slotProps?:
    | {
        [P in keyof K]?: K[P];
      }
    | undefined;
};

type CancellableHandler<Handler> =
  Handler extends React.EventHandler<infer Event>
    ? React.EventHandler<BaseUIEvent<Event>>
    : Handler;

/**
 * Types the event handlers of props that are merged with a Base UI part's own handlers.
 * Their events have `preventBaseUIHandler()`, as in the Base UI part props.
 */
export type WithCancellableEvents<Props> = {
  [Key in keyof Props]: Key extends `on${string}` ? CancellableHandler<Props[Key]> : Props[Key];
};
