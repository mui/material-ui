import createUtilityClasses from '../utils/createUtilityClasses';

export interface TableClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element if `stickyHeader={true}`. */
  stickyHeader: string;
}

export type TableClassKey = keyof TableClasses;

const [tableClasses, getTableUtilityClass]: [TableClasses, (slot: string) => string] =
  createUtilityClasses('MuiTable', ['root', 'stickyHeader']);

export { getTableUtilityClass };

export default tableClasses;
