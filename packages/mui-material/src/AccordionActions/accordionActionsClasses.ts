import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import { createGetUtilityClass } from '../utils/createUtilityClasses';

export interface AccordionActionsClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element unless `disableSpacing={true}`. */
  spacing: string;
}

export type AccordionActionsClassKey = keyof AccordionActionsClasses;

export const getAccordionActionsUtilityClass = createGetUtilityClass('MuiAccordionActions');

const accordionActionsClasses: AccordionActionsClasses = generateUtilityClasses(
  'MuiAccordionActions',
  ['root', 'spacing'],
);

export default accordionActionsClasses;
