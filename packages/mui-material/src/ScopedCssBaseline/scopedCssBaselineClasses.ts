import createUtilityClasses from '../utils/createUtilityClasses';

export interface ScopedCssBaselineClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type ScopedCssBaselineClassKey = keyof ScopedCssBaselineClasses;

const [scopedCssBaselineClasses, getScopedCssBaselineUtilityClass] = createUtilityClasses(
  'MuiScopedCssBaseline',
  ['root'],
);

export { getScopedCssBaselineUtilityClass };

export default scopedCssBaselineClasses;
