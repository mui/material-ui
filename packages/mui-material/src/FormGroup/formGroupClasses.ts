import createUtilityClasses from '../utils/createUtilityClasses';

export interface FormGroupClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element if `row={true}`. */
  row: string;
  /** State class applied to the root element if `error={true}`. */
  error: string;
}

export type FormGroupClassKey = keyof FormGroupClasses;

const [formGroupClasses, getFormGroupUtilityClass]: [FormGroupClasses, (slot: string) => string] =
  createUtilityClasses('MuiFormGroup', ['root', 'row', 'error']);

export { getFormGroupUtilityClass };

export default formGroupClasses;
