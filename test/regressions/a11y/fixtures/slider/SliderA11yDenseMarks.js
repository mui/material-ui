import Box from '@mui/material/Box';
import Slider from '@mui/material/Slider';
import Stack from '@mui/material/Stack';

const timeMarks = [
  { value: 0, label: '9:00 AM' },
  { value: 25, label: '10:00 AM' },
  { value: 50, label: '11:00 AM' },
  { value: 75, label: '12:00 PM' },
  { value: 100, label: '1:00 PM' },
];

// Mark labels are absolutely positioned with `white-space: nowrap` and
// `transform: translateX(-50%)`, with fixed `marginBottom: 20px` on the root.
// The first slider's labels fit at 100% text size in its 260px track, then
// overlap under 200% text-only resize and WCAG text spacing. The second fits at
// 640 CSS px and overlaps at 320 CSS px (200% page zoom / 1.4.10 Reflow).
export default function SliderA11yDenseMarks() {
  return (
    <Stack spacing={6} sx={{ width: '100%', maxWidth: 560, px: 5, py: 3, boxSizing: 'border-box' }}>
      <Box sx={{ width: 260 }}>
        <Slider aria-label="Fixed-width schedule" defaultValue={50} step={25} marks={timeMarks} />
      </Box>
      <Box sx={{ width: '100%' }}>
        <Slider aria-label="Responsive schedule" defaultValue={50} step={25} marks={timeMarks} />
      </Box>
    </Stack>
  );
}
