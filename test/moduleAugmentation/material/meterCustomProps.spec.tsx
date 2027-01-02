import * as React from 'react';
import Meter from '@mui/material/Meter';
import { createTheme } from '@mui/material/styles';

// Keep extensions isolated from the ordinary specs so invalid-prop checks stay strict.
declare module '@mui/material/Meter' {
  interface MeterPropsColorOverrides {
    brand: true;
  }
  interface MeterRootSlotPropsOverrides {
    customRootProp?: 'root';
  }
  interface MeterLabelSlotPropsOverrides {
    customLabelProp?: 'label';
  }
  interface MeterValueSlotPropsOverrides {
    customValueProp?: 'value';
  }
  interface MeterTrackSlotPropsOverrides {
    customTrackProp?: 'track';
  }
  interface MeterIndicatorSlotPropsOverrides {
    customIndicatorProp?: 'indicator';
  }
}

<Meter
  value={20}
  color="brand"
  slotProps={{
    root: { customRootProp: 'root' },
    label: { customLabelProp: 'label' },
    value: () => ({ customValueProp: 'value' }),
    track: { customTrackProp: 'track' },
    indicator: { customIndicatorProp: 'indicator' },
  }}
/>;

// @ts-expect-error Slot extensions retain their declared value types.
<Meter value={20} slotProps={{ track: { customTrackProp: 'other' } }} />;
// @ts-expect-error Slot extensions stay on the slot that declares them.
<Meter value={20} slotProps={{ indicator: { customTrackProp: 'track' } }} />;

// The same extensions are available in component defaults and variants.
createTheme({
  components: {
    MuiMeter: {
      defaultProps: { color: 'brand', slotProps: { track: { customTrackProp: 'track' } } },
      variants: [{ props: { color: 'brand' }, style: { rowGap: 4 } }],
    },
  },
});
