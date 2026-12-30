import createUtilityClasses from '../utils/createUtilityClasses';

export interface CardMediaClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element if `component="video, audio, picture, iframe, or img"`. */
  media: string;
  /** Styles applied to the root element if `component="picture or img"`. */
  img: string;
}

export type CardMediaClassKey = keyof CardMediaClasses;

const [cardMediaClasses, getCardMediaUtilityClass]: [CardMediaClasses, (slot: string) => string] =
  createUtilityClasses('MuiCardMedia', ['root', 'media', 'img']);

export { getCardMediaUtilityClass };

export default cardMediaClasses;
