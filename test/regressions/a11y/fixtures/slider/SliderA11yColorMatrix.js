import Box from '@mui/material/Box';
import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';
import { ThemeProvider, createTheme } from '@mui/material/styles';

const colors = ['primary', 'secondary', 'error', 'info', 'success', 'warning'];

const marks = [
  { value: 0, label: '0' },
  { value: 50, label: '50' },
  { value: 100, label: '100' },
];

const lightTheme = createTheme({ palette: { mode: 'light' } });
const darkTheme = createTheme({ palette: { mode: 'dark' } });

function renderColorRows(mode) {
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        width: 320,
        pt: 6,
        pb: 4,
        px: 4,
        boxSizing: 'border-box',
      }}
    >
      <Stack spacing={6}>
        {colors.map((color) => (
          <Slider
            key={`${mode}-${color}`}
            aria-label={`${mode} ${color}`}
            color={color}
            defaultValue={50}
            marks={marks}
            valueLabelDisplay="on"
          />
        ))}
        <Slider
          aria-label={`${mode} inverted`}
          color="primary"
          track="inverted"
          defaultValue={50}
          marks={marks}
          valueLabelDisplay="on"
        />
        <Slider
          aria-label={`${mode} disabled`}
          disabled
          defaultValue={50}
          marks={marks}
          valueLabelDisplay="on"
        />
      </Stack>
    </Box>
  );
}

export default function SliderA11yColorMatrix() {
  return (
    <Stack direction="row" spacing={3} sx={{ alignItems: 'flex-start' }}>
      <ThemeProvider theme={lightTheme}>{renderColorRows('light')}</ThemeProvider>
      <ThemeProvider theme={darkTheme}>{renderColorRows('dark')}</ThemeProvider>
    </Stack>
  );
}
