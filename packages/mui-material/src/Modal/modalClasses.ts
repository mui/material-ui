import createUtilityClasses from '../utils/createUtilityClasses';

export interface ModalClasses {
  /** Class name applied to the root element. */
  root: string;
  /** Class name applied to the root element if the `Modal` has exited. */
  hidden: string;
  /** Class name applied to the backdrop element. */
  backdrop: string;
}

export type ModalClassKey = keyof ModalClasses;

const [modalClasses, getModalUtilityClass]: [ModalClasses, (slot: string) => string] =
  createUtilityClasses('MuiModal', ['root', 'hidden', 'backdrop']);

export { getModalUtilityClass };

export default modalClasses;
