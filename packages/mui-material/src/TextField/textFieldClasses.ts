import createUtilityClasses from '../utils/createUtilityClasses';

export interface TextFieldClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type TextFieldClassKey = keyof TextFieldClasses;

const [textFieldClasses, getTextFieldUtilityClass]: [TextFieldClasses, (slot: string) => string] =
  createUtilityClasses('MuiTextField', ['root']);

export { getTextFieldUtilityClass };

export default textFieldClasses;
