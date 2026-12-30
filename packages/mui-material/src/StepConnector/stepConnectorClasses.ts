import createUtilityClasses from '../utils/createUtilityClasses';

export interface StepConnectorClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the root element if `orientation="horizontal"`. */
  horizontal: string;
  /** Styles applied to the root element if `orientation="vertical"`. */
  vertical: string;
  /** Styles applied to the root element if `alternativeLabel={true}`. */
  alternativeLabel: string;
  /** State class applied to the root element if `active={true}`. */
  active: string;
  /** State class applied to the root element if `completed={true}`. */
  completed: string;
  /** State class applied to the root element if `disabled={true}`. */
  disabled: string;
  /** Styles applied to the line element. */
  line: string;
}

export type StepConnectorClassKey = keyof StepConnectorClasses;

const [stepConnectorClasses, getStepConnectorUtilityClass]: [
  StepConnectorClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiStepConnector', [
  'root',
  'horizontal',
  'vertical',
  'alternativeLabel',
  'active',
  'completed',
  'disabled',
  'line',
]);

export { getStepConnectorUtilityClass };

export default stepConnectorClasses;
