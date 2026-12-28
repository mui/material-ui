import * as React from 'react';
import clsx from 'clsx';

import type { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import type { HTMLProps } from '@base-ui/react/types';
import { mergeProps } from '@base-ui/react/merge-props';

import type { NumberFieldOwnerState, NumberFieldProps } from './NumberField.types';
import type { NumberFieldClasses } from './numberFieldClasses';
import FormControl from '../FormControl';
import useSlot from '../utils/useSlot';
import { styled } from '../zero-styled';
import InputLabel from '../InputLabel';
import type { InputLabelProps } from '../InputLabel';
import FormHelperText from '../FormHelperText';
import { getRenderElementProps } from '../internal/RenderElement';
import { isRenderableNode } from './utils';

interface NumberFieldRootProps {
  baseProps: HTMLProps;
  baseState: BaseNumberField.Root.State;
  children: React.ReactNode;
  classes: Pick<NumberFieldClasses, 'root' | 'inputLabel' | 'formHelperText'>;
  hasHelperText: boolean;
  ownerState: NumberFieldOwnerState;
  externalForwardedProps: Pick<NumberFieldProps, 'slots' | 'slotProps'>;
}

const NumberFieldRoot = styled(FormControl, {
  name: 'MuiNumberField',
  slot: 'root',
})({});

const NumberFieldInputLabel = styled(InputLabel, {
  name: 'MuiNumberField',
  slot: 'inputLabel',
})({});

const NumberFieldFormHelperText = styled(FormHelperText, {
  name: 'MuiNumberField',
  slot: 'formHelperText',
})({});

// FormControl inspects its direct Input children to initialize label shrink during SSR.
// The actual input is nested, so this marker exposes its value and start adornment.
function SSRInitialFilled(_: { value: string; startAdornment?: React.ReactNode }) {
  return null;
}
SSRInitialFilled.muiName = 'Input';

/**
 * @ignore - internal component.
 */
const NumberFieldRootSlot = React.forwardRef(
  (props: NumberFieldRootProps, ref: React.Ref<HTMLDivElement>) => {
    const {
      baseProps,
      baseState,
      children,
      classes,
      hasHelperText,
      ownerState,
      externalForwardedProps,
    } = props;
    const { id, label, helperText } = ownerState;
    const { slots } = externalForwardedProps;

    const hasLabel = isRenderableNode(label);
    const labelId = hasLabel && id ? `${id}-label` : undefined;

    const [RootSlot, rootProps] = useSlot('root', {
      elementType: NumberFieldRoot,
      externalForwardedProps,
      ownerState,
      className: clsx(classes.root, ownerState.className),
      ref,
      getSlotProps: (externalHandlers) => mergeProps(baseProps, externalHandlers),
      additionalProps: { color: ownerState.color },
      // FormControl's internal component prop preserves its styles and context.
      // A replacement slots.root bypasses this render bridge.
      internalForwardedProps: getRenderElementProps('component', ownerState.render, baseState),
    });

    const [InputLabelSlot, inputLabelSlotProps] = useSlot('inputLabel', {
      elementType: NumberFieldInputLabel,
      externalForwardedProps,
      ownerState,
      className: classes.inputLabel,
    });

    const [FormHelperTextSlot, formHelperTextSlotProps] = useSlot('formHelperText', {
      elementType: NumberFieldFormHelperText,
      externalForwardedProps,
      ownerState,
      className: classes.formHelperText,
    });

    const { render: inputLabelRender, ...inputLabelProps } = inputLabelSlotProps;
    const { render: formHelperTextRender, ...formHelperTextProps } = formHelperTextSlotProps;

    // A split stepper or a start scrub handle also occupies the label's space.
    const adornedStart =
      ownerState.controlsPosition === 'split' ||
      ownerState.scrubAreaPosition === 'start' ||
      isRenderableNode(ownerState.startAdornment);

    // These props reach the label, input and helper text through the FormControl context,
    // so they come after the slot props to keep them in sync with the steppers and input.
    return (
      <RootSlot
        {...rootProps}
        disabled={ownerState.disabled}
        error={ownerState.error}
        fullWidth={ownerState.fullWidth}
        required={ownerState.required}
        size={ownerState.size}
        variant={ownerState.variant}
      >
        <SSRInitialFilled value={baseState.inputValue} startAdornment={adornedStart} />
        {hasLabel && (
          <InputLabelSlot
            id={labelId}
            {...(inputLabelProps as InputLabelProps)}
            {...getRenderElementProps('component', inputLabelRender, baseState, slots?.inputLabel)}
          >
            {label}
          </InputLabelSlot>
        )}
        {children}
        {hasHelperText && (
          <FormHelperTextSlot
            {...formHelperTextProps}
            {...getRenderElementProps('component', formHelperTextRender, baseState)}
          >
            {helperText}
          </FormHelperTextSlot>
        )}
      </RootSlot>
    );
  },
);

export default NumberFieldRootSlot;
