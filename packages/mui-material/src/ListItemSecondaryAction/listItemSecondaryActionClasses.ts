import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import { createGetUtilityClass } from '../utils/createUtilityClasses';

export interface ListItemSecondaryActionClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element when the parent `ListItem` has `disableGutters={true}`. */
  disableGutters: string;
}

export type ListItemSecondaryActionClassKey = keyof ListItemSecondaryActionClasses;

export const getListItemSecondaryActionClassesUtilityClass = createGetUtilityClass(
  'MuiListItemSecondaryAction',
);

const listItemSecondaryActionClasses: ListItemSecondaryActionClasses = generateUtilityClasses(
  'MuiListItemSecondaryAction',
  ['root', 'disableGutters'],
);

export default listItemSecondaryActionClasses;
