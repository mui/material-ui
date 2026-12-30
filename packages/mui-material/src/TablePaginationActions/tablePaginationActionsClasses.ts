import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import { createGetUtilityClass } from '../utils/createUtilityClasses';

export interface TablePaginationActionsClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type TablePaginationActionsClassKey = keyof TablePaginationActionsClasses;

export const getTablePaginationActionsUtilityClass = createGetUtilityClass(
  'MuiTablePaginationActions',
);

const tablePaginationActionsClasses: TablePaginationActionsClasses = generateUtilityClasses(
  'MuiTablePaginationActions',
  ['root'],
);

export default tablePaginationActionsClasses;
