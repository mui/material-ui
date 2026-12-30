import createUtilityClasses from '../utils/createUtilityClasses';

export interface AlertTitleClasses {
  /** Styles applied to the root element. */
  root: string;
}

export type AlertTitleClassKey = keyof AlertTitleClasses;

const [alertTitleClasses, getAlertTitleUtilityClass]: [
  AlertTitleClasses,
  (slot: string) => string,
] = createUtilityClasses('MuiAlertTitle', ['root']);

export { getAlertTitleUtilityClass };

export default alertTitleClasses;
