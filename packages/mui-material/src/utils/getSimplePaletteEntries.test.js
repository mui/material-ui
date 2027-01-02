import { describe, expect, it } from 'vitest';
import getSimplePaletteEntries from './getSimplePaletteEntries';

describe('getSimplePaletteEntries', () => {
  it('keeps custom colors in palette order without requiring unused shades', () => {
    const brand = { main: '#123' };
    const accent = { main: '#456', dark: '#012' };
    const palette = {
      mode: 'light',
      brand,
      grey: { 100: '#eee' },
      empty: null,
      invalid: { main: 123 },
      accent,
    };

    const entries = getSimplePaletteEntries(palette);
    expect(entries).to.deep.equal([
      ['brand', brand],
      ['accent', accent],
    ]);
    expect(entries[0][1]).to.equal(brand);
  });

  it('requires every requested shade to be an own string property', () => {
    const brand = { main: '#123', dark: '#012', contrastText: '#fff' };
    const palette = {
      brand,
      missing: { main: '#123', dark: '#012' },
      inherited: Object.assign(Object.create({ dark: '#012' }), {
        main: '#123',
        contrastText: '#fff',
      }),
      invalid: { ...brand, dark: 0 },
    };

    expect(getSimplePaletteEntries(palette, 'dark', 'contrastText')).to.deep.equal([
      ['brand', brand],
    ]);
  });
});
