import { createTheme } from '@mui/material/styles';

// Theme types are available without importing NumberField. The es6 lib checks that the
// es2020.intl reference in NumberField/index.ts reaches a styles-only consumer.
const theme = createTheme({
  components: {
    MuiNumberField: {
      defaultProps: { controlsPosition: 'stacked', scrubAreaPosition: 'end', size: 'small' },
      styleOverrides: {
        root: { minWidth: 120 },
        controls: { gap: 4 },
      },
      variants: [{ props: { controlsPosition: 'split' }, style: { minWidth: 160 } }],
    },
  },
});

theme.components?.MuiNumberField?.defaultProps?.controlsPosition satisfies
  'end' | 'split' | 'stacked' | false | undefined;
theme.components?.MuiNumberField?.defaultProps?.scrubAreaPosition satisfies
  'start' | 'end' | false | undefined;

createTheme({
  components: {
    MuiNumberField: {
      defaultProps: {
        // @ts-expect-error NumberField prop types are available without a component import.
        controlsPosition: 'top',
      },
    },
  },
});
