import createUtilityClasses from '../utils/createUtilityClasses';

export interface DialogActionsClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element unless `disableSpacing={true}`. */
  spacing: string;
}

export type DialogActionsClassKey = keyof DialogActionsClasses;

const [dialogActionsClasses, getDialogActionsUtilityClass]: [
  DialogActionsClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiDialogActions', ['root', 'spacing']);

export { getDialogActionsUtilityClass };

export default dialogActionsClasses;
