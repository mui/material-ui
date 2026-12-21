import * as React from 'react';
import { describe, test, expect } from 'vitest';
import { createRenderer, isJsdom, screen } from '@mui/internal-test-utils';
import Button from '@mui/material/Button';
import { ThemeProvider } from '@mui/material/styles';
import createTheme from './createTheme';
import enhanceDensity from './enhanceDensity';

const leaves = (node: unknown, path = '', out: Record<string, string> = {}) => {
  if (node !== null && typeof node === 'object') {
    Object.entries(node).forEach(([key, value]) => leaves(value, `${path}/${key}`, out));
  } else if (typeof node === 'string' || typeof node === 'number') {
    out[path] = String(node);
  }
  return out;
};

const isSignFlip = (ltr: string, rtl: string) =>
  rtl === `-${ltr}` ||
  rtl === `calc(-1 * ${ltr})` ||
  (ltr.includes('calc(1 * ') && rtl === ltr.replace('calc(1 * ', 'calc(-1 * ')) ||
  (ltr.startsWith('translate(') && rtl === ltr.replace('translate(', 'translate(-'));

describe('enhanceDensity', () => {
  test('accepts a theme without a body2 variant', () => {
    expect(() => enhanceDensity(createTheme({ typography: { body2: undefined } }))).not.to.throw();
  });

  test('a user slotProps default merges into the density default of the same slot', () => {
    const closeButton = (slotProps: Record<string, unknown>) =>
      (
        enhanceDensity(createTheme({ components: { MuiAlert: { defaultProps: { slotProps } } } }))
          .components as any
      ).MuiAlert.defaultProps.slotProps.closeButton;

    expect(closeButton({ closeButton: { title: 'user' } })).to.deep.equal({
      size: 'medium',
      title: 'user',
    });
    expect(closeButton({ closeButton: { size: 'small' } })).to.deep.equal({ size: 'small' });
    expect(closeButton({ closeButton: () => ({ title: 'user' }) })({})).to.deep.equal({
      size: 'medium',
      title: 'user',
    });
  });

  test('the toolbar mixin matches the regular Toolbar height', () => {
    const theme = enhanceDensity(createTheme());
    const regular = (theme.components as any).MuiToolbar.styleOverrides.root.variants.find(
      (variant: { props: { variant?: string } }) => variant.props.variant === 'regular',
    ).style;

    expect(theme.mixins.toolbar).to.deep.equal(regular);
  });

  test('the toolbar mixin keeps the keys it does not size', () => {
    const theme = enhanceDensity(createTheme({ mixins: { toolbar: { gap: 4 } } }));

    expect(theme.mixins.toolbar).to.include({ gap: 4, minHeight: 'calc(32px + 2*8px)' });
  });

  test('returns an already enhanced theme unchanged and warns', () => {
    const enhanced = enhanceDensity(createTheme());
    let again: unknown;

    expect(() => {
      again = enhanceDensity(enhanced, { touchTarget: 24 });
    }).toErrorDev('MUI: `enhanceDensity` was called on a theme that is already enhanced.');
    expect(again).to.equal(enhanced);
  });

  test('leaves the input theme unchanged', () => {
    const input = createTheme({
      components: {
        MuiButton: { styleOverrides: { root: { textTransform: 'none' } } },
        MuiAlert: { defaultProps: { slotProps: { closeButton: { title: 'user' } } } },
      },
    });
    const before = JSON.stringify(input);
    enhanceDensity(input);

    expect(JSON.stringify(input)).to.equal(before);
  });

  test('stores a slot the theme does not override as a plain object', () => {
    const theme = enhanceDensity(createTheme());
    const root = (theme.components as any).MuiButton.styleOverrides.root;

    expect(Array.isArray(root)).to.equal(false);
    expect(root).to.include({ gap: '8px', '--_padInline': '16px' });
  });

  test('puts the theme override of a slot after the density rules', () => {
    const own = { gap: '2px' };
    const theme = enhanceDensity(
      createTheme({ components: { MuiButton: { styleOverrides: { root: own } } } }),
    );
    const root = (theme.components as any).MuiButton.styleOverrides.root;

    expect(root).to.have.length(2);
    expect(root[0]).to.include({ gap: '8px' });
    expect(root[1]).to.deep.equal(own);
  });

  test('a later createTheme wrap merges into the density rules of a slot', () => {
    const theme = createTheme(enhanceDensity(createTheme()), {
      components: { MuiButton: { styleOverrides: { root: { borderRadius: 12 } } } },
    });

    expect((theme.components as any).MuiButton.styleOverrides.root).to.include({
      gap: '8px',
      '--_padInline': '16px',
      borderRadius: 12,
    });
  });

  test('an rtl theme only flips the sign of the inline offsets', () => {
    const ltr = leaves(enhanceDensity(createTheme()).components);
    const rtl = leaves(enhanceDensity(createTheme({ direction: 'rtl' })).components);
    const differing = Object.keys({ ...ltr, ...rtl }).filter((path) => ltr[path] !== rtl[path]);

    const inlineOffsets = Object.keys(ltr).filter(
      (path) => path.endsWith('/--_inlinePad') || ltr[path].startsWith('translateX('),
    );

    expect(inlineOffsets).not.to.have.length(0);
    expect(inlineOffsets.filter((path) => !differing.includes(path))).to.deep.equal([]);
    expect(differing.filter((path) => !isSignFlip(ltr[path] ?? '', rtl[path] ?? ''))).to.deep.equal(
      [],
    );
  });
});

describe.skipIf(isJsdom())('enhanceDensity rendered', () => {
  const { render } = createRenderer();

  test('the theme override wins over the density rule of the same slot', () => {
    const theme = enhanceDensity(
      createTheme({ components: { MuiButton: { styleOverrides: { root: { gap: '2px' } } } } }),
    );
    render(
      <ThemeProvider theme={theme}>
        <Button>Label</Button>
      </ThemeProvider>,
    );

    expect(screen.getByRole('button')).toHaveComputedStyle({
      columnGap: '2px',
      paddingLeft: '16px',
    });
  });

  test('a later createTheme wrap keeps the density rules of a slot', () => {
    const theme = createTheme(enhanceDensity(createTheme()), {
      components: { MuiButton: { styleOverrides: { root: { borderRadius: 12 } } } },
    });
    render(
      <ThemeProvider theme={theme}>
        <Button>Label</Button>
      </ThemeProvider>,
    );

    expect(screen.getByRole('button')).toHaveComputedStyle({
      minHeight: '32px',
      paddingLeft: '16px',
      columnGap: '8px',
      borderTopLeftRadius: '12px',
    });
  });
});
