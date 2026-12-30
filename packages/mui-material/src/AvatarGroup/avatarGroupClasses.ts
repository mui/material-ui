import createUtilityClasses from '../utils/createUtilityClasses';

export interface AvatarGroupClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the avatar elements. */
  avatar: string;
}

export type AvatarGroupClassKey = keyof AvatarGroupClasses;

const [avatarGroupClasses, getAvatarGroupUtilityClass]: [
  AvatarGroupClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiAvatarGroup', ['root', 'avatar']);

export { getAvatarGroupUtilityClass };

export default avatarGroupClasses;
