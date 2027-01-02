'use client';
import * as React from 'react';
import PropTypes from 'prop-types';
import elementAcceptingRef from '@mui/utils/elementAcceptingRef';
import Transition from '../internal/Transition';
import useStyleTransition from '../internal/useStyleTransition';

function getScale(value) {
  return `scale(${value}, ${value ** 2})`;
}

const styles = {
  entering: { opacity: 1, transform: getScale(1) },
  entered: { opacity: 1, transform: 'none' },
  exiting: { opacity: 0, transform: getScale(0.75) },
  exited: { opacity: 0, transform: getScale(0.75) },
};

const hiddenStyles = { opacity: 0, transform: getScale(0.75), visibility: 'hidden' };

/**
 * The Grow transition is used by the [Tooltip](/material-ui/react-tooltip/) and
 * [Popover](/material-ui/react-popover/) components.
 */
const Grow = React.forwardRef(function Grow(props, ref) {
  const { appear = true, disablePrefersReducedMotion = false, timeout = 'auto', ...other } = props;
  const autoTimeout = React.useRef(null);

  const startTransition = (node, mode, transitionProps, reducedMotion, theme) => {
    let { duration } = transitionProps;
    autoTimeout.current = null;
    if (timeout === 'auto' && !reducedMotion.shouldReduceMotion) {
      duration = theme.transitions.getAutoHeightDuration(node.clientHeight);
      autoTimeout.current = duration;
    }
    const transitionTiming = reducedMotion.getTransitionTiming({
      duration,
      delay: transitionProps.delay,
    });
    const scaleDuration = (factor) =>
      typeof transitionTiming.duration === 'string'
        ? transitionTiming.duration
        : transitionTiming.duration * factor;

    node.style.transition = [
      theme.transitions.create('opacity', transitionTiming),
      theme.transitions.create('transform', {
        duration: scaleDuration(0.666),
        delay:
          mode === 'exit' ? transitionTiming.delay || scaleDuration(0.333) : transitionTiming.delay,
        easing: transitionProps.easing,
      }),
    ].join(',');

    if (mode === 'exit') {
      node.style.opacity = 0;
      node.style.transform = getScale(0.75);
    }
  };

  const rootProps = useStyleTransition(
    {
      appear,
      disablePrefersReducedMotion,
      timeout,
      getAutoTimeout: timeout === 'auto' ? () => autoTimeout.current : undefined,
      ...other,
    },
    ref,
    styles,
    hiddenStyles,
    startTransition,
  );

  return <Transition {...rootProps} />;
});

Grow.propTypes /* remove-proptypes */ = {
  // ┌────────────────────────────── Warning ──────────────────────────────┐
  // │ These PropTypes are generated from the TypeScript type definitions. │
  // │    To update them, edit the d.ts file and run `pnpm proptypes`.     │
  // └─────────────────────────────────────────────────────────────────────┘
  /**
   * Add a custom transition end trigger.
   * Use it when you need custom logic to decide when the transition has ended.
   * Note: Timeouts are still used as a fallback if provided.
   *
   * @param {HTMLElement} node The transitioning DOM node.
   * @param {Function} done Call this when the transition has finished.
   */
  addEndListener: PropTypes.func,
  /**
   * Perform the enter transition when it first mounts if `in` is also `true`.
   * Set this to `false` to disable this behavior.
   * @default true
   */
  appear: PropTypes.bool,
  /**
   * A single child content element.
   */
  children: elementAcceptingRef.isRequired,
  /**
   * If `true`, the transition ignores `theme.motion.reducedMotion` and keeps its normal timing.
   * @default false
   */
  disablePrefersReducedMotion: PropTypes.bool,
  /**
   * The transition timing function.
   * You may specify a single easing or a object containing enter and exit values.
   */
  easing: PropTypes.oneOfType([
    PropTypes.shape({
      enter: PropTypes.string,
      exit: PropTypes.string,
    }),
    PropTypes.string,
  ]),
  /**
   * If `true`, the component will transition in.
   */
  in: PropTypes.bool,
  /**
   * The duration for the transition, in milliseconds.
   * You may specify a single timeout for all transitions, or individually with an object.
   *
   * Set to 'auto' to automatically calculate transition time based on height.
   * @default 'auto'
   */
  timeout: PropTypes.oneOfType([
    PropTypes.oneOf(['auto']),
    PropTypes.number,
    PropTypes.shape({
      appear: PropTypes.number,
      enter: PropTypes.number,
      exit: PropTypes.number,
    }),
  ]),
};

if (Grow) {
  Grow.muiSupportAuto = true;
}

export default Grow;
