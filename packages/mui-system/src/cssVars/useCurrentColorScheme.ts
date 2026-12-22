'use client';
import * as React from 'react';
import {
  DEFAULT_MODE_STORAGE_KEY,
  DEFAULT_COLOR_SCHEME_STORAGE_KEY,
} from '../InitColorSchemeScript/InitColorSchemeScript';
import type { StorageManager } from './localStorageManager';
import localStorageManager from './localStorageManager';

export type Mode = 'light' | 'dark' | 'system';
export type SystemMode = Exclude<Mode, 'system'>;

export interface State<SupportedColorScheme extends string> {
  /**
   * User selected mode.
   * Note: on the server, mode is always undefined
   */
  mode: 'light' | 'dark' | 'system' | undefined;
  /**
   * Only valid if `mode: 'system'`, either 'light' | 'dark'.
   */
  systemMode: 'light' | 'dark' | undefined;
  /**
   * The color scheme for the light mode.
   */
  lightColorScheme: SupportedColorScheme;
  /**
   * The color scheme for the dark mode.
   */
  darkColorScheme: SupportedColorScheme;
}

export type Result<SupportedColorScheme extends string> = State<SupportedColorScheme> & {
  /**
   * The current application color scheme. It is always `undefined` on the server.
   */
  colorScheme: SupportedColorScheme | undefined;
  /**
   * `mode` is saved to internal state and localStorage
   * If `mode` is null, it will be reset to the defaultMode
   */
  setMode: (mode: Mode | null) => void;
  /**
   * `colorScheme` is saved to internal state and localStorage
   * If `colorScheme` is null, it will be reset to the defaultColorScheme (light | dark)
   */
  setColorScheme: (
    colorScheme:
      | SupportedColorScheme
      | Partial<{
          light: SupportedColorScheme | null;
          dark: SupportedColorScheme | null;
        }>
      | null,
  ) => void;
};

function noop() {}

export function getSystemMode(mode: undefined | string): SystemMode | undefined {
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    mode === 'system'
  ) {
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    if (mql.matches) {
      return 'dark';
    }
    return 'light';
  }
  return undefined;
}

function getActiveMode(state: State<string>) {
  return state.mode === 'system' ? state.systemMode : state.mode;
}

export function getColorScheme<SupportedColorScheme extends string>(
  state: State<SupportedColorScheme>,
) {
  const mode = getActiveMode(state);
  if (mode === 'light') {
    return state.lightColorScheme;
  }
  if (mode === 'dark') {
    return state.darkColorScheme;
  }
  return undefined;
}

interface UseCurrentColoSchemeOptions<SupportedColorScheme extends string> {
  defaultLightColorScheme: SupportedColorScheme;
  defaultDarkColorScheme: SupportedColorScheme;
  supportedColorSchemes: Array<SupportedColorScheme>;
  defaultMode?: Mode | undefined;
  modeStorageKey?: string | undefined;
  colorSchemeStorageKey?: string | undefined;
  storageWindow?: Window | null | undefined;
  storageManager?: StorageManager | null | undefined;
  noSsr?: boolean | undefined;
}

