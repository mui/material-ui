import OTPField from '@mui/material/OTPField';
import { ThemeProvider, useTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';

const customTheme = (outerTheme: Theme): Theme => ({
  ...outerTheme,
  components: {
    ...outerTheme.components,
    // @focus-start
    MuiOTPFieldInput: {
      styleOverrides: {
        root: { borderRadius: 16 },
        input: { fontWeight: 'bold' },
      },
    },
    // @focus-end
  },
});

export default function OTPFieldTheme() {
  const outerTheme = useTheme();

  return (
    <ThemeProvider theme={customTheme(outerTheme)}>
      <OTPField label="Unlock code" length={4} defaultValue="0123" />
    </ThemeProvider>
  );
}
