import useMediaQuery from '@mui/material/useMediaQuery';
import type { Theme } from '@mui/material/styles';

function useIsSmall(): boolean {
  return useMediaQuery((theme) => theme.breakpoints.down('sm'));
}

function useIsSmallWithThemeGeneric(): boolean {
  // @ts-expect-error the theme type is always the Material UI theme
  return useMediaQuery<Theme>((theme) => theme.breakpoints.down('sm'));
}
