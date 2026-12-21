import * as React from 'react';

import { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import { mergeProps } from '@base-ui/react/merge-props';

import appendOwnerState from '@mui/utils/appendOwnerState';

import AddIcon from '../internal/svg-icons/Add';
import RemoveIcon from '../internal/svg-icons/Remove';
import KeyboardArrowDownIcon from '../internal/svg-icons/KeyboardArrowDown';
import KeyboardArrowUpIcon from '../internal/svg-icons/KeyboardArrowUp';

import type { NumberFieldOwnerState, NumberFieldProps } from './NumberField.types';
import type { NumberFieldClasses } from './numberFieldClasses';
import useSlot from '../utils/useSlot';
import IconButton from '../IconButton';
import type { IconButtonProps } from '../IconButton';
import type { Interpolation } from '../styles';
import { styled } from '../zero-styled';
import memoTheme from '../utils/memoTheme';
import { omitNullishEventHandlers } from './utils';
import { getRenderElementProps } from './RenderElement';

type StepperKeyboardEvent = React.KeyboardEvent<HTMLButtonElement> & {
  defaultMuiPrevented?: boolean | undefined;
};

type StepperSlotProps = IconButtonProps &
  Pick<BaseNumberField.Decrement.Props | BaseNumberField.Increment.Props, 'render'>;

interface NumberFieldStepperProps {
  direction: 'increment' | 'decrement';
  /** The visible input's ID, which the stepper controls. */
  inputId: string | undefined;
  inputState: BaseNumberField.Input.State;
  classes: Pick<NumberFieldClasses, 'incrementButton' | 'decrementButton'>;
  ownerState: NumberFieldOwnerState;
  externalForwardedProps: {
    slots: NonNullable<NumberFieldProps['slots']>;
    slotProps: Pick<
      NonNullable<NumberFieldProps['slotProps']>,
      'incrementButton' | 'decrementButton'
    >;
  };
}

interface NumberFieldButtonStyleProps {
  ownerState: Omit<NumberFieldOwnerState, 'size'> & {
    size: NumberFieldOwnerState['size'] | NonNullable<IconButtonProps['size']>;
  };
}

const buttonStyles = memoTheme(({ theme }) => {
  return {
    '--NumberField-buttonPadding': '8px',
    paddingInline: 'var(--NumberField-buttonPadding)',
    borderRadius: (theme.vars || theme).shape.borderRadius,
    variants: [
      { props: { size: 'small' }, style: { '--NumberField-buttonPadding': '5px' } },
      { props: { size: 'large' }, style: { '--NumberField-buttonPadding': '12px' } },
      {
        props: { size: 'medium' },
        style: {
          '--NumberField-buttonPadding': '6px',
          padding: 'var(--NumberField-buttonPadding)',
          fontSize: theme.typography.pxToRem(20),
        },
      },
      {
        props: { variant: 'standard' },
        // The standard input has no vertical padding to accommodate taller controls.
        style: {
          '--NumberField-buttonPadding': '4px',
          padding: 'var(--NumberField-buttonPadding)',
        },
      },
      {
        props: { controlsPosition: 'stacked' },
        style: {
          '--NumberField-buttonPadding': '4px',
          // Split the input's height between the two buttons, whatever minimum height the theme sets.
          flex: '1 1 0',
          height: 0,
          minHeight: 0,
          padding: '0 var(--NumberField-buttonPadding)',
          // A chevron is narrower than the end controls' plus and minus icons, so it needs a larger
          // icon to look the same size: 24px here, and 20px for small fields.
          fontSize: theme.typography.pxToRem(24),
        },
      },
      {
        props: { controlsPosition: 'stacked', size: 'small' },
        style: { fontSize: theme.typography.pxToRem(20) },
      },
      {
        props: { controlsPosition: 'stacked', variant: 'standard' },
        // Fit both chevrons within the standard input's existing height.
        style: { '--NumberField-buttonPadding': '6px', fontSize: theme.typography.pxToRem(16) },
      },
      {
        props: { controlsPosition: 'stacked', variant: 'standard', size: 'small' },
        style: { fontSize: theme.typography.pxToRem(14) },
      },
    ],
  } satisfies Interpolation<NumberFieldButtonStyleProps>;
});
const NumberFieldIncrementButton = styled(IconButton, {
  name: 'MuiNumberField',
  slot: 'incrementButton',
})<NumberFieldButtonStyleProps>(buttonStyles, {
  // Keep the icon aligned with the plain input's text inset, without double padding.
  marginInlineEnd: 'calc(-1 * var(--NumberField-buttonPadding))',
});
const NumberFieldDecrementButton = styled(IconButton, {
  name: 'MuiNumberField',
  slot: 'decrementButton',
})<NumberFieldButtonStyleProps>(buttonStyles, {
  variants: [
    {
      props: { controlsPosition: 'split' },
      style: { marginInlineStart: 'calc(-1 * var(--NumberField-buttonPadding))' },
    },
    {
      props: { controlsPosition: 'stacked' },
      style: { marginInlineEnd: 'calc(-1 * var(--NumberField-buttonPadding))' },
    },
  ],
});

const stepperConfig = {
  increment: {
    slot: 'incrementButton',
    BasePart: BaseNumberField.Increment,
    elementType: NumberFieldIncrementButton,
    Icon: AddIcon,
    StackedIcon: KeyboardArrowUpIcon,
  },
  decrement: {
    slot: 'decrementButton',
    BasePart: BaseNumberField.Decrement,
    elementType: NumberFieldDecrementButton,
    Icon: RemoveIcon,
    StackedIcon: KeyboardArrowDownIcon,
  },
} as const;

/**
 * Renders the increment or decrement button: a Base UI stepper part rendering the Material button.
 * @ignore - internal component.
 */
function NumberFieldStepper(props: NumberFieldStepperProps) {
  const { direction, inputId, inputState, classes, ownerState, externalForwardedProps } = props;
  const { slot, BasePart, elementType, Icon, StackedIcon } = stepperConfig[direction];
  const StepperIcon = ownerState.controlsPosition === 'stacked' ? StackedIcon : Icon;

  // Slot callbacks receive the button's availability, as theme style overrides and custom slots do.
  // The bounds check mirrors Base UI's useNumberFieldStepperButton.
  const { value } = inputState;
  const atBound =
    value != null &&
    (direction === 'increment'
      ? value >= (ownerState.max ?? Number.MAX_SAFE_INTEGER)
      : value <= (ownerState.min ?? Number.MIN_SAFE_INTEGER));

  const [StyledButtonSlot, slotProps] = useSlot(slot, {
    elementType,
    externalForwardedProps,
    ownerState: {
      ...ownerState,
      disabled: ownerState.disabled || ownerState.readOnly || atBound,
    },
    className: classes[slot],
    additionalProps: {
      children: <StepperIcon fontSize="inherit" />,
    },
  });
  // Slot replacements accept any props, like the IconButton default.
  const ButtonSlot: React.ElementType = StyledButtonSlot;
  // Base UI checks disabled before stepping. The render prop customizes the Material button.
  const { disabled: slotDisabled, render, ref, ...buttonProps } = slotProps as StepperSlotProps;
  const replacementSlot = externalForwardedProps.slots[slot];
  const size = buttonProps.size ?? ownerState.size;

  // Keep nativeButton off the DOM when the slot is a host element.
  const consumerButtonProps = omitNullishEventHandlers(
    buttonProps,
    ([key]) => !(key === 'nativeButton' && typeof ButtonSlot === 'string'),
  );

  return (
    <BasePart
      // The stepper must target the visible input, whose slot can override the field ID.
      aria-controls={inputId}
      aria-label={direction === 'increment' ? ownerState.incrementText : ownerState.decrementText}
      disabled={slotDisabled}
      nativeButton={buttonProps.nativeButton}
      // Base UI merges this ref into the props it passes to the render callback.
      ref={ref}
      render={(baseProps, baseState) => {
        // Base UI includes min/max bounds in the button's disabled state. Read-only disables both.
        const disabled = baseState.disabled || baseState.readOnly;
        // Consumer handlers run first and can prevent Base's behavior.
        // Custom Material slots also support a broader `type` prop than native buttons.
        const mergedButtonProps: React.ComponentPropsWithRef<'button'> = mergeProps<'button'>(
          baseProps,
          consumerButtonProps as React.ComponentPropsWithRef<'button'>,
        );
        const mergedProps = appendOwnerState(
          ButtonSlot,
          {
            ...mergedButtonProps,
            // Preserve Base's resolved availability after consumer props.
            disabled,
            ref: baseProps.ref,
            size,
          },
          {
            ...ownerState,
            disabled,
            readOnly: baseState.readOnly,
            size,
          },
        );
        const renderProps = getRenderElementProps('component', render, baseState, replacementSlot);

        return (
          <ButtonSlot
            {...mergedProps}
            {...(renderProps && {
              ...renderProps,
              // The bridge is a custom component, so ButtonBase cannot infer its native-button mode.
              nativeButton: buttonProps.nativeButton ?? true,
            })}
            {...(buttonProps.nativeButton === false && {
              // Base UI handles Enter and Space. A second click from ButtonBase would step twice.
              onKeyDown(event: StepperKeyboardEvent) {
                mergedProps.onKeyDown?.(event);
                if (
                  event.target === event.currentTarget &&
                  (event.key === 'Enter' || event.key === ' ')
                ) {
                  event.defaultMuiPrevented = true;
                  if (event.key === ' ') {
                    // Canceling the Base UI handler also skips its scroll prevention.
                    event.preventDefault();
                  }
                }
              },
              onKeyUp(event: StepperKeyboardEvent) {
                mergedProps.onKeyUp?.(event);
                if (event.target === event.currentTarget && event.key === ' ') {
                  event.defaultMuiPrevented = true;
                }
              },
            })}
          />
        );
      }}
    />
  );
}

export default NumberFieldStepper;
