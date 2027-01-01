import Drawer from '@mui/material/Drawer';

// The two fixed panels leave space for the main content. Tab through both
// before the main action to check that neither behaves like a modal.
export default function DrawerA11yDocked() {
  return (
    <div>
      <Drawer variant="permanent" slotProps={{ paper: { sx: { width: 120 } } }}>
        <nav aria-label="Mail">
          <a href="#inbox">Inbox</a>
        </nav>
      </Drawer>
      <Drawer
        variant="persistent"
        anchor="right"
        open
        slotProps={{ paper: { sx: { width: 120 } } }}
      >
        <nav aria-label="Account">
          <a href="#settings">Settings</a>
        </nav>
      </Drawer>
      <main style={{ marginInline: 128, textAlign: 'right' }}>
        <button type="button">Compose</button>
      </main>
    </div>
  );
}
