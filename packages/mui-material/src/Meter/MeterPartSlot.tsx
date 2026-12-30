import type * as React from 'react';
import { mergeProps } from '@base-ui/react/merge-props';
import type { Meter as BaseMeter } from '@base-ui/react/meter';
import type { HTMLProps } from '@base-ui/react/types';
import { getRenderElementProps } from '../internal/RenderElement';
import type { Interpolation, Theme } from '../styles';
import { getTransitionStyles } from '../transitions/utils';
import createSimplePaletteValueFilter from '../utils/createSimplePaletteValueFilter';
import memoTheme from '../utils/memoTheme';
import useSlot from '../utils/useSlot';
import { styled } from '../zero-styled';
import type { MeterOwnerState, MeterProps } from './Meter.types';

// Lighter than LinearProgress's track, so that the indicator stands out from it.
// On a dark page, the track needs more opacity to stay visible.
const TRACK_OPACITY = { light: 0.2, dark: 0.3 };

interface MeterPartStyleProps {
  ownerState: MeterOwnerState;
}

type MeterPaletteColor = Extract<keyof Theme['palette'], MeterOwnerState['color']>;

function getPaletteColors(theme: Theme) {
  return (
    Object.entries(theme.palette)
      .filter(createSimplePaletteValueFilter())
      // Object.entries types the keys as strings.
      .map(([color]) => color as MeterPaletteColor)
  );
}

const MeterLabel = styled('span', {
  name: 'MuiMeter',
  slot: 'label',
})<MeterPartStyleProps>(
  memoTheme(
    ({ theme }) =>
      ({
        ...theme.typography.body2,
        gridColumn: 1,
        color: (theme.vars || theme).palette.text.primary,
        variants: [{ props: { color: 'inherit' }, style: { color: 'inherit' } }],
      }) satisfies Interpolation<MeterPartStyleProps>,
  ),
);

const MeterValue = styled('span', {
  name: 'MuiMeter',
  slot: 'value',
})<MeterPartStyleProps>(
  memoTheme(
    ({ theme }) =>
      ({
        ...theme.typography.body2,
        gridColumn: 2,
        textAlign: 'end',
        color: (theme.vars || theme).palette.text.secondary,
        // Not lighter than the label: white text on a primary background has no contrast to spare.
        variants: [{ props: { color: 'inherit' }, style: { color: 'inherit' } }],
      }) satisfies Interpolation<MeterPartStyleProps>,
  ),
);

const MeterTrack = styled('div', {
  name: 'MuiMeter',
  slot: 'track',
})<MeterPartStyleProps>(
  memoTheme(
    ({ theme }) =>
      ({
        gridColumn: '1 / -1',
        position: 'relative',
        overflow: 'hidden',
        height: 4,
        '@media print': {
          colorAdjust: 'exact',
        },
        '@media (forced-colors: active)': {
          outline: '1px solid ButtonBorder',
        },
        variants: [
          ...getPaletteColors(theme).map((color) => {
            const { main } = (theme.vars || theme).palette[color];

            return {
              props: { color },
              style: {
                // Only the variable changes in dark mode, so a `backgroundColor` override always wins.
                '--Meter-trackColor': theme.alpha(main, TRACK_OPACITY.light),
                ...theme.applyStyles('dark', {
                  '--Meter-trackColor': theme.alpha(main, TRACK_OPACITY.dark),
                }),
                backgroundColor: 'var(--Meter-trackColor)',
              },
            };
          }),
          {
            props: { color: 'inherit' },
            style: {
              '&::before': {
                content: '""',
                position: 'absolute',
                inset: 0,
                backgroundColor: 'currentColor',
                opacity: TRACK_OPACITY.light,
                ...theme.applyStyles('dark', { opacity: TRACK_OPACITY.dark }),
              },
            },
          },
        ],
      }) satisfies Interpolation<MeterPartStyleProps>,
  ),
);

const MeterIndicator = styled('div', {
  name: 'MuiMeter',
  slot: 'indicator',
})<MeterPartStyleProps>(
  memoTheme(
    ({ theme }) =>
      ({
        position: 'relative',
        ...getTransitionStyles(theme, 'width', { duration: '.4s', easing: 'linear' }),
        variants: [
          ...getPaletteColors(theme).map((color) => ({
            props: { color },
            style: { backgroundColor: (theme.vars || theme).palette[color].main },
          })),
          {
            props: { color: 'inherit' },
            style: { backgroundColor: 'currentColor' },
          },
          {
            props: {}, // to override the colors above
            style: {
              '@media (forced-colors: active)': {
                // Otherwise the browser paints the indicator in the page color.
                forcedColorAdjust: 'none',
                backgroundColor: 'ButtonText',
              },
            },
          },
        ],
      }) satisfies Interpolation<MeterPartStyleProps>,
  ),
);

const partElements = {
  label: MeterLabel,
  value: MeterValue,
  track: MeterTrack,
  indicator: MeterIndicator,
};

interface MeterPartSlotProps {
  baseProps: HTMLProps;
  baseState: BaseMeter.Root.State;
  className: string;
  externalForwardedProps: Pick<MeterProps, 'slots' | 'slotProps'>;
  name: keyof typeof partElements;
  ownerState: MeterOwnerState;
}

/**
 * Renders a Base UI part that differs from the others only in its name and styles.
 * @ignore - internal component.
 */
function MeterPartSlot(props: MeterPartSlotProps) {
  const { baseProps, baseState, className, externalForwardedProps, name, ownerState } = props;

  const [PartSlot, { render, ...partProps }] = useSlot(name, {
    // The union of styled parts is too narrow for useSlot's generics.
    elementType: partElements[name] as React.ElementType,
    externalForwardedProps,
    ownerState,
    className,
    getSlotProps: (externalHandlers) => mergeProps(baseProps, externalHandlers),
  });

  return (
    <PartSlot
      {...partProps}
      {...getRenderElementProps('as', render, baseState, externalForwardedProps.slots?.[name])}
    />
  );
}

export default MeterPartSlot;
