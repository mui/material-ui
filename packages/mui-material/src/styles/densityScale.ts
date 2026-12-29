import type { Theme, ThemeOptions } from './createTheme';
import type { CssVarsTheme } from './createThemeWithVars';

export const DEFAULT_STEP_PX = {
  xxSmall: 4,
  xSmall: 8,
  small: 12,
  medium: 16,
  large: 24,
  xLarge: 32,
  xxLarge: 48,
};

export type DensityKey = keyof typeof DEFAULT_STEP_PX;

export const DENSITY_KEYS = Object.keys(DEFAULT_STEP_PX) as DensityKey[];

export const DEFAULT_SIZING_PX = {
  touchTarget: 32,
  iconSize: 16,
};

export type DensitySizingKey = keyof typeof DEFAULT_SIZING_PX;

export const SIZING_KEYS = Object.keys(DEFAULT_SIZING_PX) as DensitySizingKey[];

/** The scale a theme ended up with, in px numbers, for code that needs the
 * values in JS (MUI X derives row heights from `touchTarget + small`). Written
 * to `theme.unstable_densityScale` by `enhanceDensity`. */
export type ResolvedDensityScale = Record<DensitySizingKey, number> & {
  spacing: Record<DensityKey, number>;
};

/**
 * What `enhanceDensity` accepts as its second argument. The steps nest under
 * `spacing` because that is the surface they land on — `theme.spacing('small')`
 * resolves them — while the sizing constants size a box and sit at the top
 * level. Values are px; anything left out keeps its default.
 */
export type DensityScaleOverrides = Partial<Record<DensitySizingKey, number>> & {
  spacing?: Partial<Record<DensityKey, number>> | undefined;
};

export type EnhanceableTheme = Theme &
  Partial<
    Pick<
      CssVarsTheme,
      'rootSelector' | 'cssVarPrefix' | 'generateThemeVars' | 'generateStyleSheets'
    >
  > &
  Pick<ThemeOptions, 'modularCssLayers'>;

export type DensityEnhancedTheme<T extends EnhanceableTheme> = T & {
  components: NonNullable<EnhanceableTheme['components']>;
  vars?: Partial<Record<DensitySizingKey, string>> | undefined;
  unstable_densityScale: ResolvedDensityScale;
} & Record<DensitySizingKey, string>;

export function applyDensity<T extends EnhanceableTheme>(
  themeInput: T,
  scaleOverrides?: DensityScaleOverrides,
): DensityEnhancedTheme<T> {
  const theme = { ...themeInput } as DensityEnhancedTheme<T>;
  theme.components = { ...themeInput.components };

  const prevSpacing = themeInput.spacing as (
    ...args: ReadonlyArray<number | string>
  ) => string | number;

  const prefix = themeInput.cssVarPrefix ?? 'mui';
  const varPrefix = prefix ? `--${prefix}-` : '--';
  const hasVars = Boolean(themeInput.vars);
  const spacingOverrides = scaleOverrides?.spacing;

  const spacingScale = {} as Record<DensityKey, number>;
  const resolved: Record<string, string> = Object.create(null);
  const rootVars: Record<string, string> = {};

  DENSITY_KEYS.forEach((key) => {
    const px = spacingOverrides?.[key] ?? DEFAULT_STEP_PX[key];
    const pxStr = `${px}px`;
    const varName = `${varPrefix}spacing-${key}`;
    spacingScale[key] = px;
    rootVars[varName] = pxStr;

    if (hasVars) {
      const ref = `var(${varName}, ${pxStr})`;
      resolved[key] = ref;
      resolved[`-${key}`] = `calc(${ref} * -1)`;
    } else {
      resolved[key] = pxStr;
      resolved[`-${key}`] = `${-px}px`;
    }
  });

  const stepKeys = new Set(Object.keys(resolved));

  const makeKeyedSpacing = (
    base: (...args: ReadonlyArray<number | string>) => string | number,
  ): T['spacing'] => {
    const resolveArg = (arg: number | string) =>
      (typeof arg === 'string' ? resolved[arg] : undefined) ?? String(base(arg));
    const spacing = (...args: ReadonlyArray<number | string>): string => {
      if (args.length === 1) {
        return resolveArg(args[0]);
      }
      if (!args.some((arg) => typeof arg === 'string' && resolved[arg] !== undefined)) {
        return String(base(...args));
      }
      return args.map(resolveArg).join(' ');
    };
    (spacing as any).mui = true;
    (spacing as any).keys = stepKeys;
    return spacing as T['spacing'];
  };
  theme.spacing = makeKeyedSpacing(prevSpacing);

  const prevGenerateSpacing = (themeInput as any).generateSpacing;
  if (typeof prevGenerateSpacing === 'function') {
    (theme as any).generateSpacing = function generateSpacing(this: unknown) {
      return makeKeyedSpacing(
        prevGenerateSpacing.call(this ?? themeInput) as (
          ...args: ReadonlyArray<number | string>
        ) => string | number,
      );
    };
  }

  const densityScale = { spacing: spacingScale } as ResolvedDensityScale;
  const sizingVars = {} as Record<DensitySizingKey, string>;

  SIZING_KEYS.forEach((key) => {
    const px = scaleOverrides?.[key] ?? DEFAULT_SIZING_PX[key];
    const pxStr = `${px}px`;
    const varName = `${varPrefix}${key}`;
    densityScale[key] = px;
    theme[key] = pxStr;
    rootVars[varName] = pxStr;
    if (hasVars) {
      sizingVars[key] = `var(${varName}, ${pxStr})`;
    }
  });
  theme.unstable_densityScale = densityScale;

  if (themeInput.vars) {
    theme.vars = { ...themeInput.vars, ...sizingVars };
    const prevGenerateThemeVars = themeInput.generateThemeVars;
    if (prevGenerateThemeVars) {
      theme.generateThemeVars = () => ({ ...prevGenerateThemeVars(), ...sizingVars });
    }
  }

  const prevStyleSheets = themeInput.generateStyleSheets;
  if (prevStyleSheets) {
    const rootSelector = themeInput.rootSelector || ':root';
    theme.generateStyleSheets = () => [...prevStyleSheets(), { [rootSelector]: rootVars }];
  }

  return theme;
}
