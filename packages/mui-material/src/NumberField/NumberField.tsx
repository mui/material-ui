'use client';

import * as React from 'react';
import PropTypes from 'prop-types';

import { NumberField as BaseNumberField } from '@base-ui/react/number-field';

import useId from '@mui/utils/useId';
import resolveComponentProps from '@mui/utils/resolveComponentProps';

import { useDefaultProps } from '../DefaultPropsProvider';
import type { NumberFieldOwnerState, NumberFieldProps } from './NumberField.types';
import RootSlot from './NumberFieldRootSlot';
import InputSlot from './NumberFieldInputSlot';
import {
  getUtilityClasses,
  isRenderableNode,
  resolveInputProps,
  resolveRenderedSlotProps,
} from './utils';

/**
 * Number fields let users enter, format, and adjust numeric values.
 *
 * Demos:
 *
 * - [Number Field](https://mui.com/material-ui/react-number-field/)
 *
 * API:
 *
 * - [NumberField API](https://mui.com/material-ui/api/number-field/)
 * - inherits [FormControl API](https://mui.com/material-ui/api/form-control/)
 */
const NumberField = React.forwardRef(function NumberField(
  inProps: NumberFieldProps,
  ref: React.Ref<HTMLDivElement>,
) {
  const props = useDefaultProps<NumberFieldProps>({ props: inProps, name: 'MuiNumberField' });
  const {
    allowOutOfRange = false,
    allowWheelScrub = false,
    'aria-describedby': ariaDescribedBy,
    'aria-label': ariaLabel,
    'aria-labelledby': ariaLabelledBy,
    autoFocus = false,
    className,
    color = 'primary',
    controlsPosition = 'end',
    decrementText = 'Decrease',
    defaultValue,
    disabled = false,
    endAdornment,
    error = false,
    form,
    format,
    fullWidth = false,
    helperText,
    id: idProp,
    incrementText = 'Increase',
    inputRef,
    label,
    locale,
    largeStep,
    max,
    min,
    name,
    onBlur,
    onFocus,
    onValueChange,
    onValueCommitted,
    placeholder,
    readOnly = false,
    render,
    required = false,
    roleDescriptionText = 'Number field',
    scrubAreaPosition = false,
    size: sizeProp,
    slots = {},
    slotProps: slotPropsProp = {},
    smallStep,
    step,
    snapOnStep = false,
    startAdornment,
    value,
    variant = 'outlined',
    ...other
  } = props;

  const { size = 'medium' } = useDefaultProps({
    props: { size: sizeProp },
    // eslint-disable-next-line mui/material-ui-name-matches-component-name -- Inherit FormControl's size default.
    name: 'MuiFormControl',
  });
  const id = useId(idProp);
  // NumberField uses `render` for host customization, so useSlot must ignore `component`.
  const slotProps: NonNullable<NumberFieldProps['slotProps']> = Object.fromEntries(
    Object.entries(slotPropsProp).map(([slotName, slotProp]) => [
      slotName,
      (state: NumberFieldOwnerState) => ({
        ...resolveComponentProps(slotProp, state),
        component: undefined,
      }),
    ]),
  );
  const hasHelperText = isRenderableNode(helperText);
  const defaultHelperTextId = id ? `${id}-helper-text` : undefined;
  const hasLabel = isRenderableNode(label);
  const defaultLabelId = id ? `${id}-label` : undefined;

  const ownerState = {
    ...props,
    allowOutOfRange,
    allowWheelScrub,
    autoFocus,
    color,
    controlsPosition,
    decrementText,
    disabled,
    endAdornment,
    error,
    fullWidth,
    id,
    incrementText,
    placeholder,
    readOnly,
    render,
    required,
    scrubAreaPosition,
    size,
    snapOnStep,
    startAdornment,
    variant,
  };

  return (
    <BaseNumberField.Root
      allowOutOfRange={allowOutOfRange}
      allowWheelScrub={allowWheelScrub}
      defaultValue={defaultValue}
      disabled={disabled}
      form={form}
      format={format}
      id={id}
      locale={locale}
      largeStep={largeStep}
      max={max}
      min={min}
      name={name}
      onValueChange={onValueChange}
      onValueCommitted={onValueCommitted}
      readOnly={readOnly}
      required={required}
      render={(baseProps, baseState) => {
        // Base UI tracks scrubbing and can inherit disabled from Field.Root. Copy its flags
        // while keeping the original value and defaultValue props available to slot callbacks.
        const resolvedOwnerState = {
          ...ownerState,
          // Show Field.Root validation errors through FormControl.
          error: error || baseState.valid === false,
          disabled: baseState.disabled,
          required: baseState.required,
          readOnly: baseState.readOnly,
          scrubbing: baseState.scrubbing,
        };
        const classes = getUtilityClasses(resolvedOwnerState);

        // Use the IDs from rendered slots so aria-describedby and htmlFor still point to them.
        const helperTextProps = resolveRenderedSlotProps(
          resolveComponentProps(slotProps.formHelperText, resolvedOwnerState) ?? {},
          slots.formHelperText,
        );
        const helperTextId = hasHelperText
          ? (helperTextProps.id ?? defaultHelperTextId)
          : undefined;
        const labelProps = resolveRenderedSlotProps(
          resolveComponentProps(slotProps.inputLabel, resolvedOwnerState) ?? {},
          slots.inputLabel,
        );
        const labelId = hasLabel ? (labelProps.id ?? defaultLabelId) : undefined;

        // Share slot props used by multiple parts so each callback runs once
        // with Base UI's resolved flags.
        const { materialInputProps, nativeSlotProps } = resolveInputProps(
          slotProps,
          resolvedOwnerState,
        );
        const {
          id: nativeInputId,
          'aria-describedby': nativeInputDescribedBy,
          ...htmlInputProps
        } = resolveRenderedSlotProps(
          nativeSlotProps,
          slots.htmlInput ?? materialInputProps.slots?.input,
        );
        // Base UI appends its Field message IDs to this list. Keep the helper text with any IDs
        // from the input slots, which would otherwise replace the whole list.
        const describedBy =
          [
            helperTextId,
            ariaDescribedBy,
            materialInputProps['aria-describedby'],
            nativeInputDescribedBy,
          ]
            .filter(Boolean)
            .join(' ') || undefined;
        const externalForwardedProps = {
          ...other,
          component: undefined,
          slots,
          slotProps: {
            ...slotProps,
            input: materialInputProps,
            htmlInput: htmlInputProps,
            inputLabel: { htmlFor: nativeInputId ?? id, ...labelProps, id: labelId },
            formHelperText: { ...helperTextProps, id: helperTextId },
          },
        };

        return (
          <RootSlot
            baseProps={baseProps}
            baseState={baseState}
            classes={classes}
            hasHelperText={hasHelperText}
            ownerState={resolvedOwnerState}
            ref={ref}
            externalForwardedProps={externalForwardedProps}
          >
            <BaseNumberField.Input
              // The input slot props are spread later, so their aria-label and aria-labelledby win.
              aria-label={ariaLabel}
              aria-labelledby={ariaLabelledBy}
              aria-describedby={describedBy}
              aria-roledescription={roleDescriptionText}
              {...(nativeInputId != null && { id: nativeInputId })}
              render={(inputBaseProps, inputBaseState) => (
                <InputSlot
                  baseProps={inputBaseProps}
                  baseState={inputBaseState}
                  classes={classes}
                  helperTextId={helperTextId}
                  labelId={labelId}
                  ownerState={resolvedOwnerState}
                  externalForwardedProps={externalForwardedProps}
                />
              )}
            />
          </RootSlot>
        );
      }}
      smallStep={smallStep}
      snapOnStep={snapOnStep}
      step={step}
      value={value}
    />
  );
});

