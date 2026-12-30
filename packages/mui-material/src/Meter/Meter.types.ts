import type * as React from 'react';
import type { Meter as BaseMeter } from '@base-ui/react/meter';
import type { OverridableStringUnion } from '@mui/types';
import type { SxProps, Theme } from '../styles';
import type { CreateSlotsAndSlotProps, SlotComponentProps } from '../utils/types';
import type { MeterClasses } from './meterClasses';

type RootProps = BaseMeter.Root.Props;

// Meter's own props and slots set the content of these slots.
type OwnedContentProps = { children?: undefined };
type MeterPartSlotProps<Element extends React.ElementType, Overrides> = SlotComponentProps<
  Element,
  // A slot's own `color` would recolor only that slot, and `ownerState.color` wouldn't match it.
  // Without `apply`, a function also matches the object form, and its return value isn't checked.
  Overrides &
    Partial<Record<'apply' | 'color' | 'component', undefined>> & {
      sx?: SxProps<Theme> | undefined;
    },
  MeterOwnerState
>;

export interface MeterSlots {
  /**
   * The component that renders the root.
   * @default 'div'
   */
  root: React.ElementType;
  /**
   * The component that renders the label.
   * @default 'span'
   */
  label: React.ElementType;
  /**
   * The component that renders the value text.
   * @default 'span'
   */
  value: React.ElementType;
  /**
   * The component that renders the track, which represents the whole range.
   * @default 'div'
   */
  track: React.ElementType;
  /**
   * The component that renders the indicator, which fills the track up to the value.
   * @default 'div'
   */
  indicator: React.ElementType;
}

export interface MeterPropsColorOverrides {}

export interface MeterRootSlotPropsOverrides {}
export interface MeterLabelSlotPropsOverrides {}
export interface MeterValueSlotPropsOverrides {}
export interface MeterTrackSlotPropsOverrides {}
export interface MeterIndicatorSlotPropsOverrides {}

export type MeterSlotsAndSlotProps = CreateSlotsAndSlotProps<
  MeterSlots,
  {
    /**
     * Props forwarded to the root slot.
     * Use the `render` prop of the component to change the root element.
     */
    root: MeterPartSlotProps<'div', MeterRootSlotPropsOverrides & OwnedContentProps>;
    /**
     * Props forwarded to the label slot.
     * Use `render` to change the element while preserving Material styling.
     */
    label: MeterPartSlotProps<
      'span',
      MeterLabelSlotPropsOverrides & OwnedContentProps & Pick<BaseMeter.Label.Props, 'render'>
    >;
    /**
     * Props forwarded to the value slot.
     * Use `render` to change the element while preserving Material styling.
     * Use the `renderValue` prop of the component to change the text.
     */
    value: MeterPartSlotProps<
      'span',
      MeterValueSlotPropsOverrides & OwnedContentProps & Pick<BaseMeter.Value.Props, 'render'>
    >;
    /**
     * Props forwarded to the track slot.
     * Use `render` to change the element while preserving Material styling.
     */
    track: MeterPartSlotProps<
      'div',
      MeterTrackSlotPropsOverrides & OwnedContentProps & Pick<BaseMeter.Track.Props, 'render'>
    >;
    /**
     * Props forwarded to the indicator slot.
     * Use `render` to change the element while preserving Material styling.
     */
    indicator: MeterPartSlotProps<
      'div',
      MeterIndicatorSlotPropsOverrides & Pick<BaseMeter.Indicator.Props, 'render'>
    >;
  }
>;

export interface MeterProps
  extends
    Omit<
      React.HTMLAttributes<HTMLDivElement>,
      'children' | 'color' | 'defaultChecked' | 'defaultValue'
    >,
    MeterSlotsAndSlotProps {
  /**
   * The accessible name of the meter, used in place of the visible `label`.
   * `aria-labelledby` takes precedence.
   */
  'aria-label'?: string | undefined;
  /**
   * The ID of an element that names the meter.
   * It takes precedence over `label` and `aria-label`.
   */
  'aria-labelledby'?: string | undefined;
  /**
   * The text that screen readers announce for the value.
   * It takes precedence over `getAriaValueText`.
   */
  'aria-valuetext'?: string | undefined;
  /**
   * Override or extend the styles applied to the component.
   */
  classes?: Partial<MeterClasses> | undefined;
  /**
   * The color of the component.
   * It supports both default and custom theme colors, which can be added as shown in the
   * [palette customization guide](https://mui.com/material-ui/customization/palette/#custom-colors).
   * @default 'primary'
   */
  color?:
    | OverridableStringUnion<
        'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning' | 'inherit',
        MeterPropsColorOverrides
      >
    | undefined;
  /**
   * The [`Intl.NumberFormat` options](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat#options) used to format the value.
   * If omitted, the value is formatted as a percentage of the range.
   */
  format?: RootProps['format'] | undefined;
  /**
   * Returns the text that screen readers announce for the value.
   * If omitted, they announce the formatted value.
   *
   * @param {string} formattedValue The formatted value.
   * @param {number} value The `value` prop, which can be outside the range.
   * @returns {string} The text to announce.
   */
  getAriaValueText?: RootProps['getAriaValueText'] | undefined;
  /**
   * The label content. It also names the meter for screen readers.
   */
  label?: React.ReactNode | undefined;
  /**
   * The locale or locales used to format the value.
   * Defaults to the runtime's locale. Without this prop, server rendering uses `en-US` until hydration.
   *
   * See [Intl.NumberFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat).
   */
  locale?: RootProps['locale'] | undefined;
  /**
   * The maximum value.
   * @default 100
   */
  max?: RootProps['max'] | undefined;
  /**
   * The minimum value.
   * @default 0
   */
  min?: RootProps['min'] | undefined;
  /**
   * Replaces the root element while preserving its styles and behavior.
   * Pass an element or a `(props, state) => element` callback.
   * Spread the supplied props and ref onto the root element.
   */
  render?: RootProps['render'] | undefined;
  /**
   * Customizes the text of the visible value. It has no effect unless `showValue` is `true`.
   * Screen readers don't announce this text. Use `getAriaValueText` to change what they announce.
   *
   * @param {string} formattedValue The formatted value.
   * @param {number} value The `value` prop, which can be outside the range.
   * @returns {ReactNode} The content to display.
   */
  renderValue?: ((formattedValue: string, value: number) => React.ReactNode) | undefined;
  /**
   * If `true`, the formatted value is displayed.
   * @default false
   */
  showValue?: boolean | undefined;
  /**
   * The system prop that allows defining system overrides as well as additional CSS styles.
   */
  sx?: SxProps<Theme> | undefined;
  /**
   * The current value. A value outside the range is displayed and announced as `min` or `max`.
   */
  value: RootProps['value'];
}

export interface MeterOwnerState extends MeterProps {
  color: NonNullable<MeterProps['color']>;
  max: NonNullable<MeterProps['max']>;
  min: NonNullable<MeterProps['min']>;
  showValue: boolean;
}
