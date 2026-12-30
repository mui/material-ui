import createUtilityClasses from '../utils/createUtilityClasses';

export interface StepIconClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the SVG text element. */
  text: string;
  /** State class applied to the root element if `active={true}`. */
  active: string;
  /** State class applied to the root element if `completed={true}`. */
  completed: string;
  /** State class applied to the root element if `error={true}`. */
  error: string;
}

export type StepIconClassKey = keyof StepIconClasses;

const [stepIconClasses, getStepIconUtilityClass]: [StepIconClasses, (slot: string) => string] =
  createUtilityClasses('MuiStepIcon', ['root', 'active', 'completed', 'error', 'text']);

export { getStepIconUtilityClass };

export default stepIconClasses;
