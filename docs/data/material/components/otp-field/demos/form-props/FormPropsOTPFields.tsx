import Box from '@mui/material/Box';
import OTPField from '@mui/material/OTPField';

export default function FormPropsOTPFields() {
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: 'max-content', sm: 'repeat(2, max-content)' },
        gap: 3,
      }}
    >
      {/* @focus-start */}
      <OTPField label="Required" length={4} required />
      <OTPField label="Disabled" length={4} defaultValue="0123" disabled />
      <OTPField label="Read only" length={4} defaultValue="0123" readOnly />
      <OTPField label="Masked" length={4} defaultValue="01" mask />
      {/* @focus-end */}
    </Box>
  );
}
