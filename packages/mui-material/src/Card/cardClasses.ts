import createUtilityClasses from '../utils/createUtilityClasses';

export interface CardClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type CardClassKey = keyof CardClasses;

const [cardClasses, getCardUtilityClass]: [CardClasses, (slot: string) => string] =
  createUtilityClasses('MuiCard', ['root']);

export { getCardUtilityClass };

export default cardClasses;
