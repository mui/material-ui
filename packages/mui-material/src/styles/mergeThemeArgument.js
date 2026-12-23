import deepmerge, { isPlainObject } from '@mui/utils/deepmerge';

function isStyleValue(value) {
  return Array.isArray(value) || isPlainObject(value) || typeof value === 'function';
}

/**
 * Deep merge an extra `createTheme` argument into the theme.
 *
 * A `styleOverrides` slot accepts a plain object, a function or an array of
 * those, which the styling engine resolves in order. The generic `deepmerge`
 * replaces any value that is not a plain object, so composing themes where a
 * slot is an array or a function on either side silently dropped the earlier
 * styles. Combine those slots into a single array instead, with the later
 * argument last so it wins at the same specificity. Two plain objects keep
 * deep merging, and every other value keeps the `deepmerge` behavior.
 */
export default function mergeThemeArgument(theme, argument) {
  const merged = deepmerge(theme, argument);

  const themeComponents = theme?.components;
  const argumentComponents = argument?.components;
  if (!isPlainObject(themeComponents) || !isPlainObject(argumentComponents)) {
    return merged;
  }

  Object.keys(argumentComponents).forEach((component) => {
    // CssBaseline styles are global rather than per-slot component styles,
    // so keep the plain `deepmerge` behavior for it.
    if (component === 'MuiCssBaseline') {
      return;
    }
    const themeOverrides = themeComponents[component]?.styleOverrides;
    const argumentOverrides = argumentComponents[component]?.styleOverrides;
    if (!isPlainObject(themeOverrides) || !isPlainObject(argumentOverrides)) {
      return;
    }

    Object.keys(argumentOverrides).forEach((slot) => {
      if (!Object.prototype.hasOwnProperty.call(themeOverrides, slot)) {
        return;
      }
      const themeValue = themeOverrides[slot];
      const argumentValue = argumentOverrides[slot];
      if (
        isStyleValue(themeValue) &&
        isStyleValue(argumentValue) &&
        !(isPlainObject(themeValue) && isPlainObject(argumentValue))
      ) {
        merged.components[component].styleOverrides[slot] = [
          ...(Array.isArray(themeValue) ? themeValue : [themeValue]),
          ...(Array.isArray(argumentValue) ? argumentValue : [argumentValue]),
        ];
      }
    });
  });

  return merged;
}
