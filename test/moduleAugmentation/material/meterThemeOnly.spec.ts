import { createTheme } from '@mui/material/styles';

// Theme types are available without importing Meter. The es6 lib checks that the
// es2020.intl reference in Meter/index.ts reaches a styles-only consumer.
createTheme({
  components: {
    MuiMeter: {
      defaultProps: { color: 'success', locale: 'en-US', showValue: true },
      styleOverrides: {
        root: { rowGap: 4 },
        track: { height: 8 },
        indicator: ({ ownerState }) => ({ opacity: ownerState.value > 90 ? 1 : 0.8 }),
      },
      variants: [{ props: { color: 'error' }, style: { rowGap: 8 } }],
    },
  },
});

createTheme({
  components: {
    MuiMeter: {
      defaultProps: {
        // @ts-expect-error Meter prop types are available without a component import.
        showValue: 'always',
      },
    },
  },
});
createTheme({
  components: {
    MuiMeter: {
      styleOverrides: {
        // @ts-expect-error Meter has an indicator, not a bar like LinearProgress.
        bar: { height: 8 },
      },
    },
  },
});
