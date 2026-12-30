import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import { createGetUtilityClass } from '../utils/createUtilityClasses';

export interface ListItemAvatarClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element when the parent `ListItem` uses `alignItems="flex-start"`. */
  alignItemsFlexStart: string;
}

export type ListItemAvatarClassKey = keyof ListItemAvatarClasses;

export const getListItemAvatarUtilityClass = createGetUtilityClass('MuiListItemAvatar');

const listItemAvatarClasses: ListItemAvatarClasses = generateUtilityClasses('MuiListItemAvatar', [
  'root',
  'alignItemsFlexStart',
]);

export default listItemAvatarClasses;
