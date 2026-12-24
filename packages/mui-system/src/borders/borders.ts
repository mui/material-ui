import style from '../style';
import type { PropsFor, SimpleStyleFunction, TransformFunction } from '../style';
import compose from '../compose';
import createUnaryStyle from '../spacing/createUnaryStyle';

/** @internal */
export function borderTransform(value: unknown) {
  if (typeof value !== 'number') {
    return value as string;
  }

  return `${value}px solid`;
}

function createBorderStyle<P extends string>(
  prop: P,
  transform?: (value: unknown) => unknown,
): SimpleStyleFunction<P> {
  return style({
    prop,
    themeKey: 'borders',
    transform: transform as TransformFunction | undefined,
  }) as unknown as SimpleStyleFunction<P>;
}

export const border = createBorderStyle('border', borderTransform);
export const borderTop = createBorderStyle('borderTop', borderTransform);
export const borderRight = createBorderStyle('borderRight', borderTransform);
export const borderBottom = createBorderStyle('borderBottom', borderTransform);
export const borderLeft = createBorderStyle('borderLeft', borderTransform);
export const borderColor = createBorderStyle('borderColor');
export const borderTopColor = createBorderStyle('borderTopColor');
export const borderRightColor = createBorderStyle('borderRightColor');
export const borderBottomColor = createBorderStyle('borderBottomColor');
export const borderLeftColor = createBorderStyle('borderLeftColor');
export const outline = createBorderStyle('outline', borderTransform);
export const outlineColor = createBorderStyle('outlineColor');

export const borderRadius = createUnaryStyle(
  'borderRadius',
  'shape.borderRadius',
  4,
  (borderRadius) => ({ borderRadius }),
);

const borders = compose(
  border,
  borderTop,
  borderRight,
  borderBottom,
  borderLeft,
  borderColor,
  borderTopColor,
  borderRightColor,
  borderBottomColor,
  borderLeftColor,
  borderRadius,
  outline,
  outlineColor,
) as unknown as SimpleStyleFunction<
  | 'border'
  | 'borderTop'
  | 'borderRight'
  | 'borderBottom'
  | 'borderLeft'
  | 'borderColor'
  | 'borderRadius'
>;

export type BordersProps = PropsFor<typeof borders>;

export default borders;
