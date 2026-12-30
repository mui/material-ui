import createUtilityClasses from '../utils/createUtilityClasses';

export interface ImageListItemClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to an `img` element to ensure it covers the item. */
  img: string;
  /** Styles applied to the root element if `variant="standard"`. */
  standard: string;
  /** Styles applied to the root element if `variant="woven"`. */
  woven: string;
  /** Styles applied to the root element if `variant="masonry"`. */
  masonry: string;
  /** Styles applied to the root element if `variant="quilted"`. */
  quilted: string;
}

export type ImageListItemClassKey = keyof ImageListItemClasses;

const [imageListItemClasses, getImageListItemUtilityClass]: [
  ImageListItemClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiImageListItem', [
  'root',
  'img',
  'standard',
  'woven',
  'masonry',
  'quilted',
]);

export { getImageListItemUtilityClass };

export default imageListItemClasses;
