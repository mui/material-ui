'use client';
import * as React from 'react';
import useEnhancedEffect from '@mui/utils/useEnhancedEffect';
import type { ReducedMotionMode } from '../styles/createMotion';

const MEDIA_QUERY = '(prefers-reduced-motion: reduce)';
const NOOP = () => {};
const getDefaultSnapshot = () => false;
const getReducedMotionSnapshot = () => true;
const subscribeNoop = () => NOOP;
const NOOP_STORE = [getDefaultSnapshot, subscribeNoop] as const;

interface TransitionTiming {
  duration: string | number;
  delay: string | undefined;
}

const REDUCED_MOTION_TIMING: TransitionTiming = {
  duration: 0,
  delay: '0ms',
};

const REDUCED_MOTION_RESULT = {
  shouldReduceMotion: true,
  getTransitionTiming: (): TransitionTiming => REDUCED_MOTION_TIMING,
};

const DEFAULT_MOTION_RESULT = {
  shouldReduceMotion: false,
  getTransitionTiming: (timing: TransitionTiming): TransitionTiming => timing,
};

/**
 * Subscribes to the OS reduced-motion media query only when the theme mode needs it.
 * React 17 reads the media query after mount, matching useMediaQuery's fallback path.
 */
function useReducedMotionMediaQueryOld(enabled: boolean): boolean | null {
  const [matches, setMatches] = React.useState<boolean | null>(null);

  useEnhancedEffect(() => {
    if (!enabled) {
      setMatches(null);
      return undefined;
    }

    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      setMatches(false);
      return undefined;
    }

    const mediaQueryList = window.matchMedia(MEDIA_QUERY);
    const update = () => {
      setMatches(mediaQueryList.matches);
    };

    update();
    mediaQueryList.addEventListener('change', update);

    return () => {
      mediaQueryList.removeEventListener('change', update);
    };
  }, [enabled]);

  return enabled ? matches : false;
}

// See https://github.com/mui/material-ui/issues/41190#issuecomment-2040873379 for why
const safeReact = { ...React };
const maybeReactUseSyncExternalStore: undefined | any = safeReact.useSyncExternalStore;

/**
 * React 18+ can read the media query during client renders, so newly mounted
 * transitions do not start from the SSR-safe reduced-motion default.
 */
function useReducedMotionMediaQueryNew(enabled: boolean): boolean {
  const getServerSnapshot = enabled ? getReducedMotionSnapshot : getDefaultSnapshot;
  const [getSnapshot, subscribe] = React.useMemo(() => {
    if (!enabled || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return NOOP_STORE;
    }

    const mediaQueryList = window.matchMedia(MEDIA_QUERY);

    return [
      () => mediaQueryList.matches,
      (notify: () => void) => {
        mediaQueryList.addEventListener('change', notify);
        return () => {
          mediaQueryList.removeEventListener('change', notify);
        };
      },
    ];
  }, [enabled]);

  return maybeReactUseSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

const useReducedMotionMediaQuery =
  maybeReactUseSyncExternalStore !== undefined
    ? useReducedMotionMediaQueryNew
    : useReducedMotionMediaQueryOld;

/**
 * Resolves whether a Material UI transition should reduce motion and provides
 * adjusted CSS transition timing for MUI-owned duration/delay values.
 */
export default function useReducedMotion(
  mode: ReducedMotionMode,
  disablePrefersReducedMotion: boolean | undefined,
) {
  const prefersReducedMotion = useReducedMotionMediaQuery(
    !disablePrefersReducedMotion && mode === 'system',
  );
  const shouldReduceMotion =
    !disablePrefersReducedMotion &&
    (mode === 'always' || (mode === 'system' && prefersReducedMotion !== false));

  return shouldReduceMotion ? REDUCED_MOTION_RESULT : DEFAULT_MOTION_RESULT;
}
