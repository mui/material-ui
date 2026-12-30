import createUtilityClasses from '../utils/createUtilityClasses';

export interface StepperClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element if `orientation="horizontal"`. */
  horizontal: string;
  /** Styles applied to the root element if `orientation="vertical"`. */
  vertical: string;
  /** Styles applied to the root element if `nonLinear={true}`. */
  nonLinear: string;
  /** Styles applied to the root element if `alternativeLabel={true}`. */
  alternativeLabel: string;
}

export type StepperClassKey = keyof StepperClasses;

const [stepperClasses, getStepperUtilityClass]: [StepperClasses, (slot: string) => string] =
  createUtilityClasses('MuiStepper', [
    'root',
    'horizontal',
    'vertical',
    'nonLinear',
    'alternativeLabel',
  ]);

export { getStepperUtilityClass };

export default stepperClasses;
