import * as React from 'react';
import Drawer from '@mui/material/Drawer';
import Typography from '@mui/material/Typography';

export default function DrawerA11yTemporary() {
  const container = React.useRef(null);
  const [open, setOpen] = React.useState(true);

  // Keep the portal inside the subtree that axe scans.
  return (
    <div ref={container}>
      <button type="button" onClick={() => setOpen(true)}>
        Open folders
      </button>
      <Drawer
        container={() => container.current}
        open={open}
        onClose={() => setOpen(false)}
        slotProps={{
          paper: {
            'aria-labelledby': 'folders-title',
            sx: { width: 280, maxWidth: '100%' },
          },
        }}
      >
        <Typography component="h2" id="folders-title" variant="h6">
          Folders
        </Typography>
        <button type="button" onClick={() => setOpen(false)}>
          Close folders
        </button>
        <Typography>Choose a folder to see its messages and attachments.</Typography>
        <ul>
          {Array.from({ length: 24 }, (_, index) => (
            <li key={index}>
              <Typography>Folder {index + 1}</Typography>
            </li>
          ))}
        </ul>
        <a href="#all-folders">Show all folders</a>
      </Drawer>
    </div>
  );
}
