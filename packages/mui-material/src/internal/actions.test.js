import { describe, expect, it } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import AccordionActions from '@mui/material/AccordionActions';
import CardActions from '@mui/material/CardActions';
import DialogActions from '@mui/material/DialogActions';

describe('Action spacing', () => {
  const { render } = createRenderer();

  it.each([
    ['MuiAccordionActions', AccordionActions],
    ['MuiCardActions', CardActions],
    ['MuiDialogActions', DialogActions],
  ])('keeps %s spacing classes and overrides in sync', (name, Actions) => {
    const theme = createTheme({
      components: {
        [name]: {
          defaultProps: { disableSpacing: true },
          styleOverrides: { spacing: { paddingTop: 19 } },
        },
      },
    });
    const classes = { root: 'custom-root', spacing: 'custom-spacing' };

    render(
      <ThemeProvider theme={theme}>
        <Actions data-testid="default" classes={classes} />
        <Actions data-testid="spaced" classes={classes} className="extra" disableSpacing={false} />
      </ThemeProvider>,
    );

    const unspaced = screen.getByTestId('default');
    expect(unspaced).to.have.class('custom-root');
    expect(unspaced).not.to.have.class('custom-spacing');
    expect(unspaced).toHaveComputedStyle({ paddingTop: '8px' });

    const spaced = screen.getByTestId('spaced');
    expect(spaced).to.have.class('extra');
    expect(spaced).to.have.class('custom-spacing');
    expect(spaced).toHaveComputedStyle({ paddingTop: '19px' });
  });
});
