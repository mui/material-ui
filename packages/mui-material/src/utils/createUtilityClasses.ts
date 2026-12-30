import generateUtilityClass from '@mui/utils/generateUtilityClass';
import generateUtilityClasses from '@mui/utils/generateUtilityClasses';

export default function createUtilityClasses<T extends string>(componentName: string, slots: T[]) {
  return [
    generateUtilityClasses(componentName, slots),
    (slot: string) => generateUtilityClass(componentName, slot),
  ] as [Record<T, string>, (slot: string) => string];
}

export function createGetUtilityClass(componentName: string) {
  return (slot: string) => generateUtilityClass(componentName, slot);
}
