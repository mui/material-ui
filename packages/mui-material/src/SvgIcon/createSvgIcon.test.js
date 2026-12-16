import { describe, it, expect } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import { createSvgIcon } from '@mui/material/SvgIcon';

const TestIcon = createSvgIcon(<path d="M0 0h24v24H0z" />, 'Test');

describe('createSvgIcon', () => {
  const { render } = createRenderer();

  it('sets a data-testid from the display name', () => {
    render(<TestIcon />);

    expect(screen.getByTestId('TestIcon')).to.have.tagName('svg');
  });

  it('lets data-testid be overridden', () => {
    render(<TestIcon data-testid="custom" />);

    expect(screen.queryByTestId('TestIcon')).to.equal(null);
    expect(screen.getByTestId('custom')).to.have.tagName('svg');
  });
});
