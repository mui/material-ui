import { describe, it, expect } from 'vitest';
import * as React from 'react';
import { createRenderer, screen } from '@mui/internal-test-utils';
import usePreviousProps from './usePreviousProps';

describe('usePreviousProps', () => {
  const { render } = createRenderer();
  function Output(props: { name: string; count?: number }) {
    const previous = usePreviousProps(props);
    return (
      <span data-testid="output">
        {previous.name ?? 'initial'} / {previous.count ?? 'none'}
      </span>
    );
  }

  it('returns the previous commit even when a field is removed', () => {
    const { rerender } = render(<Output name="one" count={0} />);
    expect(screen.getByTestId('output').textContent).to.equal('initial / none');
    rerender(<Output name="two" />);
    expect(screen.getByTestId('output').textContent).to.equal('one / 0');
    rerender(<Output name="three" count={2} />);
    expect(screen.getByTestId('output').textContent).to.equal('two / none');
  });
  it('discards the snapshot after a keyed remount', () => {
    const { rerender } = render(<Output key="first" name="one" count={3} />);
    rerender(<Output key="second" name="two" />);
    expect(screen.getByTestId('output').textContent).to.equal('initial / none');
  });
});
