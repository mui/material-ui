import generateUtilityClasses from '@mui/utils/generateUtilityClasses';
import { createGetUtilityClass } from '../utils/createUtilityClasses';

export interface BreadcrumbsClasses {
  /** Styles applied to the root element. */
  root: string;
  /** Styles applied to the ol element. */
  ol: string;
  /** Styles applied to the li element. */
  li: string;
  /** Styles applied to the separator element. */
  separator: string;
}

export type BreadcrumbsClassKey = keyof BreadcrumbsClasses;

export const getBreadcrumbsUtilityClass = createGetUtilityClass('MuiBreadcrumbs');

const breadcrumbsClasses: BreadcrumbsClasses = generateUtilityClasses('MuiBreadcrumbs', [
  'root',
  'ol',
  'li',
  'separator',
]);

export default breadcrumbsClasses;
