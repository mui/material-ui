import Box from '@mui/material/Box';
import Meter from '@mui/material/Meter';

export default function BasicMeter() {
  return (
    <Box sx={{ width: 300 }}>
      {/* @focus-start */}
      <Meter label="Storage used" value={62} showValue />
      {/* @focus-end */}
    </Box>
  );
}
