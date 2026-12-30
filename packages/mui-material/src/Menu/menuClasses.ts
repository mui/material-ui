import createUtilityClasses from '../utils/createUtilityClasses';

export interface MenuClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the Paper component. */
  paper: string;
  /** Styles applied to the List component via `MenuList`. */
  list: string;
}

export type MenuClassKey = keyof MenuClasses;

const [menuClasses, getMenuUtilityClass]: [MenuClasses, (slot: string) => string] =
  createUtilityClasses('MuiMenu', ['root', 'paper', 'list']);

export { getMenuUtilityClass };

export default menuClasses;
