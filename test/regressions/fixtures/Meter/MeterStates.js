import * as React from 'react';
import Meter from '@mui/material/Meter';
import { createTheme, ThemeProvider } from '@mui/material/styles';

// With CSS layers, the order of the rules decides whether the forced colors win over the palette.
const layeredTheme = createTheme({ modularCssLayers: true });

export default function MeterStates() {
  return (
    <div style={{ display: 'grid', gap: 16, width: 200 }}>
      <Meter value={60} label="A long label that wraps onto a second line" showValue />
      <Meter value={60} aria-label="No visible label" showValue />
      <div style={{ padding: 8, backgroundColor: '#1976d2', color: '#fff' }}>
        <Meter value={60} label="Inherited color" color="inherit" showValue />
      </div>
      <ThemeProvider theme={layeredTheme}>
        <Meter value={60} label="CSS layers" />
      </ThemeProvider>
    </div>
  );
}
