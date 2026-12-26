import { handleBreakpoints } from '../breakpoints';
import responsivePropType from '../responsivePropType';
import type { SimpleStyleFunction } from '../style';
import { createUnaryUnit, getValue } from './spacing';
import type { SpacingValueType } from './spacing';

export default function createUnaryStyle<Prop extends string>(
  prop: Prop,
  themeKey: string,
  defaultValue: number,
  toStyle: (value: SpacingValueType) => Record<Prop, SpacingValueType>,
): SimpleStyleFunction<Prop> {
  function fn(props: any) {
    const value = props[prop];
    if (value == null) {
      return null;
    }

    const transformer = createUnaryUnit(props.theme, themeKey, defaultValue, prop);
    return handleBreakpoints(props, value, (propValue) =>
      toStyle(getValue(transformer, propValue)),
    );
  }

  fn.propTypes = process.env.NODE_ENV !== 'production' ? { [prop]: responsivePropType } : {};
  fn.filterProps = [prop];

  return fn;
}
