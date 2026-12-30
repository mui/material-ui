import createUtilityClasses from '../utils/createUtilityClasses';

export interface TableRowClasses {
  /** Styles applied to the root element. */
  root: string;
  /** State class applied to the root element if `selected={true}`. */
  selected: string;
  /** State class applied to the root element if `hover={true}`. */
  hover: string;
  /** Styles applied to the root element if table variant="head". */
  head: string;
  /** Styles applied to the root element if table variant="footer". */
  footer: string;
}

export type TableRowClassKey = keyof TableRowClasses;

const [tableRowClasses, getTableRowUtilityClass]: [TableRowClasses, (slot: string) => string] =
  createUtilityClasses('MuiTableRow', ['root', 'selected', 'hover', 'head', 'footer']);

export { getTableRowUtilityClass };

export default tableRowClasses;
