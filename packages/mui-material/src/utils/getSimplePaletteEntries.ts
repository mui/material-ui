import type { Palette, SimplePaletteColorOptions } from '../styles/createPalette';

type AdditionalColorProperty = keyof Omit<SimplePaletteColorOptions, 'main'>;

/**
 * Select the palette colors that supply all the strings a variant needs.
 * Every color needs `main`. Only require the other shades used by the variant.
 */
export default function getSimplePaletteEntries(
  palette: Palette,
  ...additionalProperties: AdditionalColorProperty[]
): [string, SimplePaletteColorOptions][] {
  return Object.entries(palette).filter(([, color]) => {
    if (!color || typeof color.main !== 'string') {
      return false;
    }

    for (const property of additionalProperties) {
      if (!color.hasOwnProperty(property) || typeof color[property] !== 'string') {
        return false;
      }
    }

    return true;
  });
}
