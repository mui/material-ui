import createUtilityClasses from '../utils/createUtilityClasses';

export interface StepContentClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element if `last={true}` (controlled by `Step`). */
  last: string;
  /** Styles applied to the Transition component. */
  transition: string;
}

export type StepContentClassKey = keyof StepContentClasses;

const [stepContentClasses, getStepContentUtilityClass]: [
  StepContentClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiStepContent', ['root', 'last', 'transition']);

export { getStepContentUtilityClass };

export default stepContentClasses;
