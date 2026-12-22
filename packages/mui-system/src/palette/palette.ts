import style from '../style';
import type { PropsFor, SimpleStyleFunction } from '../style';
import compose from '../compose';

/** @internal */
export function paletteTransform(value: unknown, userValue: unknown) {
  if (userValue === 'grey') {
    return userValue;
  }
  return value;
}

// Marked as pure so bundlers can drop the style functions an app doesn't use.
export const color = /* @__PURE__ */ style({
  prop: 'color',
  themeKey: 'palette',
  transform: paletteTransform as any,
}) as unknown as SimpleStyleFunction<'color'>;

export const bgcolor = /* @__PURE__ */ style({
  prop: 'bgcolor',
  cssProperty: 'backgroundColor',
  themeKey: 'palette',
  transform: paletteTransform as any,
}) as unknown as SimpleStyleFunction<'bgcolor'>;

export const backgroundColor = /* @__PURE__ */ style({
  prop: 'backgroundColor',
  themeKey: 'palette',
  transform: paletteTransform as any,
}) as unknown as SimpleStyleFunction<'backgroundColor'>;

const palette = /* @__PURE__ */ compose(
  color,
  bgcolor,
  backgroundColor,
) as unknown as SimpleStyleFunction<'bgcolor' | 'color'>;

export type PaletteProps = PropsFor<typeof palette>;

export default palette;
