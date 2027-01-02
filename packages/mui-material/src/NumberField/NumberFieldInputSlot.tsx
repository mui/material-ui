import * as React from 'react';

import { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import { mergeProps } from '@base-ui/react/merge-props';

import type { NumberFieldOwnerState, NumberFieldProps } from './NumberField.types';
import type { NumberFieldClasses } from './numberFieldClasses';
import useSlot from '../utils/useSlot';
import OutlinedInput from '../OutlinedInput';
import type { OutlinedInputProps } from '../OutlinedInput';
import FilledInput from '../FilledInput';
import Input from '../Input';
import InputAdornment from '../InputAdornment';
import { useDefaultProps } from '../DefaultPropsProvider';
import inputBaseClasses from '../InputBase/inputBaseClasses';
import NumberFieldScrubAreaSlot from './NumberFieldScrubAreaSlot';
import { getControlElements, isRenderableNode } from './utils';
import filledSplitEndAdornmentOffset from './utils/filledSplitEndAdornmentOffset';
import type { ResolvedInputSlotProps } from './utils/resolveInputProps';
import type { Interpolation } from '../styles';
import NumberFieldStepper from './NumberFieldStepper';
import RenderElement from '../internal/RenderElement';
import NumberFieldInputRootSlot from './NumberFieldInputRootSlot';
import { styled } from '../zero-styled';

type NumberFieldSlotProps = NonNullable<NumberFieldProps['slotProps']>;

interface NumberFieldInputProps {
  baseProps: React.ComponentPropsWithRef<'input'>;
  baseState: BaseNumberField.Input.State;
  classes: Omit<NumberFieldClasses, 'scrubbing'>;
  helperTextId: string | undefined;
  labelId: string | undefined;
  ownerState: NumberFieldOwnerState;
  externalForwardedProps: {
    slots: NonNullable<NumberFieldProps['slots']>;
    slotProps: Omit<NumberFieldSlotProps, 'input'> & {
      input?: ResolvedInputSlotProps | undefined;
    };
  };
}

const NumberFieldStartAdornment = styled(InputAdornment, {
  name: 'MuiNumberField',
  slot: 'startAdornment',
})<{ ownerState: NumberFieldOwnerState }>({});

const NumberFieldEndAdornment = styled(InputAdornment, {
  name: 'MuiNumberField',
  slot: 'endAdornment',
})<{ ownerState: NumberFieldOwnerState }>({ variants: [filledSplitEndAdornmentOffset] });

const inputStyles: Interpolation<{ ownerState: NumberFieldOwnerState }> = {
  variants: [
    {
      props: { controlsPosition: 'split' },
      style: {
        [`& > .${inputBaseClasses.input}`]: { textAlign: 'center' },
      },
    },
  ],
};

const variantComponent = {
  standard: styled(Input, { name: 'MuiNumberField', slot: 'input' })(inputStyles),
  filled: styled(FilledInput, { name: 'MuiNumberField', slot: 'input' })(inputStyles),
  outlined: styled(OutlinedInput, { name: 'MuiNumberField', slot: 'input' })(inputStyles),
};

const variantName = {
  standard: 'MuiInput',
  filled: 'MuiFilledInput',
  outlined: 'MuiOutlinedInput',
};

/**
 * The Material input root is Base UI's Group. The native input receives Base UI's editing props.
 * @ignore - internal component.
 */
function NumberFieldInputSlot(props: NumberFieldInputProps) {
  const {
    baseProps,
    baseState,
    classes,
    helperTextId,
    labelId,
    ownerState,
    externalForwardedProps,
  } = props;
  const { inputValue } = baseState;
  const { autoFocus, variant, label, id, fullWidth, inputRef, placeholder } = ownerState;

  const InputComponent = variantComponent[variant];
  const inputLabelSlotProps = externalForwardedProps.slotProps.inputLabel;
  const inputAdditionalProps: Pick<OutlinedInputProps, 'label' | 'notched'> = {};

  // The notch takes its width from the label and follows any explicit shrink setting.
  if (variant === 'outlined') {
    if (
      inputLabelSlotProps &&
      'shrink' in inputLabelSlotProps &&
      typeof inputLabelSlotProps.shrink !== 'undefined'
    ) {
      inputAdditionalProps.notched = inputLabelSlotProps.shrink;
    }
    // A label that renders nothing must not open a gap in the border.
    inputAdditionalProps.label = isRenderableNode(label) ? label : undefined;
  }

  const [InputSlot, { render: inputRender, ...materialInputProps }] = useSlot('input', {
    elementType: InputComponent,
    externalForwardedProps,
    additionalProps: inputAdditionalProps,
    ownerState,
    className: classes.input,
  });

  // Name the group after the field so screen readers announce it with the steppers.
  // An explicit aria-labelledby wins, then aria-label, then the visible label.
  const groupLabelledBy =
    ownerState['aria-labelledby'] ?? (ownerState['aria-label'] ? undefined : labelId);
  const groupName = {
    'aria-label': groupLabelledBy ? undefined : ownerState['aria-label'],
    'aria-labelledby': groupLabelledBy,
  };

  const customInput = externalForwardedProps.slots.input;
  const groupRender = customInput ? undefined : inputRender;
  // Clear the themed root so Group can use input.render. A root supplied in slot props still wins.
  const inputSlots = groupRender
    ? { root: undefined, ...materialInputProps.slots }
    : materialInputProps.slots;
  const { slots: materialSlots, slotProps: variantDefaultSlotProps } = useDefaultProps<
    Pick<OutlinedInputProps, 'slots' | 'slotProps'>
  >({
    props: { slots: inputSlots },
    // The selected variant can supply its root through theme defaults.
    // eslint-disable-next-line mui/material-ui-name-matches-component-name
    name: variantName[variant],
  });
  const materialRootComponent = customInput ? undefined : materialSlots?.root;
  // Use `as` to apply the variant's root styles to Group. When a root slot is supplied,
  // Group renders it directly and forwards its props and ref.
  const materialSlotProps = customInput
    ? materialInputProps.slotProps
    : {
        ...materialInputProps.slotProps,
        root: {
          ...groupName,
          ...materialInputProps.slotProps?.root,
          ...(!materialRootComponent && { as: NumberFieldInputRootSlot }),
          numberFieldInputRoot: {
            render: groupRender,
            rootComponent: materialRootComponent,
          },
        },
      };

  // InputBase spreads its themed `slotProps.input` over `inputProps`, which would replace
  // Base UI's handlers. Merge those defaults into the native input props instead.
  const { slotProps: inputBaseDefaultSlotProps } = useDefaultProps<
    Pick<OutlinedInputProps, 'slotProps'>
  >({
    props: {},
    // eslint-disable-next-line mui/material-ui-name-matches-component-name
    name: 'MuiInputBase',
  });
  const inputBaseThemeInput = inputBaseDefaultSlotProps?.input;
  const variantThemeInput = variantDefaultSlotProps?.input;
  // InputBase spreads `slotProps.input` without resolving callbacks, so only objects apply.
  const themeInputProps = {
    ...(typeof inputBaseThemeInput === 'object' && inputBaseThemeInput),
    ...(typeof variantThemeInput === 'object' && variantThemeInput),
  };

  const [HtmlInputSlot, { render: htmlInputRender, ...htmlInputProps }] = useSlot('htmlInput', {
    elementType: 'input',
    externalForwardedProps,
    ownerState,
    className: classes.htmlInput,
    getSlotProps: (externalHandlers) => {
      // An unspecified Base UI validation state must not clear Material's aria-invalid.
      const { 'aria-invalid': ariaInvalid, ...restBaseProps } = baseProps;

      // Consumer handlers run first so they can cancel Base UI's action, and theme handlers run last.
      // Base UI's values override the theme's. useSlot merges the refs.
      return mergeProps(
        themeInputProps,
        ariaInvalid === undefined ? restBaseProps : baseProps,
        externalHandlers,
      );
    },
  });

  const scrubArea = ownerState.scrubAreaPosition !== false && (
    <NumberFieldScrubAreaSlot
      position={ownerState.scrubAreaPosition}
      baseState={baseState}
      ownerState={ownerState}
      classes={classes}
      externalForwardedProps={externalForwardedProps}
    />
  );

  const stepperProps = {
    inputId: baseProps.id,
    inputState: baseState,
    classes,
    ownerState,
    externalForwardedProps,
  };

  const consumerStartAdornment = isRenderableNode(ownerState.startAdornment) && (
    <NumberFieldStartAdornment
      position="start"
      className={classes.startAdornment}
      ownerState={ownerState}
    >
      {ownerState.startAdornment}
    </NumberFieldStartAdornment>
  );
  const consumerEndAdornment = isRenderableNode(ownerState.endAdornment) && (
    <NumberFieldEndAdornment
      position="end"
      className={classes.endAdornment}
      ownerState={ownerState}
    >
      {ownerState.endAdornment}
    </NumberFieldEndAdornment>
  );

  const { startControls, endControls } = getControlElements({
    IncrementButton: <NumberFieldStepper direction="increment" {...stepperProps} />,
    DecrementButton: <NumberFieldStepper direction="decrement" {...stepperProps} />,
    classes,
    ownerState,
    baseState,
    externalForwardedProps,
  });

  const startScrubArea = ownerState.scrubAreaPosition === 'start' && scrubArea;
  const endScrubArea = ownerState.scrubAreaPosition === 'end' && scrubArea;

  // Fixed child positions keep consumer adornments mounted when controls move.
  // An empty start fragment would still count as an adornment and shrink the label.
  const startAdornment =
    startControls || startScrubArea || consumerStartAdornment ? (
      <React.Fragment>
        {startControls}
        {startScrubArea}
        {consumerStartAdornment}
      </React.Fragment>
    ) : null;
  const endAdornment =
    endControls || endScrubArea || consumerEndAdornment ? (
      <React.Fragment>
        {consumerEndAdornment}
        {endScrubArea}
        {endControls}
      </React.Fragment>
    ) : null;

  const inputStateProps = {
    disabled: ownerState.disabled,
    readOnly: ownerState.readOnly,
  };

  // Apply behavioral flags after native consumer props, preserving merged handlers and refs.
  const finalHtmlInputProps = {
    ...htmlInputProps,
    ...inputStateProps,
    required: ownerState.required,
    ...(htmlInputRender && {
      internalRender: htmlInputRender,
      internalRenderState: baseState,
    }),
  };
  const { ownerState: htmlInputOwnerState, ...themedInputOverride } =
    finalHtmlInputProps as typeof finalHtmlInputProps & { ownerState?: unknown };

  const input = (
    <InputSlot
      aria-describedby={helperTextId}
      autoFocus={autoFocus}
      fullWidth={fullWidth}
      value={inputValue}
      id={id}
      inputRef={inputRef}
      onBlur={ownerState.onBlur}
      onFocus={ownerState.onFocus}
      placeholder={placeholder}
      {...materialInputProps}
      slots={{
        input: externalForwardedProps.slots.htmlInput ? HtmlInputSlot : undefined,
        ...inputSlots,
        ...(materialRootComponent && { root: NumberFieldInputRootSlot }),
      }}
      slotProps={{
        ...materialSlotProps,
        // Takes precedence over the themed `slotProps.input`, which is already merged in.
        // FilledInput supplies the input's ownerState here.
        input: themedInputOverride,
      }}
      // Use inputComponent so htmlInput.render keeps the variant's input styles.
      {...(htmlInputRender && { inputComponent: RenderElement })}
      startAdornment={startAdornment}
      endAdornment={endAdornment}
      {...inputStateProps}
      inputProps={finalHtmlInputProps}
    />
  );

  // Let a replacement input choose its own root and pass Group props through to it.
  return customInput ? <BaseNumberField.Group {...groupName} render={input} /> : input;
}

export default NumberFieldInputSlot;