NumberField.propTypes /* remove-proptypes */ = {
  // ┌────────────────────────────── Warning ──────────────────────────────┐
  // │ These PropTypes are generated from the TypeScript type definitions. │
  // │ To update them, edit the TypeScript types and run `pnpm proptypes`. │
  // └─────────────────────────────────────────────────────────────────────┘
  /**
   * If `true`, values entered by typing or pasting are not clamped to `min` and `max`.
   * Stepping with the buttons, keyboard, mouse wheel, or scrub area still respects the bounds.
   * @default false
   */
  allowOutOfRange: PropTypes.bool,
  /**
   * If `true`, the mouse wheel adjusts the value while the input is focused and hovered.
   * @default false
   */
  allowWheelScrub: PropTypes.bool,
  /**
   * The ID of an element that describes the input.
   * The helper text description comes first.
   */
  'aria-describedby': PropTypes.string,
  /**
   * The accessible name of the input and its group, used in place of the visible `label`.
   * `aria-labelledby` and `slotProps.htmlInput['aria-label']` take precedence.
   */
  'aria-label': PropTypes.string,
  /**
   * The ID of an element that names the input and its group.
   * It takes precedence over `label` and `aria-label`, and `slotProps.htmlInput['aria-labelledby']` takes precedence over it.
   */
  'aria-labelledby': PropTypes.string,
  /**
   * If `true`, the `input` element is focused during the first mount.
   * @default false
   */
  autoFocus: PropTypes.bool,
  /**
   * Override or extend the styles applied to the component.
   */
  classes: PropTypes.object,
  /**
   * A CSS class name applied to the root element.
   */
  className: PropTypes.string,
  /**
   * The color of the component.
   * It supports both default and custom theme colors, which can be added as shown in the
   * [palette customization guide](https://mui.com/material-ui/customization/palette/#custom-colors).
   * @default 'primary'
   */
  color: PropTypes /* @typescript-to-proptypes-ignore */
    .oneOfType([
      PropTypes.oneOf(['primary', 'secondary', 'error', 'info', 'success', 'warning']),
      PropTypes.string,
    ]),
  /**
   * The arrangement of the control buttons.
   * Use `'end'` for horizontal minus/plus buttons at the end, `'split'` for a minus button
   * at the start and a plus button at the end, `'stacked'` for up/down chevrons at the end,
   * or `false` for no control buttons.
   * @default 'end'
   */
  controlsPosition: PropTypes.oneOf(['end', 'split', 'stacked', false]),
  /**
   * Accessible name of the decrement button.
   * For localization purposes, you can use the provided [translations](https://mui.com/material-ui/guides/localization/).
   * @default 'Decrease'
   */
  decrementText: PropTypes.string,
  /**
   * The initial numeric value for an uncontrolled field.
   * Omit this prop to start with an empty field.
   * Use `value` for a controlled field.
   */
  defaultValue: PropTypes.number,
  /**
   * If `true`, the component is disabled.
   * @default false
   */
  disabled: PropTypes.bool,
  /**
   * Content displayed immediately after the input, such as a unit or a clear button.
   */
  endAdornment: PropTypes.node,
  /**
   * If `true`, the field is displayed in an error state.
   * @default false
   */
  error: PropTypes.bool,
  /**
   * The `id` of the form that owns the field.
   * Use this prop when the field is rendered outside the form.
   */
  form: PropTypes.string,
  /**
   * The [`Intl.NumberFormat` options](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat#options) used to format the displayed value.
   * The `value` prop and value callbacks use numbers or `null`, regardless of the display format.
   */
  format: PropTypes /* @typescript-to-proptypes-ignore */.object,
  /**
   * If `true`, the input will take up the full width of its container.
   * @default false
   */
  fullWidth: PropTypes.bool,
  /**
   * The helper text content.
   */
  helperText: PropTypes.node,
  /**
   * The `id` of the visible input, used to associate its label and helper text.
   * If omitted, an ID is generated.
   */
  id: PropTypes.string,
  /**
   * Accessible name of the increment button.
   * For localization purposes, you can use the provided [translations](https://mui.com/material-ui/guides/localization/).
   * @default 'Increase'
   */
  incrementText: PropTypes.string,
  /**
   * A ref to the visible `<input>` element.
   */
  inputRef: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.shape({
      current: PropTypes.object,
    }),
  ]),
  /**
   * The label content.
   */
  label: PropTypes.node,
  /**
   * The amount to increment or decrement while holding the Shift key.
   * @default 10
   */
  largeStep: PropTypes.number,
  /**
   * The locale or locales used to format and parse the value.
   * Defaults to the runtime's locale.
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
   * If `dense` or `normal`, will adjust vertical spacing of this and contained components.
   * @default 'none'
   */
  margin: PropTypes.oneOf(['dense', 'none', 'normal']),
  /**
   * The upper bound for the numeric value.
   * The increment button is disabled at or above this value.
   */
  max: PropTypes.number,
  /**
   * The lower bound for the numeric value.
   * The decrement button is disabled at or below this value.
   */
  min: PropTypes.number,
  /**
   * Identifies the field when a form is submitted.
   * The submitted value is the unformatted number.
   */
  name: PropTypes.string,
  /**
   * Callback fired when the input loses focus.
   */
  onBlur: PropTypes.func,
  /**
   * Callback fired when the input receives focus.
   */
  onFocus: PropTypes.func,
  /**
   * Callback fired when the numeric value changes.
   * Call `eventDetails.cancel()` to reject a step from the buttons, keyboard, mouse wheel, or scrub area.
   * Cancelling a typed value leaves the text in the input.
   *
   * @param {number|null} value The new numeric value, or `null` when the input is empty.
   * @param {NumberFieldChangeEventDetails} eventDetails The native `event` and the `reason` for the change.
   * Typing a number reports `"input-change"`, clearing the input reports `"input-clear"`,
   * and stepping with Arrow Up or Arrow Down reports `"keyboard"`.
   * Other reasons are `"input-blur"`, `"input-paste"`, `"increment-press"`, `"decrement-press"`,
   * `"wheel"`, `"scrub"`, and `"none"`.
   */
  onValueChange: PropTypes.func,
  /**
   * Callback fired when the value is committed.
   * Direct text entry commits on blur.
   * Pointer presses on the stepper buttons and scrub interactions commit on pointer release.
   * Keyboard and mouse wheel steps commit immediately.
   *
   * @param {number|null} value The committed numeric value, or `null` when the input is empty.
   * @param {NumberFieldCommitEventDetails} eventDetails The native `event` and the `reason` for the commit.
   * Leaving the field after typing a number reports `"input-blur"`. Stepping with Arrow Up or Arrow Down reports `"keyboard"`.
   * Other reasons are `"input-clear"`, `"increment-press"`, `"decrement-press"`, `"wheel"`, `"scrub"`, and `"none"`.
   */
  onValueCommitted: PropTypes.func,
  /**
   * The short hint displayed in the input when it is empty.
   */
  placeholder: PropTypes.string,
  /**
   * If `true`, the value cannot be changed through user interaction.
   * The input can still receive focus.
   * @default false
   */
  readOnly: PropTypes.bool,
  /**
   * Replaces the root element while preserving its styles and behavior.
   * Pass an element or a `(props, state) => element` callback. Forward the supplied props and ref to the root element.
   * `state.value` is the current numeric value or `null`. `state.inputValue` is the text displayed in the input.
   */
  render: PropTypes.oneOfType([PropTypes.element, PropTypes.func]),
  /**
   * If `true`, a value is required for form submission and the label is marked as required.
   * @default false
   */
  required: PropTypes.bool,
  /**
   * The role description announced for the input, set as its `aria-roledescription`.
   * For localization purposes, you can use the provided [translations](https://mui.com/material-ui/guides/localization/).
   * @default 'Number field'
   */
  roleDescriptionText: PropTypes.string,
  /**
   * The placement of the drag handle used to adjust the value.
   * Use `'start'` or `'end'` to show the handle, or `false` to hide it.
   * Its position is independent of `controlsPosition`.
   * @default false
   */
  scrubAreaPosition: PropTypes.oneOf(['end', 'start', false]),
  /**
   * The size of the component.
   * @default 'medium'
   */
  size: PropTypes /* @typescript-to-proptypes-ignore */
    .oneOfType([PropTypes.oneOf(['medium', 'small']), PropTypes.string]),
  /**
   * The props used for each slot inside.
   * @default {}
   */
  slotProps: PropTypes /* @typescript-to-proptypes-ignore */
    .shape({
      controls: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
      decrementButton: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
      formHelperText: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
      htmlInput: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
      incrementButton: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
      input: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
      inputLabel: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
      root: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
      scrubArea: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
      scrubAreaCursor: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
    }),
  /**
   * The components used for each slot inside.
   * @default {}
   */
  slots: PropTypes.shape({
    controls: PropTypes.elementType,
    decrementButton: PropTypes.elementType,
    formHelperText: PropTypes.elementType,
    htmlInput: PropTypes.elementType,
    incrementButton: PropTypes.elementType,
    input: PropTypes.elementType,
    inputLabel: PropTypes.elementType,
    root: PropTypes.elementType,
    scrubArea: PropTypes.elementType,
    scrubAreaCursor: PropTypes.elementType,
  }),
  /**
   * The amount to increment or decrement while holding the Alt key (Option on macOS).
   * @default 0.1
   */
  smallStep: PropTypes.number,
  /**
   * If `true`, stepping snaps the value to intervals starting at `min`, or `0` if `min` is omitted.
   * Modifier keys use the corresponding `smallStep` or `largeStep` intervals.
   * @default false
   */
  snapOnStep: PropTypes.bool,
  /**
   * Content displayed immediately before the input, such as a currency symbol.
   */
  startAdornment: PropTypes.node,
  /**
   * The amount to increment or decrement with the buttons, arrow keys, mouse wheel, or scrub area.
   * Set `min` explicitly to enable step validation on form submission.
   * Set to `"any"` to disable step validation; interactive stepping then uses `1`,
   * while the Alt and Shift keys still use `smallStep` and `largeStep`.
   * @default 1
   */
  step: PropTypes.oneOfType([PropTypes.oneOf(['any']), PropTypes.number]),
  /**
   * The system prop that allows defining system overrides as well as additional CSS styles.
   */
  sx: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.func, PropTypes.object, PropTypes.bool])),
    PropTypes.func,
    PropTypes.object,
  ]),
  /**
   * The controlled numeric value.
   * Use `null` to display an empty field and `onValueChange` to update the value.
   */
  value: PropTypes.number,
  /**
   * The variant to use.
   * @default 'outlined'
   */
  variant: PropTypes.oneOf(['filled', 'outlined', 'standard']),
} as any;

export default NumberField;
