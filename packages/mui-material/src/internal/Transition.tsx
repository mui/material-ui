/// <reference path="./react-transition-group.d.ts" />
'use client';
import * as React from 'react';
import PropTypes from 'prop-types';
import useEnhancedEffect from '@mui/utils/useEnhancedEffect';
// Material UI transitions must still work inside react-transition-group's TransitionGroup.
// Import only its context module; do not import its Transition or TransitionGroup components.
// Use RTG's explicit CJS file for Node ESM/SSR; package.json's `browser` field redirects
// browser bundles to RTG's ESM file.
// eslint-disable-next-line import/extensions -- Node ESM needs the explicit .js extension.
import TransitionGroupContext from 'react-transition-group/cjs/TransitionGroupContext.js';
import { reflow } from '../transitions/utils';

type RenderedTransitionStatus = 'entering' | 'entered' | 'exiting' | 'exited';
type InternalStatus = RenderedTransitionStatus | 'unmounted';

type TransitionEndListener =
  ((done: () => void) => void) | ((node: HTMLElement, done: () => void) => void);

interface InternalTransitionProps {
  in?: boolean | undefined;
  appear?: boolean | undefined;
  enter?: boolean | undefined;
  exit?: boolean | undefined;
  timeout?:
    | number
    | null
    | { appear?: number | undefined; enter?: number | undefined; exit?: number | undefined }
    | undefined;
  nodeRef: React.RefObject<HTMLElement | null>;
  mountOnEnter?: boolean | undefined;
  unmountOnExit?: boolean | undefined;
  addEndListener?: TransitionEndListener | undefined;
  reduceMotion?: boolean | undefined;
  getAutoTimeout?: (() => number | null | undefined) | undefined;
  onEnter?: ((isAppearing: boolean) => void) | undefined;
  onEntering?: ((isAppearing: boolean) => void) | undefined;
  onEntered?: ((isAppearing: boolean) => void) | undefined;
  onExit?: (() => void) | undefined;
  onExiting?: (() => void) | undefined;
  onExited?: (() => void) | undefined;
  children: (
    status: RenderedTransitionStatus,
    childProps: Record<string, unknown>,
  ) => React.ReactNode;
  [key: string]: unknown;
}

/**
 * Resolves the authored completion timeout for the current transition phase.
 * Auto durations are read by the caller at scheduling time so Grow/Collapse
 * can pass the latest measured value without storing it in React state.
 */
function getCompletionTimeout(
  isEntering: boolean,
  isAppearing: boolean,
  timeout: InternalTransitionProps['timeout'],
  autoTimeout: number | null | undefined,
): number | null {
  if (autoTimeout != null) {
    return autoTimeout;
  }

  if (timeout == null || typeof timeout === 'number') {
    return timeout ?? null;
  }

  if (isEntering) {
    return (isAppearing ? timeout.appear : undefined) ?? timeout.enter ?? null;
  }

  return timeout.exit ?? null;
}

