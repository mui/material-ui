import responsivePropType from '../responsivePropType';
import style from '../style';
import type { PropsFor, SimpleStyleFunction, TransformFunction } from '../style';
import compose from '../compose';
import { createUnaryUnit, getValue } from '../spacing';
import { handleBreakpoints } from '../breakpoints';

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

// Marked as pure so bundlers can drop the style functions an app doesn't use.
export const border = /* @__PURE__ */ createBorderStyle('border', borderTransform);
export const borderTop = /* @__PURE__ */ createBorderStyle('borderTop', borderTransform);
export const borderRight = /* @__PURE__ */ createBorderStyle('borderRight', borderTransform);
export const borderBottom = /* @__PURE__ */ createBorderStyle('borderBottom', borderTransform);
export const borderLeft = /* @__PURE__ */ createBorderStyle('borderLeft', borderTransform);
export const borderColor = /* @__PURE__ */ createBorderStyle('borderColor');
export const borderTopColor = /* @__PURE__ */ createBorderStyle('borderTopColor');
export const borderRightColor = /* @__PURE__ */ createBorderStyle('borderRightColor');
export const borderBottomColor = /* @__PURE__ */ createBorderStyle('borderBottomColor');
export const borderLeftColor = /* @__PURE__ */ createBorderStyle('borderLeftColor');
export const outline = /* @__PURE__ */ createBorderStyle('outline', borderTransform);
export const outlineColor = /* @__PURE__ */ createBorderStyle('outlineColor');

export const borderRadius = ((props: any) => {
  if (props.borderRadius !== undefined && props.borderRadius !== null) {
    const transformer = createUnaryUnit(props.theme, 'shape.borderRadius', 4, 'borderRadius');
    const styleFromPropValue = (propValue: any) => ({
      borderRadius: getValue(transformer as any, propValue),
    });
    return handleBreakpoints(props, props.borderRadius, styleFromPropValue);
  }

  return null;
}) as unknown as SimpleStyleFunction<'borderRadius'>;

(borderRadius as any).propTypes =
  process.env.NODE_ENV !== 'production' ? { borderRadius: responsivePropType } : {};

(borderRadius as any).filterProps = ['borderRadius'];

const borders = /* @__PURE__ */ compose(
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
