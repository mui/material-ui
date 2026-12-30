import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import { createGetUtilityClass } from '../utils/createUtilityClasses';

export interface SnackbarContentClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the message wrapper element. */
  message: string;
  /** Styles applied to the action wrapper element if `action` is provided. */
  action: string;
}

export type SnackbarContentClassKey = keyof SnackbarContentClasses;

export const getSnackbarContentUtilityClass = createGetUtilityClass('MuiSnackbarContent');

const snackbarContentClasses: SnackbarContentClasses = generateUtilityClasses(
  'MuiSnackbarContent',
  ['root', 'message', 'action'],
);

export default snackbarContentClasses;
