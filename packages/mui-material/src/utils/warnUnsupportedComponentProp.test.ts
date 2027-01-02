import { afterEach, describe, it, expect } from 'vitest';
import warnUnsupportedComponentProp, { resetWarningFlags } from './warnUnsupportedComponentProp';

describe('warnUnsupportedComponentProp', () => {
  afterEach(() => {
    resetWarningFlags();
  });

  it.each([
    { source: 'the component', slotName: undefined, prop: 'component', instead: 'render' },
    {
      source: 'the root slot',
      slotName: 'root',
      prop: 'slotProps.root.component',
      instead: 'render',
    },
    {
      source: 'another slot',
      slotName: 'track',
      prop: 'slotProps.track.component',
      instead: 'slotProps.track.render',
    },
  ])('points to $instead when $source receives component', ({ slotName, prop, instead }) => {
    expect(() => {
      warnUnsupportedComponentProp('Meter', { component: 'section' }, slotName);
    }).toErrorDev([
      `MUI: Meter doesn't support the \`${prop}\` prop. Use the \`${instead}\` prop instead.`,
    ]);
  });

  it('logs the same message only once', () => {
    expect(() => {
      warnUnsupportedComponentProp('Meter', { component: 'section' });
      warnUnsupportedComponentProp('Meter', { component: 'article' });
    }).toErrorDev(["MUI: Meter doesn't support the `component` prop."]);
  });

  it('logs nothing when component is not set', () => {
    expect(() => {
      warnUnsupportedComponentProp('Meter', undefined);
      warnUnsupportedComponentProp('Meter', { component: undefined });
    }).not.toErrorDev();
  });
});
