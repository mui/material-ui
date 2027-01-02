import * as React from 'react';
import { expectType } from '@mui/types';
import type { Meter as BaseMeter } from '@base-ui/react/meter';
import Meter from '@mui/material/Meter';
import type { MeterOwnerState, MeterProps } from '@mui/material/Meter';

// The behavior props keep Base UI's types.
type BehaviorProp = 'format' | 'getAriaValueText' | 'locale' | 'max' | 'min' | 'render' | 'value';
function BehaviorProps(props: Pick<MeterProps, BehaviorProp>) {
  expectType<Pick<BaseMeter.Root.Props, BehaviorProp>, typeof props>(props);
  return null;
}

<Meter
  value={20}
  min={0}
  max={50}
  color="success"
  label={<strong>Storage</strong>}
  format={{ style: 'unit', unit: 'gigabyte' }}
  locale={['de-DE', new Intl.Locale('en-US')]}
  showValue
  renderValue={(formattedValue, value) => {
    expectType<string, typeof formattedValue>(formattedValue);
    expectType<number, typeof value>(value);
    return <em>{formattedValue}</em>;
  }}
  title="Storage"
  sx={{ width: 200 }}
/>;

// @ts-expect-error The value is required.
<Meter />;
// @ts-expect-error A meter always has a value, unlike an indeterminate progress bar.
<Meter value={null} />;
// @ts-expect-error A meter is not an input.
<Meter value={20} defaultValue={20} />;
// @ts-expect-error Use label and renderValue to set the content.
<Meter value={20}>Storage</Meter>;
// @ts-expect-error Custom colors need module augmentation.
<Meter value={20} color="brand" />;
// @ts-expect-error Base UI's className callback is not exposed. Use classes instead.
<Meter value={20} className={() => 'meter'} />;

<Meter value={20} render={<section ref={React.createRef<HTMLElement>()} />} />;
<Meter
  value={20}
  render={(props, state) => {
    expectType<BaseMeter.Root.State, typeof state>(state);
    return <section {...props} />;
  }}
/>;
// @ts-expect-error render takes an element or a callback, not a tag name.
<Meter value={20} render="section" />;
// @ts-expect-error Use render to change the root element.
<Meter value={20} component="section" />;

<Meter
  value={20}
  slots={{ track: 'section' }}
  slotProps={{
    root: { id: 'storage' },
    label: { render: <strong />, sx: { fontWeight: 'bold' } },
    value: (ownerState) => {
      expectType<MeterOwnerState, typeof ownerState>(ownerState);
      expectType<number, typeof ownerState.max>(ownerState.max);
      return { title: `${ownerState.value} of ${ownerState.max}` };
    },
    track: { render: (props) => <section {...props} /> },
    indicator: { children: <span /> },
  }}
/>;
// @ts-expect-error Use the component's render prop to change the root element.
<Meter value={20} slotProps={{ root: { render: <section /> } }} />;
// @ts-expect-error Use render to change a slot's element.
<Meter value={20} slotProps={{ track: { component: 'section' } }} />;
// @ts-expect-error Slot callbacks also cannot return component.
<Meter value={20} slotProps={{ track: () => ({ component: 'section' }) }} />;
// @ts-expect-error Use the component's color prop to change the color of every slot.
<Meter value={20} slotProps={{ track: { color: 'secondary' } }} />;
// @ts-expect-error Slot callbacks also cannot return color.
<Meter value={20} slotProps={{ indicator: () => ({ color: 'secondary' }) }} />;
// @ts-expect-error Use label to set the label content.
<Meter value={20} slotProps={{ label: { children: 'Storage' } }} />;
// @ts-expect-error Use renderValue to change the value text, including from slot callbacks.
<Meter value={20} slotProps={{ value: () => ({ children: '20 GB' }) }} />;
