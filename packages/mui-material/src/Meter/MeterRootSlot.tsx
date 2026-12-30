import * as React from 'react';
import { mergeProps } from '@base-ui/react/merge-props';
import type { Meter as BaseMeter } from '@base-ui/react/meter';
import type { HTMLProps } from '@base-ui/react/types';
import { getRenderElementProps } from '../internal/RenderElement';
import useSlot from '../utils/useSlot';
import { styled } from '../zero-styled';
import type { MeterOwnerState, MeterProps } from './Meter.types';

const MeterRoot = styled('div', {
  name: 'MuiMeter',
  slot: 'root',
})({
  display: 'grid',
  gridTemplateColumns: '1fr auto',
  alignItems: 'baseline',
  columnGap: 16,
  rowGap: 8,
});

interface MeterRootSlotProps {
  baseProps: HTMLProps;
  baseState: BaseMeter.Root.State;
  className: string;
  externalForwardedProps: Pick<MeterProps, 'slots' | 'slotProps'>;
  ownerState: MeterOwnerState;
}

/**
 * @ignore - internal component.
 */
const MeterRootSlot = React.forwardRef(function MeterRootSlot(
  props: MeterRootSlotProps,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const { baseProps, baseState, className, externalForwardedProps, ownerState } = props;

  const [RootSlot, rootProps] = useSlot('root', {
    ref,
    elementType: MeterRoot,
    externalForwardedProps,
    ownerState,
    className,
    getSlotProps: (externalHandlers) => mergeProps(baseProps, externalHandlers),
    internalForwardedProps: getRenderElementProps('as', ownerState.render, baseState),
  });

  // JSX children win over a `children` prop from JavaScript, which would otherwise replace the
  // slots and the hidden text that Base UI adds for NVDA to announce the name.
  return <RootSlot {...rootProps}>{baseProps.children}</RootSlot>;
});

export default MeterRootSlot;
