import type { ContainerClasses } from '@mui/system';
import createUtilityClasses from '../utils/createUtilityClasses';

export type { ContainerClassKey } from '@mui/system';
export type { ContainerClasses };

const [containerClasses, getContainerUtilityClass]: [ContainerClasses, (slot: string) => string] =
  createUtilityClasses('MuiContainer', [
    'root',
    'disableGutters',
    'fixed',
    'maxWidthXs',
    'maxWidthSm',
    'maxWidthMd',
    'maxWidthLg',
    'maxWidthXl',
  ]);

export { getContainerUtilityClass };

export default containerClasses;
