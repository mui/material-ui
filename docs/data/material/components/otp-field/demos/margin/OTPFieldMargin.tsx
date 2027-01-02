import Box from '@mui/material/Box';
import OTPField from '@mui/material/OTPField';

function RedBar() {
  return (
    <Box
      sx={(theme) => ({
        height: 20,
        backgroundColor: 'rgba(255, 0, 0, 0.1)',
        ...theme.applyStyles('dark', {
          backgroundColor: 'rgb(255 132 132 / 25%)',
        }),
      })}
    />
  );
}

export default function OTPFieldMargin() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      {/* @focus-start */}
      <RedBar />
      <OTPField label={'margin="none"'} length={4} />
      <RedBar />
      <OTPField label={'margin="dense"'} length={4} margin="dense" />
      <RedBar />
      <OTPField label={'margin="normal"'} length={4} margin="normal" />
      <RedBar />
      {/* @focus-end */}
    </Box>
  );
}
