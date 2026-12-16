import { describe, it, expect } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import { createSvgIcon } from '@mui/material/SvgIcon';
import { createTheme, ThemeProvider } from '@mui/material/styles';

const TestIcon = createSvgIcon(<path d="M0 0h24v24H0z" />, 'Test');

const legacyTestIdTheme = createTheme({
  components: {
    MuiSvgIcon: {
      defaultProps: {
        legacyTestId: true,
      },
    },
  },
});

describe('createSvgIcon', () => {
  const { render } = createRenderer();

  it('does not set a data-testid by default', () => {
    const { container } = render(<TestIcon />);

    expect(container.querySelector('svg')).not.to.have.attribute('data-testid');
  });

  it('sets a data-testid from the display name with legacyTestId', () => {
    render(<TestIcon legacyTestId />);

    expect(screen.getByTestId('TestIcon')).to.have.tagName('svg');
  });

  it('reads legacyTestId from the theme', () => {
    render(
      <ThemeProvider theme={legacyTestIdTheme}>
        <TestIcon />
      </ThemeProvider>,
    );

    expect(screen.getByTestId('TestIcon')).to.have.tagName('svg');
  });

  it('lets data-testid override legacyTestId', () => {
    render(<TestIcon legacyTestId data-testid="custom" />);

    expect(screen.queryByTestId('TestIcon')).to.equal(null);
    expect(screen.getByTestId('custom')).to.have.tagName('svg');
  });
});
