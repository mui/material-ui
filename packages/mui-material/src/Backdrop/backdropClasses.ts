import createUtilityClasses from '../utils/createUtilityClasses';

export interface BackdropClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element if `invisible={true}`. */
  invisible: string;
}

export type BackdropClassKey = keyof BackdropClasses;

const [backdropClasses, getBackdropUtilityClass]: [BackdropClasses, (slot: string) => string] =
  createUtilityClasses('MuiBackdrop', ['root', 'invisible']);

export { getBackdropUtilityClass };

export default backdropClasses;
