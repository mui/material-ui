import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import { createGetUtilityClass } from '../utils/createUtilityClasses';

export interface ListItemIconClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element when the parent `ListItem` uses `alignItems="flex-start"`. */
  alignItemsFlexStart: string;
}

export type ListItemIconClassKey = keyof ListItemIconClasses;

export const getListItemIconUtilityClass = createGetUtilityClass('MuiListItemIcon');

const listItemIconClasses: ListItemIconClasses = generateUtilityClasses('MuiListItemIcon', [
  'root',
  'alignItemsFlexStart',
]);

export default listItemIconClasses;
