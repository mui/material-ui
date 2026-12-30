import createUtilityClasses from '../utils/createUtilityClasses';

export interface SwitchBaseClasses {
  root: string;
  checked: string;
  disabled: string;
  input: string;
  edgeStart: string;
  edgeEnd: string;
}

export type SwitchBaseClassKey = keyof SwitchBaseClasses;

const [switchBaseClasses, getSwitchBaseUtilityClass]: [
  SwitchBaseClasses,
  (slot: string) => string,
] = createUtilityClasses('PrivateSwitchBase', [
  'root',
  'checked',
  'disabled',
  'input',
  'edgeStart',
  'edgeEnd',
]);

export { getSwitchBaseUtilityClass };

export default switchBaseClasses;
