import createUtilityClasses from '../utils/createUtilityClasses';

export interface ListClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element unless `disablePadding={true}`. */
  padding: string;
  /** Styles applied to the root element if dense. */
  dense: string;
  /** Styles applied to the root element if a `subheader` is provided. */
  subheader: string;
}

export type ListClassKey = keyof ListClasses;

const [listClasses, getListUtilityClass]: [ListClasses, (slot: string) => string] =
  createUtilityClasses('MuiList', ['root', 'padding', 'dense', 'subheader']);

export { getListUtilityClass };

export default listClasses;
