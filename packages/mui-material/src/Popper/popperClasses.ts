import createUtilityClasses from '../utils/createUtilityClasses';

export interface PopperClasses {
  /** Class name applied to the root element. */
  root: string;
}

export type PopperClassKey = keyof PopperClasses;

const [popperClasses, getPopperUtilityClass]: [PopperClasses, (slot: string) => string] =
  createUtilityClasses('MuiPopper', ['root']);

export { getPopperUtilityClass };

export default popperClasses;
