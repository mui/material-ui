import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import { createGetUtilityClass } from '../utils/createUtilityClasses';

export interface DialogContentTextClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type DialogContentTextClassKey = keyof DialogContentTextClasses;

export const getDialogContentTextUtilityClass = createGetUtilityClass('MuiDialogContentText');

const dialogContentTextClasses: DialogContentTextClasses = generateUtilityClasses(
  'MuiDialogContentText',
  ['root'],
);

export default dialogContentTextClasses;