function Transition(props: InternalTransitionProps): React.ReactNode {
  const {
    in: inProp = false,
    appear = false,
    enter = true,
    exit,
    mountOnEnter = false,
    unmountOnExit = false,
    timeout,
    addEndListener,
    reduceMotion = false,
    getAutoTimeout,
    nodeRef,
    onEnter,
    onEntering,
    onEntered,
    onExit,
    onExiting,
    onExited,
    children,
    ...childProps
  } = props;

  const parentGroup = React.useContext(TransitionGroupContext);

  // react-transition-group's TransitionGroup tells children whether the group
  // is still mounting. Material UI needs two values from that:
  // - shouldEnterOnMount: whether this child should run an enter animation now.
  // - isAppearing: the value passed to enter callbacks.
  // A child added after the group mounted still enters, but callbacks receive
  // isAppearing=false because the parent group is no longer mounting.
  const shouldEnterOnMount = parentGroup && !parentGroup.isMounting ? enter : appear;

  const [status, setStatus] = React.useState<InternalStatus>(() => {
    if (inProp) {
      return shouldEnterOnMount ? 'exited' : 'entered';
    }
    if (mountOnEnter || unmountOnExit) {
      return 'unmounted';
    }
    return 'exited';
  });

  const statusRef = React.useRef<InternalStatus>(status);
  statusRef.current = status;

  // Opening from `unmounted`: mount the child in the same commit that `in` turns
  // true so its ref is attached before effects run. react-transition-group did
  // this by deriving the status from props during render; handling it in a
  // layout effect instead would add a commit where the child is still null,
  // breaking consumers that read the ref right after `in` flips.
  if (inProp && status === 'unmounted') {
    statusRef.current = 'exited';
    setStatus('exited');
  }

  const shouldAppearOnMountRef = React.useRef(inProp && shouldEnterOnMount);
  const mountedRef = React.useRef(false);
  const cancelPendingRef = React.useRef<(() => void) | null>(null);
  // Remember which status already fired lifecycle callbacks. React StrictMode
  // can run effects twice in development; this prevents duplicate callbacks.
  const lastFiredStatusRef = React.useRef<InternalStatus>(status);
  // Store the isAppearing value for the current enter transition so the status
  // effect later calls onEntering/onEntered with the same value.
  const isAppearingRef = React.useRef(false);
  // Capture reduced motion at the start of each phase so prop updates do not
  // change the completion timing for an active transition.
  const transitionReduceMotionRef = React.useRef(reduceMotion);

  // Transition end callbacks can run after props changed. Read props through
  // refs updated before the lifecycle effects below so delayed work uses the
  // latest callbacks and timeout settings.
  const propsRef = React.useRef(props);
  const parentGroupRef = React.useRef(parentGroup);
  useEnhancedEffect(() => {
    propsRef.current = props;
    parentGroupRef.current = parentGroup;
  });

  const scheduleTransitionEnd = React.useCallback((isEntering: boolean) => {
    let active = true;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const clearTimer = () => {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
        timeoutId = undefined;
      }
    };
    const cancel = () => {
      active = false;
      clearTimer();
    };
    cancelPendingRef.current = cancel;

    const done = () => {
      if (active) {
        active = false;
        clearTimer();
        if (cancelPendingRef.current === cancel) {
          cancelPendingRef.current = null;
        }
        const nextStatus: RenderedTransitionStatus = isEntering ? 'entered' : 'exited';
        statusRef.current = nextStatus;
        setStatus(nextStatus);
      }
    };

    const current = propsRef.current;
    const node = current.nodeRef.current;
    if (!node) {
      if (process.env.NODE_ENV !== 'production') {
        console.warn(
          [
            'MUI: The transition child does not expose a DOM element.',
            'Make sure the child accepts a ref and forwards it to the underlying DOM element.',
            'The transition animation cannot be observed without a DOM element and will be skipped.',
          ].join('\n'),
        );
      }

      // Match react-transition-group: if there is no DOM node, there is no
      // transition to observe, so finish on the next tick.
      timeoutId = setTimeout(done, 0);
      return;
    }

    const authoredTimeout = getCompletionTimeout(
      isEntering,
      isAppearingRef.current,
      current.timeout,
      current.getAutoTimeout?.(),
    );
    const listener = current.addEndListener;
    const transitionReduceMotion = transitionReduceMotionRef.current;

    if (listener) {
      // Auto-duration consumers may skip measurement under reduced motion, but
      // still need a 0ms timeout when they provide addEndListener.
      const fallbackTimeout =
        authoredTimeout ??
        (transitionReduceMotion && current.getAutoTimeout !== undefined ? 0 : null);
      if (fallbackTimeout != null) {
        timeoutId = setTimeout(done, transitionReduceMotion ? 0 : fallbackTimeout);
      }

      // With nodeRef, react-transition-group calls addEndListener(done).
      // Material UI has long supported addEndListener(node, done). Keep both call
      // shapes so existing transition wrappers do not have to change.
      if (listener.length >= 2) {
        (listener as (node: HTMLElement, done: () => void) => void)(node, done);
      } else {
        (listener as (done: () => void) => void)(done);
      }
      return;
    }

    timeoutId = setTimeout(done, transitionReduceMotion ? 0 : (authoredTimeout ?? 0));
  }, []);

  const updateStatus = React.useCallback((mounting: boolean, isEntering: boolean) => {
    cancelPendingRef.current?.();
    cancelPendingRef.current = null;
    const current = propsRef.current;

    if (isEntering) {
      // If the node was just mounted, read layout before entering so the
      // browser applies the starting styles before the animation begins.
      if (current.mountOnEnter || current.unmountOnExit) {
        const node = current.nodeRef.current;
        if (node) {
          reflow(node);
        }
      }

      const isAppearing = parentGroupRef.current ? parentGroupRef.current.isMounting : mounting;
      isAppearingRef.current = isAppearing;

      // On updates, enter=false skips the enter animation. Move straight to
      // entered; the status effect will call onEntered, but onEnter/onEntering
      // must not fire.
      if (!mounting && current.enter === false) {
        statusRef.current = 'entered';
        setStatus('entered');
        return;
      }

      transitionReduceMotionRef.current = Boolean(current.reduceMotion);
      current.onEnter?.(isAppearing);
      statusRef.current = 'entering';
      setStatus('entering');
    } else {
      if (current.exit === false) {
        statusRef.current = 'exited';
        setStatus('exited');
        return;
      }

      transitionReduceMotionRef.current = Boolean(current.reduceMotion);
      current.onExit?.();
      statusRef.current = 'exiting';
      setStatus('exiting');
    }
  }, []);

  // Runs on mount. useEnhancedEffect is needed because the initial appear
  // transition may read layout before paint. In StrictMode development builds,
  // React mounts, cleans up, and mounts again; cleanup cancels pending work and
  // the status effect below restarts an active transition when effects reconnect.
  useEnhancedEffect(() => {
    mountedRef.current = true;
    if (shouldAppearOnMountRef.current) {
      shouldAppearOnMountRef.current = false;
      updateStatus(true, true);
    }
    return () => {
      mountedRef.current = false;
      cancelPendingRef.current?.();
      cancelPendingRef.current = null;
    };
  }, [updateStatus]);

  // Reconcile the rendered status after `in` or status changes:
  // - opening from unmounted is handled during render (see above) so the child
  //   is committed as exited with its ref attached before this effect runs.
  // - unmountOnExit removes the child after the exited state commits.
  // This matches react-transition-group's observable status steps without
  // running work after unrelated commits.
  useEnhancedEffect(() => {
    if (!mountedRef.current) {
      return;
    }
    const current = statusRef.current;

    if (inProp) {
      if (current !== 'entering' && current !== 'entered') {
        updateStatus(false, true);
      }
    } else if (current === 'entering' || current === 'entered') {
      updateStatus(false, false);
    } else if (current === 'exited' && unmountOnExit) {
      statusRef.current = 'unmounted';
      setStatus('unmounted');
    }
  }, [inProp, status, unmountOnExit, updateStatus]);

  // Fire lifecycle callbacks for committed status changes. The guard prevents
  // duplicate callbacks in StrictMode; propsRef keeps delayed callbacks fresh.
  // Completion is scheduled outside the guard so an active transition is
  // restarted when React reconnects effects while preserving state.
  useEnhancedEffect(() => {
    // `unmounted` is bookkeeping, not a real transition state. Do not fire
    // callbacks when moving into or out of it; otherwise the first open with
    // mountOnEnter/unmountOnExit would look like a completed exit.
    if (status === 'unmounted' || lastFiredStatusRef.current === 'unmounted') {
      lastFiredStatusRef.current = status;
      return;
    }
    const statusChanged = lastFiredStatusRef.current !== status;
    if (statusChanged) {
      lastFiredStatusRef.current = status;
    }

    const current = propsRef.current;
    if (status === 'entering' || status === 'exiting') {
      const isEntering = status === 'entering';
      if (statusChanged) {
        if (isEntering) {
          current.onEntering?.(isAppearingRef.current);
        } else {
          current.onExiting?.();
        }
      }
      if (cancelPendingRef.current === null && statusRef.current === status) {
        scheduleTransitionEnd(isEntering);
      }
    } else if (statusChanged) {
      if (status === 'entered') {
        current.onEntered?.(isAppearingRef.current);
      } else {
        current.onExited?.();
      }
    }
  }, [scheduleTransitionEnd, status]);

  if (status === 'unmounted') {
    return null;
  }

  // Nested Material UI transitions should not inherit this transition's parent group.
  // A null context keeps an outer TransitionGroup from controlling them.
  return (
    <TransitionGroupContext.Provider value={null}>
      {children(status as RenderedTransitionStatus, childProps)}
    </TransitionGroupContext.Provider>
  );
}

