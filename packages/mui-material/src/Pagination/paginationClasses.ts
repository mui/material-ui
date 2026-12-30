import createUtilityClasses from '../utils/createUtilityClasses';

export interface PaginationClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the ul element. */
  ul: string;
  /** Styles applied to the root element if `variant="outlined"`. */
  outlined: string;
  /** Styles applied to the root element if `variant="text"`. */
  text: string;
}

export type PaginationClassKey = keyof PaginationClasses;

const [paginationClasses, getPaginationUtilityClass]: [
  PaginationClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiPagination', ['root', 'ul', 'outlined', 'text']);

export { getPaginationUtilityClass };

export default paginationClasses;
