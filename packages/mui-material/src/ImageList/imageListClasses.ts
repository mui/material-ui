import createUtilityClasses from '../utils/createUtilityClasses';

export interface ImageListClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element if `variant="masonry"`. */
  masonry: string;
  /** Styles applied to the root element if `variant="quilted"`. */
  quilted: string;
  /** Styles applied to the root element if `variant="standard"`. */
  standard: string;
  /** Styles applied to the root element if `variant="woven"`. */
  woven: string;
}

export type ImageListClassKey = keyof ImageListClasses;

const [imageListClasses, getImageListUtilityClass]: [ImageListClasses, (slot: string) => string] =
  createUtilityClasses('MuiImageList', ['root', 'masonry', 'quilted', 'standard', 'woven']);

export { getImageListUtilityClass };

export default imageListClasses;
