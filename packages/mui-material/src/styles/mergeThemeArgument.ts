import deepmerge from '@mui/utils/deepmerge';

type ThemeLike = {
  components?: Record<string, { styleOverrides?: Record<string, unknown> | undefined }> | undefined;
};

const GLOBAL_STYLES_COMPONENT = 'MuiCssBaseline';

export default function mergeThemeArgument<T extends ThemeLike>(target: T, source: unknown): T {
  const merged = deepmerge(target, source);
  const sourceComponents = (source as ThemeLike | undefined)?.components ?? {};

  Object.entries(sourceComponents).forEach(([name, component]) => {
    if (name === GLOBAL_STYLES_COMPONENT) {
      return;
    }
    const targetOverrides = target.components?.[name]?.styleOverrides;

    Object.entries(component?.styleOverrides ?? {}).forEach(([slot, value]) => {
      const existing = targetOverrides?.[slot];
      if (existing == null || value == null) {
        return;
      }
      if (Array.isArray(existing) || Array.isArray(value)) {
        merged.components![name].styleOverrides![slot] = ([] as unknown[]).concat(existing, value);
      }
    });
  });

  return merged;
}
