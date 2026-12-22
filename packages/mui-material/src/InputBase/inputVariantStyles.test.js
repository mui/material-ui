import { describe, it, expect } from 'vitest';
import { createTheme } from '@mui/material/styles';
import selectClasses from '../Select/selectClasses';
import inputBaseClasses from './inputBaseClasses';
import {
  getAdornedRootVariants,
  getAutofillStyles,
  getUnderlineVariant,
  underlineRootOverridesResolver,
} from './inputVariantStyles';

describe('inputVariantStyles', () => {
  describe('underlineRootOverridesResolver', () => {
    it('includes underline override only when disableUnderline is falsy', () => {
      const styles = { root: 'rootStyle', underline: 'underlineStyle' };

      expect(
        underlineRootOverridesResolver({ ownerState: { disableUnderline: false } }, styles),
      ).to.include('underlineStyle');
      expect(
        underlineRootOverridesResolver({ ownerState: { disableUnderline: true } }, styles),
      ).not.to.include('underlineStyle');
    });
  });

  describe('getUnderlineVariant', () => {
    it('adds a touch-device hover reset only when hoverBorderWidth > 1', () => {
      const lightTheme = createTheme();
      const hoverKey = `&:hover:not(.${inputBaseClasses.disabled}, .${inputBaseClasses.error}):before`;

      const filledVariant = getUnderlineVariant(lightTheme, 1);
      const inputVariant = getUnderlineVariant(lightTheme, 2);

      expect(filledVariant.props({ ownerState: { disableUnderline: false } })).to.equal(true);
      expect(filledVariant.props({ ownerState: { disableUnderline: true } })).to.equal(false);
      expect(filledVariant.style[hoverKey]).not.to.have.property('@media (hover: none)');
      expect(inputVariant.style[hoverKey]).to.have.property('@media (hover: none)');
    });

    it('uses theme.vars underline color when CSS variables are enabled', () => {
      const varsTheme = createTheme({ cssVariables: true });
      const variant = getUnderlineVariant(varsTheme, 1);

      expect(variant.style['&::before'].borderBottom).to.include(
        'var(--mui-palette-common-onBackground',
      );
    });
  });

  describe('getAutofillStyles', () => {
    it('returns dark-mode autofill colors and respects theme.vars', () => {
      const lightTheme = createTheme();
      const darkTheme = createTheme({ palette: { mode: 'dark' } });
      const varsTheme = createTheme({ cssVariables: true });

      expect(getAutofillStyles(lightTheme)).to.equal(undefined);
      expect(getAutofillStyles(darkTheme)).to.deep.equal({
        WebkitBoxShadow: '0 0 0 100px #266798 inset',
        WebkitTextFillColor: '#fff',
        caretColor: '#fff',
      });
      expect(getAutofillStyles(varsTheme).WebkitBoxShadow).to.equal(
        varsTheme.vars.palette.Input.autofillWebkitBoxShadow,
      );
    });
  });

  describe('getAdornedRootVariants', () => {
    it('produces start and end adornment padding variants with Select override', () => {
      const [startVariant, endVariant] = getAdornedRootVariants(14);

      expect(startVariant.props({ ownerState: { startAdornment: true } })).to.equal(true);
      expect(startVariant.style).to.deep.equal({ paddingLeft: 14 });
      expect(endVariant.props({ ownerState: { endAdornment: true } })).to.equal(true);
      expect(endVariant.style['--_trailingPad']).to.equal('14px');
      expect(endVariant.style[`&.${selectClasses.root}`]).to.deep.equal({
        '--_trailingPad': '0px',
      });
    });
  });
});