Transition.propTypes /* remove-proptypes */ = {
  // ┌────────────────────────────── Warning ──────────────────────────────┐
  // │ These PropTypes are generated from the TypeScript type definitions. │
  // │ To update them, edit the TypeScript types and run `pnpm proptypes`. │
  // └─────────────────────────────────────────────────────────────────────┘
  /**
   * @ignore
   */
  addEndListener: PropTypes.func,
  /**
   * @ignore
   */
  appear: PropTypes.bool,
  /**
   * @ignore
   */
  children: PropTypes.func.isRequired,
  /**
   * @ignore
   */
  enter: PropTypes.bool,
  /**
   * @ignore
   */
  exit: PropTypes.bool,
  /**
   * @ignore
   */
  getAutoTimeout: PropTypes.func,
  /**
   * @ignore
   */
  in: PropTypes.bool,
  /**
   * @ignore
   */
  mountOnEnter: PropTypes.bool,
  /**
   * @ignore
   */
  nodeRef: PropTypes.shape({
    current: (props, propName) => {
      if (props[propName] == null) {
        return null;
      }
      if (typeof props[propName] !== 'object' || props[propName].nodeType !== 1) {
        return /* minify-error-disabled */ new Error(
          `Expected prop '${propName}' to be of type Element`,
        );
      }
      return null;
    },
  }).isRequired,
  /**
   * @ignore
   */
  onEnter: PropTypes.func,
  /**
   * @ignore
   */
  onEntered: PropTypes.func,
  /**
   * @ignore
   */
  onEntering: PropTypes.func,
  /**
   * @ignore
   */
  onExit: PropTypes.func,
  /**
   * @ignore
   */
  onExited: PropTypes.func,
  /**
   * @ignore
   */
  onExiting: PropTypes.func,
  /**
   * @ignore
   */
  reduceMotion: PropTypes.bool,
  /**
   * @ignore
   */
  timeout: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.shape({
      appear: PropTypes.number,
      enter: PropTypes.number,
      exit: PropTypes.number,
    }),
  ]),
  /**
   * @ignore
   */
  unmountOnExit: PropTypes.bool,
} as any;

export default Transition;
export type { InternalTransitionProps, RenderedTransitionStatus };
