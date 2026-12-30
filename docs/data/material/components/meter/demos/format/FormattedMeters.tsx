import Stack from '@mui/material/Stack';
import Meter from '@mui/material/Meter';

export default function FormattedMeters() {
  return (
    <Stack spacing={3} sx={{ width: 300 }}>
      {/* @focus-start */}
      <Meter
        label="Room temperature"
        value={21}
        max={40}
        locale="en-US"
        format={{ style: 'unit', unit: 'celsius' }}
        showValue
      />
      <Meter
        label="Budget spent"
        value={640}
        max={1000}
        locale="en-US"
        format={{ style: 'currency', currency: 'USD', maximumFractionDigits: 0 }}
        showValue
      />
      {/* @focus-end */}
    </Stack>
  );
}
