'use client';

import * as React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import { OTPField as BaseOTPField } from '@base-ui/react/otp-field';
import { useDefaultProps } from '../DefaultPropsProvider';
import { styled } from '../zero-styled';
import memoTheme from '../utils/memoTheme';
import { useOTPFieldContext } from '../OTPField/OTPFieldContext';
import type { SxProps, Theme } from '../styles';
import { getOTPFieldSeparatorUtilityClass } from './otpFieldSeparatorClasses';
import type { OTPFieldSeparatorClasses } from './otpFieldSeparatorClasses';

export interface OTPFieldSeparatorProps extends BaseOTPField.Separator.Props {
  /**
   * Hide the separator from assistive technology.
   * @default true
   */
  'aria-hidden'?: BaseOTPField.Separator.Props['aria-hidden'] | undefined;
  /**
   * The content displayed between character inputs.
   * @default '-'
   */
  children?: React.ReactNode;
  /** Override or extend the styles applied to the component. */
  classes?: Partial<OTPFieldSeparatorClasses> | undefined;
  /**
   * The orientation of the separator.
   * @default 'vertical'
   */
  orientation?: BaseOTPField.Separator.Props['orientation'] | undefined;
  /**
   * Pass an element or a `(props, state) => element` callback to customize the separator.
   * Spread the supplied props and ref onto the rendered element.
   */
  render?: BaseOTPField.Separator.Props['render'] | undefined;
  /** System styles for this decorative separator. */
  sx?: SxProps<Theme> | undefined;
}

type OTPFieldSeparatorOwnerState = OTPFieldSeparatorProps & { disabled: boolean };

const SeparatorRoot = styled(BaseOTPField.Separator, {
  name: 'MuiOTPFieldSeparator',
  slot: 'root',
})<{
  ownerState: OTPFieldSeparatorOwnerState;
}>(
  memoTheme(({ theme }) => ({
    ...theme.typography.body1,
    alignSelf: 'center',
    color: (theme.vars || theme).palette.text.secondary,
    variants: [
      {
        props: ({ ownerState }: { ownerState: OTPFieldSeparatorOwnerState }) => ownerState.disabled,
        style: { color: (theme.vars || theme).palette.text.disabled },
      },
    ],
  })),
);

/**
 * A decorative separator between OTPField inputs.
 * In `render(props, state)`, `className(state)`, and `style(state)`, use `state.orientation`
 * to distinguish horizontal and vertical separators.
 *
 * Demos:
 *
 * - [OTP Field](https://next.mui.com/material-ui/react-otp-field/)
 *
 * API:
 *
 * - [OTPFieldSeparator API](https://next.mui.com/material-ui/api/otp-field-separator/)
 */
const OTPFieldSeparator = React.forwardRef(function OTPFieldSeparator(
  inProps: OTPFieldSeparatorProps,
  ref: React.Ref<HTMLDivElement>,
) {
  const props = useDefaultProps({ props: inProps, name: 'MuiOTPFieldSeparator' });
  const {
    'aria-hidden': ariaHidden = true,
    children = '-',
    classes,
    className,
    orientation = 'vertical',
    ...other
  } = props;
  // The separator follows the field's resolved state, which can come from a Base UI Field.
  const disabled = useOTPFieldContext()?.ownerState.disabled ?? false;
  return (
    <SeparatorRoot
      {...other}
      ownerState={{ ...props, 'aria-hidden': ariaHidden, children, disabled, orientation }}
      ref={ref}
      aria-hidden={ariaHidden}
      className={clsx(
        getOTPFieldSeparatorUtilityClass('root'),
        classes?.root,
        typeof className === 'function' ? className({ orientation }) : className,
      )}
      orientation={orientation}
    >
      {children}
    </SeparatorRoot>
  );
});

OTPFieldSeparator.propTypes /* remove-proptypes */ = {
  // ┌────────────────────────────── Warning ──────────────────────────────┐
  // │ These PropTypes are generated from the TypeScript type definitions. │
  // │ To update them, edit the TypeScript types and run `pnpm proptypes`. │
  // └─────────────────────────────────────────────────────────────────────┘
  /**
   * Hide the separator from assistive technology.
   * @default true
   */
  'aria-hidden': PropTypes.oneOfType([PropTypes.oneOf(['false', 'true']), PropTypes.bool]),
  /**
   * The content displayed between character inputs.
   * @default '-'
   */
  children: PropTypes.node,
  /**
   * Override or extend the styles applied to the component.
   */
  classes: PropTypes.object,
  /**
   * CSS class applied to the element, or a function that
   * returns a class based on the component's state.
   */
  className: PropTypes.oneOfType([PropTypes.func, PropTypes.string]),
  /**
   * The orientation of the separator.
   * @default 'vertical'
   */
  orientation: PropTypes.oneOf(['horizontal', 'vertical']),
  /**
   * Pass an element or a `(props, state) => element` callback to customize the separator.
   * Spread the supplied props and ref onto the rendered element.
   */
  render: PropTypes.oneOfType([PropTypes.element, PropTypes.func]),
  /**
   * Style applied to the element, or a function that
   * returns a style object based on the component's state.
   */
  style: PropTypes.oneOfType([PropTypes.func, PropTypes.object]),
  /**
   * System styles for this decorative separator.
   */
  sx: PropTypes.oneOfType([
    PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.func, PropTypes.object, PropTypes.bool])),
    PropTypes.func,
    PropTypes.object,
  ]),
} as any;

export default OTPFieldSeparator;
