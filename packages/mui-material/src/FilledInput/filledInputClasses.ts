import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import { createGetUtilityClass } from '../utils/createUtilityClasses';
import { inputBaseClasses } from '../InputBase';

export interface FilledInputClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element if color secondary. */
  colorSecondary: string;
  /** Styles applied to the root element unless `disableUnderline={true}`. */
  underline: string;
  /** State class applied to the root element if the component is focused. */
  focused: string;
  /** State class applied to the root element if `disabled={true}`. */
  disabled: string;
  /** Styles applied to the root element if `startAdornment` is provided. */
  adornedStart: string;
  /** Styles applied to the root element if `endAdornment` is provided. */
  adornedEnd: string;
  /** State class applied to the root element if `error={true}`. */
  error: string;
  /** Styles applied to the root element if `size="small"`. */
  sizeSmall: string;
  /** Styles applied to the root element if `multiline={true}`. */
  multiline: string;
  /** Styles applied to the root element if `hiddenLabel={true}`. */
  hiddenLabel: string;
  /** Styles applied to the input element. */
  input: string;
}

export type FilledInputClassKey = keyof FilledInputClasses;

export const getFilledInputUtilityClass = createGetUtilityClass('MuiFilledInput');

const filledInputClasses: FilledInputClasses = {
  ...inputBaseClasses,
  ...generateUtilityClasses('MuiFilledInput', [
    'root',
    'underline',
    'input',
    'adornedStart',
    'adornedEnd',
    'sizeSmall',
    'multiline',
    'hiddenLabel',
  ]),
};

export default filledInputClasses;
