'use client';

import * as React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { OTPField as BaseOTPField } from '@base-ui/react/otp-field';
import { useDefaultProps } from '../DefaultPropsProvider';
import type { SxProps, Theme } from '../styles';
import { useOTPFieldContext } from '../OTPField/OTPFieldContext';
import type { OTPFieldOwnerState } from '../OTPField/OTPField.types';
import OTPFieldInputElement from './OTPFieldInputElement';
import { getOTPFieldInputUtilityClass } from './otpFieldInputClasses';
import type { OTPFieldInputClasses } from './otpFieldInputClasses';

export interface OTPFieldInputProps extends Omit<
  BaseOTPField.Input.Props,
  'children' | 'id' | 'name' | 'value'
> {
  /** Override or extend the styles applied to the component. */
  classes?: Partial<OTPFieldInputClasses> | undefined;
  /**
   * A class for the box around the character, or a function that returns one from the input state.
   */
  className?: BaseOTPField.Input.Props['className'] | undefined;
  /**
   * Pass an input element or a `(props, state) => element` callback to customize the character input.
   * Forward the supplied props and ref to a native `<input>` to preserve focus, typing, and paste.
   */
  render?: BaseOTPField.Input.Props['render'] | undefined;
  /**
   * Styles for the box around the character, or a function that returns them from the input state.
   */
  style?: BaseOTPField.Input.Props['style'] | undefined;
  /** System styles for the box around the character. */
  sx?: SxProps<Theme> | undefined;
}

// `size` is the field's size, not the native input attribute.
export interface OTPFieldInputOwnerState
  extends
    Omit<OTPFieldInputProps, 'size'>,
    Pick<OTPFieldOwnerState, 'error' | 'fullWidth' | 'size' | 'variant'> {
  disabled: boolean;
}

/**
 * A single character in an OTPField.
 * `className`, `style`, and `sx` apply to the box around the character.
 * `ref`, `render`, and other HTML attributes apply to the native input.
 * In `render(props, state)`, `className(state)`, and `style(state)`, the state includes the
 * zero-based `index`, the character's `value`, and whether that input is `filled`.
 *
 * Demos:
 *
 * - [OTP Field](https://next.mui.com/material-ui/react-otp-field/)
 *
 * API:
 *
 * - [OTPFieldInput API](https://next.mui.com/material-ui/api/otp-field-input/)
 */
const OTPFieldInput = React.forwardRef(function OTPFieldInput(
  inProps: OTPFieldInputProps,
  ref: React.Ref<HTMLInputElement>,
) {
  const props = useDefaultProps({ props: inProps, name: 'MuiOTPFieldInput' });
  // The field supplies the character IDs, the code, and its form entry.
  const {
    classes,
    className,
    id,
    name,
    value,
    render,
    style,
    sx,
    ...other
  }: BaseOTPField.Input.Props & OTPFieldInputProps = props;
  const field = useOTPFieldContext();

  return (
    <BaseOTPField.Input
      {...other}
      ref={ref}
      render={(inputProps, state) => {
        const { ownerState } = field;
        const first = state.index === 0;
        // The first input shares the group's accessible name. Inputs without a name announce their position.
        const fieldLabelledBy = first ? field.labelledBy : undefined;
        const labelledBy =
          props['aria-labelledby'] != null ? inputProps['aria-labelledby'] : fieldLabelledBy;
        const ownLabel = first ? field.ariaLabel : inputProps['aria-label'];
        const label =
          ownLabel ??
          (labelledBy ? undefined : ownerState.getAriaLabel(state.index + 1, state.length));

        return (
          <OTPFieldInputElement
            {...inputProps}
            className={clsx(
              getOTPFieldInputUtilityClass('input'),
              classes?.input,
              inputProps.className,
            )}
            rootClassName={clsx(
              getOTPFieldInputUtilityClass('root'),
              classes?.root,
              typeof className === 'function' ? className(state) : className,
            )}
            rootStyle={typeof style === 'function' ? style(state) : style}
            autoFocus={inputProps.autoFocus ?? (first && ownerState.autoFocus)}
            aria-label={label}
            aria-labelledby={labelledBy}
            aria-describedby={
              [field.describedBy, inputProps['aria-describedby']].filter(Boolean).join(' ') ||
              undefined
            }
            aria-invalid={ownerState.error && !state.disabled ? true : inputProps['aria-invalid']}
            inputRef={first ? ownerState.inputRef : undefined}
            fieldState={ownerState}
            ownerState={{
              ...props,
              disabled: state.disabled,
              error: ownerState.error,
              fullWidth: ownerState.fullWidth,
              size: ownerState.size,
              variant: ownerState.variant,
            }}
            render={render}
            state={state}
            sx={sx}
          />
        );
      }}
    />
  );
});

OTPFieldInput.propTypes /* remove-proptypes */ = {
  // ┌────────────────────────────── Warning ──────────────────────────────┐
  // │ These PropTypes are generated from the TypeScript type definitions. │
  // │ To update them, edit the TypeScript types and run `pnpm proptypes`. │
  // └─────────────────────────────────────────────────────────────────────┘
  /**
   * Override or extend the styles applied to the component.
   */
  classes: PropTypes.object,
  /**
   * A class for the box around the character, or a function that returns one from the input state.
   */
  className: PropTypes.oneOfType([PropTypes.func, PropTypes.string]),
  /**
   * Pass an input element or a `(props, state) => element` callback to customize the character input.
   * Forward the supplied props and ref to a native `<input>` to preserve focus, typing, and paste.
   */
  render: PropTypes.oneOfType([PropTypes.element, PropTypes.func]),
  /**
   * Styles for the box around the character, or a function that returns them from the input state.
   */
  style: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  /**
   * System styles for the box around the character.
   */
  sx: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.func, PropTypes.object, PropTypes.bool])),
    PropTypes.func,
    PropTypes.object,
  ]),
} as any;

export default OTPFieldInput;
