import createUtilityClasses from '../utils/createUtilityClasses';

export interface ToolbarClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element unless `disableGutters={true}`. */
  gutters: string;
  /** Styles applied to the root element if `variant="regular"`. */
  regular: string;
  /** Styles applied to the root element if `variant="dense"`. */
  dense: string;
}

export type ToolbarClassKey = keyof ToolbarClasses;

const [toolbarClasses, getToolbarUtilityClass]: [ToolbarClasses, (slot: string) => string] =
  createUtilityClasses('MuiToolbar', ['root', 'gutters', 'regular', 'dense']);

export { getToolbarUtilityClass };

export default toolbarClasses;
