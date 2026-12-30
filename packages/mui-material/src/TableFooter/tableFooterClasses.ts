import createUtilityClasses from '../utils/createUtilityClasses';

export interface TableFooterClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type TableFooterClassKey = keyof TableFooterClasses;

const [tableFooterClasses, getTableFooterUtilityClass]: [
  TableFooterClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiTableFooter', ['root']);

export { getTableFooterUtilityClass };

export default tableFooterClasses;
