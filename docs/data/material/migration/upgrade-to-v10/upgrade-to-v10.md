# Upgrade to v10

<p class="description">This guide explains how to upgrade from Material UI v9 to v10.</p>

## Breaking changes

Since v10 is a new major release, it contains some changes that affect the public API.
The steps you need to take to migrate from Material UI v9 to v10 are described below.

### Presentational roles

Autocomplete, Dialog, Modal, Snackbar, SpeedDial, and Step now use `role="none"` where they previously used `role="presentation"`.
The two roles have the same accessibility semantics.

Update tests and CSS selectors that match the previous role value:

```diff
-screen.getByRole('presentation');
+screen.getByRole('none');

-[role="presentation"] {
+[role="none"] {
```

### Khmer locale renamed

The Khmer locale is now exported as `kmKH` instead of `khKH`, to match the ISO 639-1 code for Khmer (`km`).

```diff
-import { khKH } from '@mui/material/locale';
+import { kmKH } from '@mui/material/locale';

-const theme = createTheme(themeOptions, khKH);
+const theme = createTheme(themeOptions, kmKH);
```

### Spacing uses CSS gap

Stack, DialogActions, CardActions and AccordionActions now space their children with the CSS `gap` property instead of a margin on each child after the first.

#### Stack

The `useFlexGap` prop has been removed.
Remove it from your Stack components and from the theme's default props:

```diff
-<Stack spacing={2} useFlexGap>
+<Stack spacing={2}>
```

If you didn't use `useFlexGap`, check your layouts for these differences:

- Children's own margins now add to the `spacing`. Previously, Stack reset them to `0`. To reset them again:

  ```jsx
  <Stack spacing={2} sx={{ '& > :not(style):not(style)': { m: 0 } }}>
  ```

- `spacing` also applies between lines when the children wrap.

- Negative `spacing` values and `'auto'` are no longer supported. Remove `spacing` and apply margins to the children instead. For example, to preserve overlapping children in a row:

  ```diff
  -<Stack direction="row" spacing={-1}>
  +<Stack
  +  direction="row"
  +  sx={{ '& > :not(style) ~ :not(style)': { ml: -1 } }}
  +>
  ```

  Put the margin on the side that faces the previous child: `ml` for `row`, `mr` for `row-reverse`, `mt` for `column`, and `mb` for `column-reverse`. Use the value `'auto'` to preserve `spacing="auto"`.

- Percentage spacing is now relative to the container's width for horizontal gaps and height for vertical gaps. Previously, percentage margins used the container's width in both directions. For example, `spacing="10%"` now produces no gap in a column whose height is determined by its children. Use a numeric spacing value or a length such as `'1rem'` for spacing that does not depend on the container's dimensions.

#### DialogActions, CardActions and AccordionActions

If you customized the space between the actions, through the `spacing` style override or a margin on the actions, set `gap` on the root instead.

### SpeedDial generated ids

`SpeedDial` no longer derives the ids of its actions container and actions from `ariaLabel`.
The ids are now based on the `id` prop, or on a generated unique id when it is omitted.
This avoids duplicate ids when several speed dials share the same `ariaLabel`.

If you target these ids in CSS or tests, pass an explicit `id`:

```diff
-<SpeedDial ariaLabel="Actions" />
+<SpeedDial ariaLabel="Actions" id="Actions" />
```

The ids are then `Actions-actions` for the actions container and `Actions-action-0`, `Actions-action-1`, and so on for each action.

### InputBase disableInjectingGlobalStyles removed

The deprecated `disableInjectingGlobalStyles` prop of InputBase has been removed.
The auto-fill keyframes are injected with the input styles, so there is no style sheet per input to avoid.
Remove the prop, along with the `GlobalStyles` for the auto-fill keyframes it required:

```diff
 const theme = createTheme({
   components: {
     MuiInputBase: {
-      defaultProps: {
-        disableInjectingGlobalStyles: true,
-      },
     },
   },
 });

 <ThemeProvider theme={theme}>
-  <GlobalStyles
-    styles={{
-      '@keyframes mui-auto-fill': { from: { animationName: 'mui-auto-fill' } },
-      '@keyframes mui-auto-fill-cancel': {
-        from: { animationName: 'mui-auto-fill-cancel' },
-      },
-    }}
-  />
   ...
 </ThemeProvider>
```

### BottomNavigationAction children type

The `children` prop of BottomNavigationAction is now typed as `null | undefined`, the same as Tab and Chip.
It was typed as `React.ReactNode`, but the component never rendered it and warned when it was passed.
Remove `children` and use the `label` and `icon` props instead, or the `component` prop if you need a different structure:

```diff
-<BottomNavigationAction value="recents">Recents</BottomNavigationAction>
+<BottomNavigationAction value="recents" label="Recents" />
```

### CssVarsProvider removed

The deprecated `CssVarsProvider` and `Experimental_CssVarsProvider` components have been removed.
Use `ThemeProvider` instead, which accepts the same props:

