import OTPField from '@mui/material/OTPField';
import OTPFieldInput from '@mui/material/OTPFieldInput';
import OTPFieldSeparator from '@mui/material/OTPFieldSeparator';

export default function GroupedOTPField() {
  return (
    // @focus-start @padding 2
    <OTPField
      label="Recovery code"
      helperText="Enter the six characters on your recovery card."
      validationType="alphanumeric"
      normalizeValue={(value) => value.toUpperCase()}
    >
      <OTPFieldInput />
      <OTPFieldInput />
      <OTPFieldInput />
      <OTPFieldSeparator />
      <OTPFieldInput />
      <OTPFieldInput />
      <OTPFieldInput />
    </OTPField>
    // @focus-end
  );
}
