import Drawer from '@mui/material/Drawer';

// The two fixed panels leave space for the main content. Tab through both
// before the main action to check that neither behaves like a modal.
export default function DrawerA11yDocked() {
  const paper = { sx: { width: 'min(30vw, 120px)' } };

  return (
    <div>
      <Drawer variant="permanent" slotProps={{ paper }}>
        <nav aria-label="Mail">
          <a href="#inbox">Inbox</a>
        </nav>
      </Drawer>
      <Drawer variant="persistent" anchor="right" open slotProps={{ paper }}>
        <nav aria-label="Account">
          <a href="#settings">Settings</a>
        </nav>
      </Drawer>
      <main style={{ marginInline: 'min(32vw, 128px)', textAlign: 'right' }}>
        <button type="button">Compose</button>
      </main>
    </div>
  );
}
