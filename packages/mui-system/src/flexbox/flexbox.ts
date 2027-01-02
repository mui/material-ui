import style from '../style';
import type { PropsFor, SimpleStyleFunction } from '../style';
import compose from '../compose';

const createFlexStyle = <P extends string>(prop: P) =>
  style({ prop }) as unknown as SimpleStyleFunction<P>;

export const flexBasis = createFlexStyle('flexBasis');
export const flexDirection = createFlexStyle('flexDirection');
export const flexWrap = createFlexStyle('flexWrap');
export const justifyContent = createFlexStyle('justifyContent');
export const alignItems = createFlexStyle('alignItems');
export const alignContent = createFlexStyle('alignContent');
export const order = createFlexStyle('order');
export const flex = createFlexStyle('flex');
export const flexGrow = createFlexStyle('flexGrow');
export const flexShrink = createFlexStyle('flexShrink');
export const alignSelf = createFlexStyle('alignSelf');
export const justifyItems = createFlexStyle('justifyItems');
export const justifySelf = createFlexStyle('justifySelf');

const flexbox = compose(
  flexBasis,
  flexDirection,
  flexWrap,
  justifyContent,
  alignItems,
  alignContent,
  order,
  flex,
  flexGrow,
  flexShrink,
  alignSelf,
  justifyItems,
  justifySelf,
) as unknown as SimpleStyleFunction<
  | 'flexBasis'
  | 'flexDirection'
  | 'flexWrap'
  | 'justifyContent'
  | 'alignItems'
  | 'alignContent'
  | 'order'
  | 'flex'
  | 'flexGrow'
  | 'flexShrink'
  | 'alignSelf'
  | 'justifyItems'
  | 'justifySelf'
>;

export type FlexboxProps = PropsFor<typeof flexbox>;

export default flexbox;
