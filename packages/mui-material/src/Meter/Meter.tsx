'use client';

import * as React from 'react';
import PropTypes from 'prop-types';
import { Meter as BaseMeter } from '@base-ui/react/meter';
import type { HTMLProps } from '@base-ui/react/types';
import composeClasses from '@mui/utils/composeClasses';
import resolveComponentProps from '@mui/utils/resolveComponentProps';
import { useDefaultProps } from '../DefaultPropsProvider';
import isRenderableNode from '../internal/isRenderableNode';
import unwrapRenderElement from '../internal/unwrapRenderElement';
import omitComponentFromSlotProps from '../utils/omitComponentFromSlotProps';
import useId from '../utils/useId';
import warnUnsupportedComponentProp from '../utils/warnUnsupportedComponentProp';
import type { MeterOwnerState, MeterProps, MeterSlots } from './Meter.types';
import { getMeterUtilityClass } from './meterClasses';
import MeterPartSlot from './MeterPartSlot';
import MeterRootSlot from './MeterRootSlot';

const useUtilityClasses = (ownerState: MeterOwnerState) => {
  const { classes } = ownerState;

  const slots = {
    root: ['root'],
    label: ['label'],
    value: ['value'],
    track: ['track'],
    indicator: ['indicator'],
  };

  return composeClasses(slots, getMeterUtilityClass, classes);
};

/**
 * A bar that shows a numeric value within a known range, such as storage used or battery level.
 *
 * Demos:
 *
 * - [Meter](https://mui.com/material-ui/react-meter/)
 *
 * API:
 *
 * - [Meter API](https://mui.com/material-ui/api/meter/)
 */
const Meter = React.forwardRef(function Meter(
  inProps: MeterProps,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const props = useDefaultProps({ props: inProps, name: 'MuiMeter' });
  const {
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    'aria-valuetext': ariaValueText,
    classes: classesProp,
    color = 'primary',
    format,
    getAriaValueText,
    label,
    locale,
    max = 100,
    min = 0,
    render,
    renderValue,
    showValue = false,
    slotProps: slotPropsProp,
    slots,
    value,
    ...other
  } = props;
  const ownerState: MeterOwnerState = { ...props, color, max, min, showValue };
  const classes = useUtilityClasses(ownerState);

  // Meter uses `render` to change elements, so useSlot must ignore `component`.
  warnUnsupportedComponentProp('Meter', other);
  const slotProps = omitComponentFromSlotProps(slotPropsProp, 'Meter');
  const externalForwardedProps = { ...other, component: undefined, slots, slotProps };

  const hasLabel = isRenderableNode(label);
  const labelSlotProps = resolveComponentProps(slotProps?.label, ownerState);
  const labelElement = slots?.label
    ? undefined
    : unwrapRenderElement<{ id?: string | undefined }>(labelSlotProps?.render);
  const labelId = useId(labelElement?.props.id ?? labelSlotProps?.id);
  // As on a native `<meter>`, `aria-label` replaces the label unless it's empty.
  const labelledBy = hasLabel && !ariaLabel ? labelId : undefined;

  const renderPart = (
    name: Exclude<keyof MeterSlots, 'root'>,
    baseProps: HTMLProps,
    baseState: BaseMeter.Root.State,
  ) => (
    <MeterPartSlot
      name={name}
      baseProps={baseProps}
      baseState={baseState}
      className={classes[name]}
      externalForwardedProps={externalForwardedProps}
      ownerState={ownerState}
    />
  );

  return (
    <BaseMeter.Root
      aria-label={ariaLabel}
      // Base UI links the label in an effect, too late for the server HTML.
      aria-labelledby={ariaLabelledBy ?? labelledBy}
      format={format}
      getAriaValueText={ariaValueText != null ? () => ariaValueText : getAriaValueText}
      locale={locale}
      max={max}
      min={min}
      value={value}
      render={(baseProps, baseState) => (
        <MeterRootSlot
          ref={ref}
          baseProps={baseProps}
          baseState={baseState}
          className={classes.root}
          externalForwardedProps={externalForwardedProps}
          ownerState={ownerState}
        />
      )}
    >
      {hasLabel && (
        <BaseMeter.Label id={labelId} render={(...args) => renderPart('label', ...args)}>
          {label}
        </BaseMeter.Label>
      )}
      {showValue && (
        <BaseMeter.Value render={(...args) => renderPart('value', ...args)}>
          {renderValue}
        </BaseMeter.Value>
      )}
      <BaseMeter.Track render={(...args) => renderPart('track', ...args)}>
        <BaseMeter.Indicator render={(...args) => renderPart('indicator', ...args)} />
      </BaseMeter.Track>
    </BaseMeter.Root>
  );
});

