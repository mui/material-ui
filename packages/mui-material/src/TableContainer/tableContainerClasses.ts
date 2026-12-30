import createUtilityClasses from '../utils/createUtilityClasses';

export interface TableContainerClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type TableContainerClassKey = keyof TableContainerClasses;

const [tableContainerClasses, getTableContainerUtilityClass]: [
  TableContainerClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiTableContainer', ['root']);

export { getTableContainerUtilityClass };

export default tableContainerClasses;
