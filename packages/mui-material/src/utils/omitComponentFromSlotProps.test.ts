import { describe, it, expect } from 'vitest';
import resolveComponentProps from '@mui/utils/resolveComponentProps';
import omitComponentFromSlotProps from './omitComponentFromSlotProps';

describe('omitComponentFromSlotProps', () => {
  it('drops component from an object and from a callback, and keeps the other props', () => {
    const slotProps = omitComponentFromSlotProps({
      track: { id: 'track', component: 'section' },
      label: (ownerState: { color: string }) => ({ id: ownerState.color, component: 'h2' }),
    });
    const ownerState = { color: 'primary' };

    expect(resolveComponentProps(slotProps?.track, ownerState)).to.deep.equal({
      id: 'track',
      component: undefined,
    });
    expect(resolveComponentProps(slotProps?.label, ownerState)).to.deep.equal({
      id: 'primary',
      component: undefined,
    });
  });

  it('returns undefined without slotProps', () => {
    expect(omitComponentFromSlotProps(undefined)).to.equal(undefined);
  });
});
