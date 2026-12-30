import createUtilityClasses from '../utils/createUtilityClasses';

export interface CardHeaderClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the avatar element. */
  avatar: string;
  /** Styles applied to the action element. */
  action: string;
  /** Styles applied to the content wrapper element. */
  content: string;
  /** Styles applied to the title Typography element. */
  title: string;
  /** Styles applied to the subheader Typography element. */
  subheader: string;
}

export type CardHeaderClassKey = keyof CardHeaderClasses;

const [cardHeaderClasses, getCardHeaderUtilityClass]: [
  CardHeaderClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiCardHeader', [
  'root',
  'avatar',
  'action',
  'content',
  'title',
  'subheader',
]);

export { getCardHeaderUtilityClass };

export default cardHeaderClasses;
