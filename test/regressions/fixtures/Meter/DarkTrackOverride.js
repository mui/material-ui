import * as React from 'react';
import Box from '@mui/material/Box';
import Meter from '@mui/material/Meter';
import { createTheme, ThemeProvider } from '@mui/material/styles';

// The class selector makes the dark styles more specific than `styleOverrides`.
const theme = createTheme({
  cssVariables: { colorSchemeSelector: 'class' },
  colorSchemes: { light: true, dark: true },
  components: {
    MuiMeter: { styleOverrides: { track: { backgroundColor: '#fff' } } },
  },
});

export default function DarkTrackOverride() {
  return (
    <ThemeProvider theme={theme}>
      <Box className="dark" sx={{ bgcolor: 'background.default', p: 2, width: 200 }}>
        <Meter value={60} label="Track should be #fff" />
      </Box>
    </ThemeProvider>
  );
}
