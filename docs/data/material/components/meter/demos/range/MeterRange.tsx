import Box from '@mui/material/Box';
import Meter from '@mui/material/Meter';

export default function MeterRange() {
  return (
    <Box sx={{ width: 300 }}>
      {/* @focus-start */}
      <Meter label="Correct answers" value={18} max={24} showValue />
      {/* @focus-end */}
    </Box>
  );
}