export default function useCurrentColorScheme<SupportedColorScheme extends string>(
  options: UseCurrentColoSchemeOptions<SupportedColorScheme>,
): Result<SupportedColorScheme> {
  const {
    defaultMode = 'light',
    defaultLightColorScheme,
    defaultDarkColorScheme,
    supportedColorSchemes = [],
    modeStorageKey = DEFAULT_MODE_STORAGE_KEY,
    colorSchemeStorageKey = DEFAULT_COLOR_SCHEME_STORAGE_KEY,
    storageWindow = typeof window === 'undefined' ? undefined : window,
    storageManager = localStorageManager,
    noSsr = false,
  } = options;

  const joinedColorSchemes = supportedColorSchemes.join(',');
  const isMultiSchemes = supportedColorSchemes.length > 1;
  const modeStorage = React.useMemo(
    () => storageManager?.({ key: modeStorageKey, storageWindow }),
    [storageManager, modeStorageKey, storageWindow],
  );
  const lightStorage = React.useMemo(
    () => storageManager?.({ key: `${colorSchemeStorageKey}-light`, storageWindow }),
    [storageManager, colorSchemeStorageKey, storageWindow],
  );
  const darkStorage = React.useMemo(
    () => storageManager?.({ key: `${colorSchemeStorageKey}-dark`, storageWindow }),
    [storageManager, colorSchemeStorageKey, storageWindow],
  );

  const [state, setState] = React.useState(() => {
    const initialMode = modeStorage?.get(defaultMode) || defaultMode;
    const lightColorScheme = lightStorage?.get(defaultLightColorScheme) || defaultLightColorScheme;
    const darkColorScheme = darkStorage?.get(defaultDarkColorScheme) || defaultDarkColorScheme;
    return {
      mode: initialMode,
      systemMode: getSystemMode(initialMode),
      lightColorScheme,
      darkColorScheme,
    } as State<SupportedColorScheme>;
  });
  const [isClient, setIsClient] = React.useState(noSsr || !isMultiSchemes);
  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsClient(true); // to rerender the component after hydration
  }, []);

  const colorScheme = getColorScheme(state);

  const setMode: Result<SupportedColorScheme>['setMode'] = React.useCallback(
    (mode) => {
      setState((currentState) => {
        if (mode === currentState.mode) {
          // do nothing if mode does not change
          return currentState;
        }
        const newMode = mode ?? defaultMode;
        modeStorage?.set(newMode);
        return {
          ...currentState,
          mode: newMode,
          systemMode: getSystemMode(newMode),
        };
      });
    },
    [modeStorage, defaultMode],
  );

  const setColorScheme: Result<SupportedColorScheme>['setColorScheme'] = React.useCallback(
    (value) => {
      function validate(scheme: SupportedColorScheme | undefined) {
        if (scheme && !joinedColorSchemes.includes(scheme)) {
          console.error(`\`${scheme}\` does not exist in \`theme.colorSchemes\`.`);
          return undefined;
        }
        return scheme || undefined;
      }

      let light: SupportedColorScheme | undefined;
      let dark: SupportedColorScheme | undefined;
      let active: SupportedColorScheme | undefined;
      if (!value) {
        light = defaultLightColorScheme;
        dark = defaultDarkColorScheme;
      } else if (typeof value === 'string') {
        active = validate(value);
        if (!active) {
          return;
        }
      } else {
        light = validate(value.light === null ? defaultLightColorScheme : value.light);
        dark = validate(value.dark === null ? defaultDarkColorScheme : value.dark);
      }

      setState((currentState) => {
        // A preceding setMode in the same event may have changed the active mode.
        const mode = getActiveMode(currentState);
        const nextLight = active && mode === 'light' ? active : light;
        const nextDark = active && mode === 'dark' ? active : dark;
        const newState = { ...currentState };
        if (nextLight !== undefined) {
          lightStorage?.set(nextLight);
          newState.lightColorScheme = nextLight;
        }
        if (nextDark !== undefined) {
          darkStorage?.set(nextDark);
          newState.darkColorScheme = nextDark;
        }
        return newState;
      });
    },
    [
      joinedColorSchemes,
      lightStorage,
      darkStorage,
      defaultLightColorScheme,
      defaultDarkColorScheme,
    ],
  );

  React.useEffect(() => {
    if (typeof window.matchMedia !== 'function' || !isMultiSchemes) {
      return undefined;
    }
    function handler(event: MediaQueryList | MediaQueryListEvent) {
      const systemMode = event.matches ? 'dark' : 'light';
      setState((currentState) => {
        if (currentState.mode !== 'system' || currentState.systemMode === systemMode) {
          return currentState;
        }
        return { ...currentState, systemMode };
      });
    }

    // Always listen to System preference
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    // Intentionally use deprecated listener methods to support iOS & old browsers
    media.addListener(handler);
    handler(media);
    return () => {
      media.removeListener(handler);
    };
  }, [isMultiSchemes]);

  // Handle when localStorage has changed
  React.useEffect(() => {
    if (isMultiSchemes) {
      const unsubscribeMode =
        modeStorage?.subscribe((value: Mode) => {
          if (!value || ['light', 'dark', 'system'].includes(value)) {
            setMode((value as Mode) || defaultMode);
          }
        }) || noop;
      const unsubscribeLight =
        lightStorage?.subscribe((value: SupportedColorScheme) => {
          if (!value || joinedColorSchemes.match(value)) {
            setColorScheme({ light: value as SupportedColorScheme | null });
          }
        }) || noop;
      const unsubscribeDark =
        darkStorage?.subscribe((value: SupportedColorScheme) => {
          if (!value || joinedColorSchemes.match(value)) {
            setColorScheme({ dark: value as SupportedColorScheme | null });
          }
        }) || noop;
      return () => {
        unsubscribeMode();
        unsubscribeLight();
        unsubscribeDark();
      };
    }
    return undefined;
  }, [
    setColorScheme,
    setMode,
    joinedColorSchemes,
    defaultMode,
    storageWindow,
    isMultiSchemes,
    modeStorage,
    lightStorage,
    darkStorage,
  ]);

  return {
    ...state,
    mode: isClient ? state.mode : undefined,
    systemMode: isClient ? state.systemMode : undefined,
    colorScheme: isClient ? colorScheme : undefined,
    setMode,
    setColorScheme,
  };
}
