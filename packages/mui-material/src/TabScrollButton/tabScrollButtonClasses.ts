import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import { createGetUtilityClass } from '../utils/createUtilityClasses';

export interface TabScrollButtonClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element if `orientation="vertical"`. */
  vertical: string;
  /** State class applied to the root element if `disabled={true}`. */
  disabled: string;
}

export type TabScrollButtonClassKey = keyof TabScrollButtonClasses;

export const getTabScrollButtonUtilityClass = createGetUtilityClass('MuiTabScrollButton');

const tabScrollButtonClasses: TabScrollButtonClasses = generateUtilityClasses(
  'MuiTabScrollButton',
  ['root', 'vertical', 'horizontal', 'disabled'],
);

export default tabScrollButtonClasses;
