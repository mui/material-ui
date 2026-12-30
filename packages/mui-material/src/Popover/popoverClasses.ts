import createUtilityClasses from '../utils/createUtilityClasses';

export interface PopoverClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the Paper component. */
  paper: string;
}

export type PopoverClassKey = keyof PopoverClasses;

const [popoverClasses, getPopoverUtilityClass]: [PopoverClasses, (slot: string) => string] =
  createUtilityClasses('MuiPopover', ['root', 'paper']);

export { getPopoverUtilityClass };

export default popoverClasses;
