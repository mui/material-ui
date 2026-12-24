import style from '../style';
import type { PropsFor, SimpleStyleFunction } from '../style';
import compose from '../compose';
import createUnaryStyle from '../spacing/createUnaryStyle';

export const gap = createUnaryStyle('gap', 'spacing', 8, (gap) => ({ gap }));
export const columnGap = createUnaryStyle('columnGap', 'spacing', 8, (columnGap) => ({
  columnGap,
}));
export const rowGap = createUnaryStyle('rowGap', 'spacing', 8, (rowGap) => ({ rowGap }));

export const gridColumn = style({
  prop: 'gridColumn',
}) as unknown as SimpleStyleFunction<'gridColumn'>;
export const gridRow = style({ prop: 'gridRow' }) as unknown as SimpleStyleFunction<'gridRow'>;
export const gridAutoFlow = style({
  prop: 'gridAutoFlow',
}) as unknown as SimpleStyleFunction<'gridAutoFlow'>;
export const gridAutoColumns = style({
  prop: 'gridAutoColumns',
}) as unknown as SimpleStyleFunction<'gridAutoColumns'>;
export const gridAutoRows = style({
  prop: 'gridAutoRows',
}) as unknown as SimpleStyleFunction<'gridAutoRows'>;
export const gridTemplateColumns = style({
  prop: 'gridTemplateColumns',
}) as unknown as SimpleStyleFunction<'gridTemplateColumns'>;
export const gridTemplateRows = style({
  prop: 'gridTemplateRows',
}) as unknown as SimpleStyleFunction<'gridTemplateRows'>;
export const gridTemplateAreas = style({
  prop: 'gridTemplateAreas',
}) as unknown as SimpleStyleFunction<'gridTemplateAreas'>;
export const gridArea = style({ prop: 'gridArea' }) as unknown as SimpleStyleFunction<'gridArea'>;

const grid = compose(
  gap,
  columnGap,
  rowGap,
  gridColumn,
  gridRow,
  gridAutoFlow,
  gridAutoColumns,
  gridAutoRows,
  gridTemplateColumns,
  gridTemplateRows,
  gridTemplateAreas,
  gridArea,
) as unknown as SimpleStyleFunction<
  | 'gap'
  | 'columnGap'
  | 'rowGap'
  | 'gridColumn'
  | 'gridRow'
  | 'gridAutoFlow'
  | 'gridAutoColumns'
  | 'gridAutoRows'
  | 'gridTemplateColumns'
  | 'gridTemplateRows'
  | 'gridTemplateAreas'
  | 'gridArea'
>;

export type CssGridProps = PropsFor<typeof grid>;

export default grid;