Meter.propTypes /* remove-proptypes */ = {
  // ┌────────────────────────────── Warning ──────────────────────────────┐
  // │ These PropTypes are generated from the TypeScript type definitions. │
  // │ To update them, edit the TypeScript types and run `pnpm proptypes`. │
  // └─────────────────────────────────────────────────────────────────────┘
  /**
   * The accessible name of the meter, used in place of the visible `label`.
   * `aria-labelledby` takes precedence.
   */
  'aria-label': PropTypes.string,
  /**
   * The ID of an element that names the meter.
   * It takes precedence over `label` and `aria-label`.
   */
  'aria-labelledby': PropTypes.string,
  /**
   * The text that screen readers announce for the value.
   * It takes precedence over `getAriaValueText`.
   */
  'aria-valuetext': PropTypes.string,
  /**
   * Override or extend the styles applied to the component.
   */
  classes: PropTypes.object,
  /**
   * The color of the component.
   * It supports both default and custom theme colors, which can be added as shown in the
   * [palette customization guide](https://mui.com/material-ui/customization/palette/#custom-colors).
   * @default 'primary'
   */
  color: PropTypes /* @typescript-to-proptypes-ignore */
    .oneOfType([
      PropTypes.oneOf(['error', 'info', 'inherit', 'primary', 'secondary', 'success', 'warning']),
      PropTypes.string,
    ]),
  /**
   * The [`Intl.NumberFormat` options](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat#options) used to format the value.
   * If omitted, the value is formatted as a percentage of the range.
   */
  format: PropTypes.shape({
    compactDisplay: PropTypes.oneOf(['long', 'short']),
    currency: PropTypes.string,
    currencyDisplay: PropTypes.oneOf(['code', 'name', 'narrowSymbol', 'symbol']),
    currencySign: PropTypes.oneOf(['accounting', 'standard']),
    localeMatcher: PropTypes.oneOf(['best fit', 'lookup']),
    maximumFractionDigits: PropTypes.number,
    maximumSignificantDigits: PropTypes.number,
    minimumFractionDigits: PropTypes.number,
    minimumIntegerDigits: PropTypes.number,
    minimumSignificantDigits: PropTypes.number,
    notation: PropTypes.oneOf(['compact', 'engineering', 'scientific', 'standard']),
    numberingSystem: PropTypes.string,
    signDisplay: PropTypes.oneOf(['always', 'auto', 'exceptZero', 'never']),
    style: PropTypes.oneOf(['currency', 'decimal', 'percent', 'unit']),
    unit: PropTypes.string,
    unitDisplay: PropTypes.oneOf(['long', 'narrow', 'short']),
    useGrouping: PropTypes.bool,
  }),
  /**
   * Returns the text that screen readers announce for the value.
   * If omitted, they announce the formatted value.
   *
   * @param {string} formattedValue The formatted value.
   * @param {number} value The `value` prop, which can be outside the range.
   * @returns {string} The text to announce.
   */
  getAriaValueText: PropTypes.func,
  /**
   * The label content. It also names the meter for screen readers.
   */
  label: PropTypes.node,
  /**
   * The locale or locales used to format the value.
   * Defaults to the runtime's locale. Without this prop, server rendering uses `en-US` until hydration.
   *
   * See [Intl.NumberFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat).
   */
  locale: PropTypes /* @typescript-to-proptypes-ignore */
    .oneOfType([
      PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.object, PropTypes.string])),
      PropTypes.object,
      PropTypes.string,
    ]),
  /**
   * The maximum value.
   * @default 100
   */
  max: PropTypes.number,
  /**
   * The minimum value.
   * @default 0
   */
  min: PropTypes.number,
  /**
   * Replaces the root element while preserving its styles and behavior.
   * Pass an element or a `(props, state) => element` callback.
   * Spread the supplied props and ref onto the root element.
   */
  render: PropTypes.oneOfType([PropTypes.element, PropTypes.func]),
  /**
   * Customizes the text of the visible value. It has no effect unless `showValue` is `true`.
   * Screen readers don't announce this text. Use `getAriaValueText` to change what they announce.
   *
   * @param {string} formattedValue The formatted value.
   * @param {number} value The `value` prop, which can be outside the range.
   * @returns {ReactNode} The content to display.
   */
  renderValue: PropTypes.func,
  /**
   * If `true`, the formatted value is displayed.
   * @default false
   */
  showValue: PropTypes.bool,
  /**
   * The props used for each slot inside.
   * @default {}
   */
  slotProps: PropTypes.shape({
    indicator: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
    label: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
    root: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
    track: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
    value: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  }),
  /**
   * The components used for each slot inside.
   * @default {}
   */
  slots: PropTypes.shape({
    indicator: PropTypes.elementType,
    label: PropTypes.elementType,
    root: PropTypes.elementType,
    track: PropTypes.elementType,
    value: PropTypes.elementType,
  }),
  /**
   * The system prop that allows defining system overrides as well as additional CSS styles.
   */
  sx: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.func, PropTypes.object, PropTypes.bool])),
    PropTypes.func,
    PropTypes.object,
  ]),
  /**
   * The current value. A value outside the range is displayed and announced as `min` or `max`.
   */
  value: PropTypes.number.isRequired,
} as any;

export default Meter;
