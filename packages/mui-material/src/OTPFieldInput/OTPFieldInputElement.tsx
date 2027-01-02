'use client';

import * as React from 'react';
import { mergeProps } from '@base-ui/react/merge-props';
import type { OTPField as BaseOTPField } from '@base-ui/react/otp-field';
import { useRender } from '@base-ui/react/use-render';
import { useDefaultProps } from '../DefaultPropsProvider';
import FormControlContext from '../FormControl/FormControlContext';
import FilledInput from '../FilledInput';
import Input from '../Input';
import type { InputBaseProps } from '../InputBase';
import OutlinedInput from '../OutlinedInput';
import { styled } from '../zero-styled';
import type { SxProps, Theme } from '../styles';
import memoTheme from '../utils/memoTheme';
import type { OTPFieldOwnerState } from '../OTPField/OTPField.types';
import { useOTPFieldContext } from '../OTPField/OTPFieldContext';
import unwrapRenderElement from '../internal/unwrapRenderElement';
import type { OTPFieldInputOwnerState } from './OTPFieldInput';
import otpFieldInputClasses from './otpFieldInputClasses';

interface RenderInputProps extends React.ComponentPropsWithoutRef<'input'> {
  as?: React.ElementType | undefined;
  ownerState?: object | undefined;
  otpFieldOnFocus?: React.FocusEventHandler<HTMLInputElement> | undefined;
  render?: useRender.RenderProp | undefined;
}

/** @ignore - internal component. */
const RenderInput = React.forwardRef(function RenderInput(
  { as: InputSlot, ownerState, otpFieldOnFocus, render, ...inputProps }: RenderInputProps,
  ref: React.ForwardedRef<HTMLInputElement>,
) {
  // The label, displayed character, and form entry belong to OTPField.
  const renderElement = unwrapRenderElement<React.ComponentPropsWithoutRef<'input'>>(render);
  const inputRender = renderElement
    ? React.cloneElement(renderElement, {
        id: inputProps.id,
        value: inputProps.value,
        name: undefined,
      })
    : render;
  return useRender({
    defaultTagName: 'input',
    render:
      inputRender ??
      (InputSlot && <InputSlot {...(typeof InputSlot !== 'string' && { ownerState })} />),
    // Let Material mark this input focused before Base UI can redirect focus to an earlier input.
    props: mergeProps<'input'>({ onFocus: otpFieldOnFocus }, inputProps),
    ref,
  });
});

// The root is the box around the character. Its styles reach the native input through the
// `input` class, which outranks the variant input's own padding.
const OTPFieldInputRoot = styled(Input, {
  name: 'MuiOTPFieldInput',
  slot: 'root',
  overridesResolver: (props, styles) => [
    styles.root,
    { [`& .${otpFieldInputClasses.input}`]: styles.input },
  ],
})<{ ownerState: OTPFieldInputOwnerState }>(
  memoTheme(({ theme }) => ({
    // Let the Material input root's theme overrides take precedence over the OTP layout defaults.
    '*:where(&)': { minWidth: 0, width: theme.spacing(6) },
    [`& .${otpFieldInputClasses.input}`]: {
      paddingInline: 0,
      textAlign: 'center',
      fontVariantNumeric: 'tabular-nums',
    },
    variants: [
      { props: { size: 'small' }, style: { '*:where(&)': { width: theme.spacing(5) } } },
      // InputBase sets `width: 100%` for a full-width root.
      { props: { fullWidth: true }, style: { '*:where(&)': { flex: '1 1 0' } } },
    ],
  })),
);

const variantComponent = {
  standard: { InputComponent: Input, name: 'MuiInput' },
  filled: { InputComponent: FilledInput, name: 'MuiFilledInput' },
  outlined: { InputComponent: OutlinedInput, name: 'MuiOutlinedInput' },
};

