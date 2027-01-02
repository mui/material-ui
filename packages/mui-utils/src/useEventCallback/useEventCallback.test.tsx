import * as React from 'react';
import { describe, expect, it } from 'vitest';
import { createRenderer } from '@mui/internal-test-utils';
import useEventCallback from './useEventCallback';

describe('useEventCallback', () => {
  const { render } = createRenderer();

  it('keeps a stable callback that delegates to the latest handler', () => {
    let current: (value: number, offset: number) => number;
    function Test({ factor }: { factor: number }) {
      current = useEventCallback((value: number, offset: number) => factor * value + offset);
      return null;
    }

    const { setProps } = render(<Test factor={2} />);
    const initial = current!;
    expect(initial(3, 1)).to.equal(7);
    setProps({ factor: 4 });
    expect(current!).to.equal(initial);
    expect(initial(3, 1)).to.equal(13);
  });
});