```diff
-import { CssVarsProvider } from '@mui/material/styles';
+import { ThemeProvider } from '@mui/material/styles';

-<CssVarsProvider theme={theme}>
+<ThemeProvider theme={theme}>
   ...
-</CssVarsProvider>
+</ThemeProvider>
```

If you created the theme with `extendTheme()`, see [extendTheme removed](#extendtheme-removed).

`ThemeProvider` requires a `theme` prop.
If you rendered `CssVarsProvider` without one, pass a theme with CSS variables:

```diff
-import { CssVarsProvider } from '@mui/material/styles';
+import { ThemeProvider, createTheme } from '@mui/material/styles';
+
+const theme = createTheme({ cssVariables: true });

-<CssVarsProvider>
+<ThemeProvider theme={theme}>
   ...
-</CssVarsProvider>
+</ThemeProvider>
```

With TypeScript, the `colorSchemeNode`, `disableNestedContext`, `disableStyleSheetGeneration`, and `forceThemeRerender` props of `ThemeProvider` are only typed with the CSS theme variables [module augmentation](/material-ui/customization/css-theme-variables/usage/#typescript).
If you pass any of them, import it in a file included in your `tsconfig.json`:

```ts
import type {} from '@mui/material/themeCssVarsAugmentation';
```

### getInitColorSchemeScript removed

The deprecated `getInitColorSchemeScript()` function has been removed.
Render the `InitColorSchemeScript` component instead, and pass the same options as props:

```diff
-import { getInitColorSchemeScript } from '@mui/material/styles';
+import InitColorSchemeScript from '@mui/material/InitColorSchemeScript';

-{getInitColorSchemeScript({ attribute: 'class' })}
+<InitColorSchemeScript attribute="class" />
```

Without an `attribute`, `getInitColorSchemeScript()` set `data-color-scheme`, while `InitColorSchemeScript` sets `data-mui-color-scheme`.
If your `colorSchemeSelector` relies on `data-color-scheme`, pass `attribute="data-color-scheme"`.

### extendTheme removed

The `extendTheme()` function and its deprecated `experimental_extendTheme` alias have been removed.
Use `createTheme()` instead, and always pass the `cssVariables` option: without it, `createTheme()` doesn't generate CSS variables.

```diff
-import { extendTheme } from '@mui/material/styles';
+import { createTheme } from '@mui/material/styles';

-const theme = extendTheme({
-  colorSchemeSelector: 'class',
-  colorSchemes: { light: true, dark: true },
-});
+const theme = createTheme({
+  cssVariables: { colorSchemeSelector: 'class' },
+  colorSchemes: { light: true, dark: true },
+});
```

The options that go into `cssVariables` are `colorSchemeSelector`, `cssVarPrefix`, `disableCssColorScheme`, `nativeColor`, `rootSelector`, and `shouldSkipGeneratingVar`.
If you didn't pass any of them, use `cssVariables: true`.

With TypeScript, `extendTheme()` returned a theme with the CSS variables types, but `createTheme()` returns `Theme`.
To keep `theme.vars` and `theme.getCssVar()` typed, add the [module augmentation](/material-ui/customization/css-theme-variables/usage/#typescript) in any file included in your `tsconfig.json`:

```ts
import type {} from '@mui/material/themeCssVarsAugmentation';
```

If `colorSchemes` has no `light` scheme, set `defaultColorScheme` too.
`extendTheme()` used the first color scheme as the default, while `createTheme()` adds a `light` scheme and uses it:

```diff
-extendTheme({ colorSchemes: { dark: true } });
+createTheme({ cssVariables: true, colorSchemes: { dark: true }, defaultColorScheme: 'dark' });
```

`extendTheme()` ignored a top-level `palette`, but `createTheme()` applies it and replaces the palette of the default color scheme.
Its `mode` also sets the default color scheme: with `palette: { mode: 'dark' }`, the theme defaults to `dark`, and has no `light` scheme unless `colorSchemes` defines one.
Remove the top-level `palette` to keep the previous result, or move its values into `colorSchemes`.

### Responsive style values accept readonly arrays

The `ResponsiveStyleValue<T>` type exported from `@mui/system` now accepts readonly arrays.
You can pass tuples declared with `as const` to the `direction` and `spacing` props of Stack.

If you read a breakpoint property such as `xs`, check for that property directly.
With the updated type, TypeScript can still infer a readonly array after a `!Array.isArray(value)` check.

```diff
 function getXsSpacing(value: ResponsiveStyleValue<number>) {
-  if (typeof value === 'object' && !Array.isArray(value)) {
+  if (typeof value === 'object' && 'xs' in value) {
     return value.xs;
   }
 }
```

### memoize removed

The undocumented `memoize()` utility exported from `@mui/system/memoize` has been removed because Material UI no longer uses it.
If you imported it, use a memoization library or define your own helper:

```js
function memoize(fn) {
  const cache = new Map();
  return (arg) => {
    if (!cache.has(arg)) {
      cache.set(arg, fn(arg));
    }
    return cache.get(arg);
  };
}
```

### Checkbox, Radio and Switch onChange arguments

The `onChange` callback of Checkbox, Radio, Switch and FormControlLabel no longer receives the checked state as a second argument.
It was deprecated in v5.
Read it from the event instead:

```diff
-const handleChange = (event: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
-  setChecked(checked);
+const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
+  setChecked(event.target.checked);
 };
```

### Badge combined anchor classes removed

The classes that combined the anchor position with the overlap, such as `anchorOriginTopRightCircular` and `anchorOriginBottomLeftRectangular`, have been removed.
Combine the `anchorOrigin*` class with the `overlap*` class instead.
Theme style overrides for `anchorOrigin*` and `overlap*` keys now apply to the badge.

```diff
-.MuiBadge-anchorOriginTopRightCircular {
+.MuiBadge-anchorOriginTopRight.MuiBadge-overlapCircular {
```

```diff
 const theme = createTheme({
   components: {
     MuiBadge: {
       styleOverrides: {
-        anchorOriginTopRightCircular: { top: 14 },
+        badge: {
+          [`&.${badgeClasses.anchorOriginTopRight}.${badgeClasses.overlapCircular}`]: { top: 14 },
+        },
       },
     },
   },
 });
```

### Chip skipFocusWhenDisabled renamed

The `skipFocusWhenDisabled` prop of Chip has been replaced by `focusableWhenDisabled`, with the opposite meaning.
It defaults to `true`, so disabled chips stay in the tab order as before.

```diff
-<Chip disabled skipFocusWhenDisabled label="Chip" />
+<Chip disabled focusableWhenDisabled={false} label="Chip" />
```

### Read-only state classes

The `MuiInputBase-readOnly` class has been removed.
Use the global `Mui-readOnly` state class, or `inputBaseClasses.readOnly`, instead:

```diff
-.MuiInputBase-readOnly {
+.MuiInputBase-root.Mui-readOnly {
```

The Rating component no longer applies the `readOnly` style override key.
`createTheme` now warns about the `readOnly` and `open` style override keys of every component and drops them, as it already did for the other global states such as `disabled`.
Target the state class from the slot instead:

```diff
 MuiRating: {
   styleOverrides: {
-    readOnly: { opacity: 0.8 },
+    root: { '&.Mui-readOnly': { opacity: 0.8 } },
   },
 },
```

### TablePagination select classes

The `input` and `selectIcon` classes and style override keys of TablePagination have been removed.
The select root now has the `MuiTablePagination-selectRoot` class.
Use `selectRoot` instead of `input`, and style the icon through the Select classes:

```diff
-<TablePagination classes={{ input: 'my-input', selectIcon: 'my-icon' }} />
+<TablePagination
+  classes={{ selectRoot: 'my-input' }}
+  slotProps={{ select: { classes: { icon: 'my-icon' } } }}
+/>
```

### createStyles and experimental_sx removed

The deprecated `createStyles()` export of `@mui/material/styles` has been removed.
It returned its argument unchanged, so remove the call:

```diff
-import { createStyles } from '@mui/material/styles';
-const styles = createStyles({ root: { color: 'red' } });
+const styles = { root: { color: 'red' } };
```

`experimental_sx()` has been removed from `@mui/material/styles` and `@mui/system`.
It only threw an error since v5; use `theme.unstable_sx()` instead.

### Typography inherit variant removed from the theme

`theme.typography.inherit` has been removed, along with the `--mui-font-inherit` CSS variable and `theme.vars.font.inherit`.
`<Typography variant="inherit">` is not affected, and `sx` keeps passing `inherit` through for font properties.
If you read `theme.typography.inherit`, inline the values:

```diff
-...theme.typography.inherit,
+font: 'inherit',
```

### useMediaQuery theme generic removed

`useMediaQuery` from `@mui/material` no longer accepts a theme type argument, because the callback always receives the Material UI theme.
Augment the `Theme` interface to add your own keys, or use `@mui/system/useMediaQuery` with a custom theme:

```diff
-useMediaQuery<MyTheme>((theme) => theme.breakpoints.up('md'));
+useMediaQuery((theme) => theme.breakpoints.up('md'));
```

### Layout warnings in browser tests

Popover, Popper, Slide and Tabs now run their layout checks, such as the warning about an invalid `anchorEl`, whenever the environment supports layout.
Previously they skipped them when `NODE_ENV` was `test`, even in a real browser.
Tests that run in a browser can now see these warnings; fix the layout or the anchor they point to.

### Other removed APIs

- `CardPropsColorOverrides`, which Card never used, has been removed.
- The internal `unstable_isActiveElementInListbox` option of `useAutocomplete` has been removed.
- `internal_processStyles` has been removed from `@mui/styled-engine-sc`. Use `internal_mutateStyles`.
- `getStyleValue` from `@mui/system` is now the implementation that `sx` uses. Its fourth argument is the alternate theme key (for example `'fontFamily'`, which maps `'code'` to `typography.fontFamilyCode`), not the user value to fall back to.
