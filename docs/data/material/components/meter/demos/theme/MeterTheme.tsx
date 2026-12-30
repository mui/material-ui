import Box from '@mui/material/Box';
import Meter from '@mui/material/Meter';
import { ThemeProvider, useTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

const customTheme = (outerTheme: Theme): Theme => ({
  ...outerTheme,
  components: {
    ...outerTheme.components,
    // @focus-start
    MuiMeter: {
      defaultProps: { showValue: true },
      styleOverrides: {
        track: { height: 8, borderRadius: 4 },
        indicator: { borderRadius: 4 },
      },
    },
    // @focus-end
  },
});

export default function MeterTheme() {
  const outerTheme = useTheme();

  return (
    <ThemeProvider theme={customTheme(outerTheme)}>
      <Box sx={{ width: 300 }}>
        <Meter label="Storage used" value={62} />
      </Box>
    </ThemeProvider>
  );
}
