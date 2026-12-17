import { unstable_createUseMediaQuery } from '@mui/system/useMediaQuery';
import type { UseMediaQueryOptions } from '@mui/system/useMediaQuery';
import THEME_ID from '../styles/identifier';
import type { Theme } from '../styles/createTheme';

export type * from '@mui/system/useMediaQuery';

const useMediaQuery = unstable_createUseMediaQuery({ themeId: THEME_ID }) as (
  queryInput: string | ((theme: Theme) => string),
  options?: UseMediaQueryOptions,
) => boolean;

export default useMediaQuery;
