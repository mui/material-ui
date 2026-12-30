import createUtilityClasses from '../utils/createUtilityClasses';

export interface CardActionsClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element unless `disableSpacing={true}`. */
  spacing: string;
}

export type CardActionsClassKey = keyof CardActionsClasses;

const [cardActionsClasses, getCardActionsUtilityClass]: [
  CardActionsClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiCardActions', ['root', 'spacing']);

export { getCardActionsUtilityClass };

export default cardActionsClasses;
