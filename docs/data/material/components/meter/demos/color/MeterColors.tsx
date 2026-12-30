import Stack from '@mui/material/Stack';
import Meter from '@mui/material/Meter';

// @focus-start @padding 1
function getBatteryColor(level: number) {
  if (level <= 20) {
    return 'error';
  }
  return level <= 50 ? 'warning' : 'success';
}

export default function MeterColors() {
  return (
    <Stack spacing={3} sx={{ width: 300 }}>
      <Meter label="Headphones" value={86} color={getBatteryColor(86)} showValue />
      <Meter label="Keyboard" value={45} color={getBatteryColor(45)} showValue />
      <Meter label="Mouse" value={12} color={getBatteryColor(12)} showValue />
    </Stack>
  );
}
// @focus-end
