import createUtilityClasses from '../utils/createUtilityClasses';
import type { FormGroupClasses } from '../FormGroup';

export type RadioGroupClassKey = keyof FormGroupClasses;

export type RadioGroupClasses = FormGroupClasses;

const [radioGroupClasses, getRadioGroupUtilityClass]: [
  RadioGroupClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiRadioGroup', ['root', 'row', 'error']);

export { getRadioGroupUtilityClass };

export default radioGroupClasses;
