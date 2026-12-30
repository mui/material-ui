import createUtilityClasses from '../utils/createUtilityClasses';

export interface CardActionAreaClasses {
  /** Styles applied to the root element. */
  root: string;
  /** State class applied to the ButtonBase root element if the action area is keyboard focused. */
  focusVisible: string;
  /** Styles applied to the overlay that covers the action area when it is keyboard focused. */
  focusHighlight: string;
}

export type CardActionAreaClassKey = keyof CardActionAreaClasses;

const [cardActionAreaClasses, getCardActionAreaUtilityClass]: [
  CardActionAreaClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiCardActionArea', ['root', 'focusVisible', 'focusHighlight']);

export { getCardActionAreaUtilityClass };

export default cardActionAreaClasses;
