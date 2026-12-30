import createUtilityClasses from '../utils/createUtilityClasses';

export interface DialogContentClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element if `dividers={true}`. */
  dividers: string;
}

export type DialogContentClassKey = keyof DialogContentClasses;

const [dialogContentClasses, getDialogContentUtilityClass]: [
  DialogContentClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiDialogContent', ['root', 'dividers']);

export { getDialogContentUtilityClass };

export default dialogContentClasses;
