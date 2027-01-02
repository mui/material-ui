import Collapse from '@mui/material/Collapse';
import type { EasingProps } from '@mui/material/transitions';

const transition = (
  <Collapse in id="my-id" style={{ margin: 2 }}>
    <div />
  </Collapse>
);

// Collapse, Fade, etc. redeclare `easing` with `| undefined`, so the base type has to allow it too
// otherwise they fail to extend TransitionProps with exactOptionalPropertyTypes.
const easing: EasingProps['easing'] = undefined;