interface OTPFieldInputElementProps extends React.ComponentPropsWithoutRef<'input'> {
  fieldState: OTPFieldOwnerState;
  inputRef?: React.Ref<HTMLInputElement> | undefined;
  ownerState: OTPFieldInputOwnerState;
  render: BaseOTPField.Input.Props['render'];
  rootClassName: string;
  rootStyle: React.CSSProperties | undefined;
  state: BaseOTPField.Input.State;
  sx: SxProps<Theme> | undefined;
}

interface ThemeInputDefaults {
  slots?: { input?: InputBaseProps['inputComponent'] | undefined } | undefined;
  slotProps?: { input?: unknown } | undefined;
}

// The outer FormControl represents one code. Each character publishes only its index.
const noop = () => {};
const characterFormControl = {
  adornedStart: false,
  onBlur: noop,
  onEmpty: noop,
  onFilled: noop,
  registerEffect: noop,
  setAdornedStart: noop,
};

/** @ignore - internal component. */
const OTPFieldInputElement = React.forwardRef(function OTPFieldInputElement(
  {
    fieldState,
    inputRef,
    ownerState,
    render,
    rootClassName,
    rootStyle,
    state,
    sx,
    onFocus,
    ...inputProps
  }: OTPFieldInputElementProps,
  ref: React.ForwardedRef<HTMLInputElement>,
) {
  const { InputComponent, name } = variantComponent[fieldState.variant];
  const { slots, slotProps: variantSlotProps } = useDefaultProps<ThemeInputDefaults>({
    props: {},
    // Read the selected Material input's slot so it receives the OTP handlers and ref.
    // eslint-disable-next-line mui/material-ui-name-matches-component-name
    name,
  });
  const { slotProps: inputBaseSlotProps } = useDefaultProps<ThemeInputDefaults>({
    props: {},
    // eslint-disable-next-line mui/material-ui-name-matches-component-name
    name: 'MuiInputBase',
  });
  const themedInput = slots?.input;
  const inputRender: RenderInputProps['render'] =
    typeof render === 'function' ? (props) => render(props, state) : render;
  // Merge the theme's `slotProps.input` so its handlers run after ours instead of being replaced.
  const themeInputProps = {
    ...(typeof inputBaseSlotProps?.input === 'object' && inputBaseSlotProps.input),
    ...(typeof variantSlotProps?.input === 'object' && variantSlotProps.input),
  };
  const htmlInputProps = {
    ...mergeProps<'input'>(themeInputProps, inputProps),
    ref,
    render: inputRender,
    otpFieldOnFocus: onFocus,
  };
  const formControl = React.useContext(FormControlContext);
  const { activeIndex, setFocusedIndex } = useOTPFieldContext();
  const color = formControl?.color ?? fieldState.color;
  const focused =
    state.index === activeIndex &&
    !inputProps.disabled &&
    (formControl?.focused ?? fieldState.focused ?? state.focused);
  const characterState = React.useMemo(
    () => ({
      ...formControl,
      ...characterFormControl,
      color,
      filled: state.filled,
      focused,
      onFocus: () => setFocusedIndex(state.index),
    }),
    [formControl, color, state.filled, state.index, focused, setFocusedIndex],
  );

  return (
    <FormControlContext.Provider value={characterState}>
      <OTPFieldInputRoot
        as={InputComponent}
        className={rootClassName}
        ownerState={ownerState}
        style={rootStyle}
        sx={sx}
        disabled={inputProps.disabled}
        error={fieldState.error}
        fullWidth={fieldState.fullWidth}
        readOnly={inputProps.readOnly}
        size={fieldState.size}
        type={inputProps.type}
        autoFocus={inputProps.autoFocus}
        {...(fieldState.variant === 'filled' && { hiddenLabel: true })}
        slots={themedInput ? { input: RenderInput } : undefined}
        inputComponent={themedInput ?? RenderInput}
        inputRef={inputRef}
        slotProps={{ input: htmlInputProps }}
      />
    </FormControlContext.Provider>
  );
});

export default OTPFieldInputElement;
