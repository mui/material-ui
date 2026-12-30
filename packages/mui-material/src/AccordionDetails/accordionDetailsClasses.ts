import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import { createGetUtilityClass } from '../utils/createUtilityClasses';

export interface AccordionDetailsClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type AccordionDetailsClassKey = keyof AccordionDetailsClasses;

export const getAccordionDetailsUtilityClass = createGetUtilityClass('MuiAccordionDetails');

const accordionDetailsClasses: AccordionDetailsClasses = generateUtilityClasses(
  'MuiAccordionDetails',
  ['root'],
);

export default accordionDetailsClasses;
