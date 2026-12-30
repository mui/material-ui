import createUtilityClasses from '../utils/createUtilityClasses';

export interface TableBodyClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type TableBodyClassKey = keyof TableBodyClasses;

const [tableBodyClasses, getTableBodyUtilityClass]: [TableBodyClasses, (slot: string) => string] =
  createUtilityClasses('MuiTableBody', ['root']);

export { getTableBodyUtilityClass };

export default tableBodyClasses;
