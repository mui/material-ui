import * as React from 'react';
import SwipeableDrawer from '@mui/material/SwipeableDrawer';

export default function SwipeableDrawerA11yControls() {
  const container = React.useRef(null);
  const [open, setOpen] = React.useState(true);

  return (
    <div ref={container}>
      <button type="button" onClick={() => setOpen(true)}>
        Open filters
      </button>
      <SwipeableDrawer
        container={() => container.current}
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        slotProps={{ paper: { 'aria-label': 'Filters' } }}
      >
        <button type="button" onClick={() => setOpen(false)}>
          Close filters
        </button>
      </SwipeableDrawer>
    </div>
  );
}
