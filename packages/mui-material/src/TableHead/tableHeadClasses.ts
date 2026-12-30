import createUtilityClasses from '../utils/createUtilityClasses';

export interface TableHeadClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type TableHeadClassKey = keyof TableHeadClasses;

const [tableHeadClasses, getTableHeadUtilityClass]: [TableHeadClasses, (slot: string) => string] =
  createUtilityClasses('MuiTableHead', ['root']);

export { getTableHeadUtilityClass };

export default tableHeadClasses;
