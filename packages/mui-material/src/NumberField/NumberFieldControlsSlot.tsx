import * as React from 'react';
import type { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import InputAdornment from '../InputAdornment';
import type { InputAdornmentProps } from '../InputAdornment';
import { styled } from '../zero-styled';
import useSlot from '../utils/useSlot';
import type { NumberFieldOwnerState, NumberFieldProps } from './NumberField.types';
import filledSplitEndAdornmentOffset from './utils/filledSplitEndAdornmentOffset';
import { getRenderElementProps } from '../internal/RenderElement';

interface NumberFieldControlsSlotProps {
  position: InputAdornmentProps['position'];
  children: React.ReactNode;
  className: string;
  baseState: BaseNumberField.Root.State;
  ownerState: NumberFieldOwnerState;
  externalForwardedProps: Pick<NumberFieldProps, 'slots' | 'slotProps'>;
}

const NumberFieldControls = styled(InputAdornment, {
  name: 'MuiNumberField',
  slot: 'controls',
})<{ ownerState: NumberFieldOwnerState & Pick<InputAdornmentProps, 'position'> }>({
  variants: [
    filledSplitEndAdornmentOffset,
    {
      props: { controlsPosition: 'stacked' },
      style: {
        flexDirection: 'column',
        alignItems: 'stretch',
        alignSelf: 'stretch',
        height: 'auto',
        maxHeight: 'none',
        // Let the input set the field height, then divide it between the two buttons.
        // The default buttons size themselves; this covers buttons replaced through `slots`.
        '& > *': {
          flex: '1 1 0',
          height: 0,
          minHeight: 0,
          '& > svg': { maxHeight: '100%' },
        },
      },
    },
  ],
});

/**
 * @ignore - internal component.
 */
export default function NumberFieldControlsSlot(props: NumberFieldControlsSlotProps) {
  const { position, children, className, baseState, ownerState, externalForwardedProps } = props;
  // Split controls share one slot, so its callback needs the position of each button group.
  const controlsOwnerState = { ...ownerState, position };
  const [ControlsSlot, controlsSlotProps] = useSlot('controls', {
    elementType: NumberFieldControls,
    externalForwardedProps,
    ownerState: controlsOwnerState,
    className,
    additionalProps: { position },
  });
  const { render, ...controlsProps } = controlsSlotProps;

  return (
    <ControlsSlot
      {...controlsProps}
      // A disabled stepper ignores pointer events, so the press lands on the controls.
      // Keep the focus in the input, as an enabled stepper does.
      onMouseDown={(event: React.MouseEvent<HTMLDivElement>) => {
        controlsProps.onMouseDown?.(event);
        event.preventDefault();
      }}
      position={position}
      {...getRenderElementProps(
        'component',
        render,
        baseState,
        externalForwardedProps.slots?.controls,
      )}
    >
      {children}
    </ControlsSlot>
  );
}
