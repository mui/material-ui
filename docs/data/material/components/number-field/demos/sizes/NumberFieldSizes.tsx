import Box from '@mui/material/Box';
import NumberField from '@mui/material/NumberField';

export default function NumberFieldSizes() {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* @focus-start */}
      {(['small', 'medium'] as const).map((size) => (
        <Box
          key={size}
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 3,
            alignItems: 'center',
            '& > .MuiNumberField-root': { width: '25ch' },
          }}
        >
          {(['outlined', 'filled', 'standard'] as const).map((variant) => (
            <NumberField
              key={variant}
              label={size === 'small' ? 'Small' : 'Medium'}
              variant={variant}
              size={size}
              defaultValue={5}
            />
          ))}
        </Box>
      ))}
      {/* @focus-end */}
    </Box>
  );
}
