import Box from '@mui/material/Box';
import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

const temperatureMarks = [
  { value: 0, label: '0°C' },
  { value: 50, label: '50°C' },
  { value: 100, label: '100°C' },
];

function formatTemperature(value) {
  return `${value}°C`;
}

function formatPrice(value) {
  return `$${value}`;
}

export default function SliderA11ySemanticStates() {
  return (
    <Stack spacing={5} sx={{ width: '100%', maxWidth: 320, pt: 5, px: 5, boxSizing: 'border-box' }}>
      <Slider aria-label="Volume" defaultValue={40} valueLabelDisplay="on" />
      <Slider aria-label="Disabled volume" defaultValue={30} disabled />
      <Slider aria-label="Brightness" size="small" defaultValue={60} />
      <Slider
        aria-label="Temperature"
        defaultValue={50}
        step={10}
        marks={temperatureMarks}
        getAriaValueText={formatTemperature}
      />
      <div>
        <Typography id="slider-a11y-price-label" gutterBottom>
          Price
        </Typography>
        <Slider
          aria-labelledby="slider-a11y-price-label"
          defaultValue={[20, 80]}
          getAriaLabel={(index) => (index === 0 ? 'Minimum' : 'Maximum')}
          getAriaValueText={formatPrice}
          valueLabelFormat={formatPrice}
        />
      </div>
      <Slider
        draggableTrack
        defaultValue={[30, 70]}
        getAriaLabel={(index) => (index === 0 ? 'Range start' : 'Range end')}
      />
      <Slider aria-label="Inverted track" track="inverted" defaultValue={40} />
      <Slider aria-label="Removed track" track={false} defaultValue={40} />
      <Box sx={{ height: 180, pl: 5, py: 2 }}>
        <Slider
          aria-label="Vertical temperature"
          orientation="vertical"
          defaultValue={50}
          marks={temperatureMarks}
          getAriaValueText={formatTemperature}
          valueLabelDisplay="on"
        />
      </Box>
    </Stack>
  );
}
