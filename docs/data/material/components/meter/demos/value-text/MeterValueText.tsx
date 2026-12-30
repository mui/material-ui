import Box from '@mui/material/Box';
import Meter from '@mui/material/Meter';

export default function MeterValueText() {
  return (
    <Box sx={{ width: 300 }}>
      {/* @focus-start */}
      <Meter
        label="Memory used"
        value={5.5}
        max={16}
        locale="en-US"
        format={{ maximumFractionDigits: 1 }}
        showValue
        renderValue={(formattedValue) => `${formattedValue} / 16 GB`}
        getAriaValueText={(formattedValue) => `${formattedValue} of 16 gigabytes`}
      />
      {/* @focus-end */}
    </Box>
  );
}
