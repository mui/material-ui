'use client';
import * as React from 'react';
import getReactElementRef from '@mui/utils/getReactElementRef';
import useReducedMotion from '../transitions/useReducedMotion';
import { useTheme } from '../zero-styled';
import {
  normalizedTransitionCallback,
  reflow,
  getTransitionProps,
  getTransitionChildStyle,
} from '../transitions/utils';
import useForkRef from '../utils/useForkRef';

/**
 * Returns the props of the internal `Transition` for the components that only toggle
 * inline styles on their child: Fade, Grow and Zoom.
 *
 * `startTransition` sets the transition (and any exit styles) on the node.
 * It runs before the user's `onEnter` and `onExit`.
 */
export default function useStyleTransition(props, ref, styles, hiddenStyles, startTransition) {
  const {
    addEndListener,
    children,
    disablePrefersReducedMotion,
    easing,
    in: inProp,
    onEnter,
    onEntered,
    onEntering,
    onExit,
    onExited,
    onExiting,
    style,
    timeout,
    ...other
  } = props;
  const theme = useTheme();
  const reducedMotion = useReducedMotion(theme.motion.reducedMotion, disablePrefersReducedMotion);

  const nodeRef = React.useRef(null);
  const handleRef = useForkRef(nodeRef, getReactElementRef(children), ref);

  const start = (node, mode) =>
    startTransition(
      node,
      mode,
      getTransitionProps({ style, timeout, easing }, { mode }),
      reducedMotion,
      theme,
    );

  const handleEnter = normalizedTransitionCallback(nodeRef, (node, isAppearing) => {
    if (!reducedMotion.shouldReduceMotion) {
      reflow(node); // Force layout so the animation starts from the initial styles.
    }

    start(node, 'enter');

    if (onEnter) {
      onEnter(node, isAppearing);
    }
  });

  const handleExit = normalizedTransitionCallback(nodeRef, (node) => {
    start(node, 'exit');

    if (onExit) {
      onExit(node);
    }
  });

  const handleExited = normalizedTransitionCallback(nodeRef, (node) => {
    // Clear transition CSS after exit so fixed elements like Backdrop do not
    // keep a compositor layer alive and cause idle CPU usage. handleEnter sets
    // it again on next open.
    node.style.transition = '';

    if (onExited) {
      onExited(node);
    }
  });

  const handleAddEndListener = addEndListener
    ? (next) => {
        addEndListener(nodeRef.current, next);
      }
    : undefined;

  return {
    in: inProp,
    nodeRef,
    onEnter: handleEnter,
    onEntered: normalizedTransitionCallback(nodeRef, onEntered),
    onEntering: normalizedTransitionCallback(nodeRef, onEntering),
    onExit: handleExit,
    onExited: handleExited,
    onExiting: normalizedTransitionCallback(nodeRef, onExiting),
    addEndListener: handleAddEndListener,
    reduceMotion: reducedMotion.shouldReduceMotion,
    timeout: timeout === 'auto' ? null : timeout,
    ...other,
    children: (state, { ownerState, ...restChildProps }) => {
      // Do not pass ownerState to a DOM child. ownerState is only for
      // Material UI styling, and React would treat it as an invalid DOM attribute.
      const childStyle = getTransitionChildStyle(
        state,
        inProp,
        styles,
        hiddenStyles,
        style,
        children.props.style,
      );

      return React.cloneElement(children, {
        style: childStyle,
        ref: handleRef,
        ...restChildProps,
      });
    },
  };
}

/**
 * Creates the `startTransition` of a component that animates a single CSS property.
 */
export function transitionProperty(property) {
  return (node, mode, { duration, delay, easing }, reducedMotion, theme) => {
    node.style.transition = theme.transitions.create(property, {
      ...reducedMotion.getTransitionTiming({ duration, delay }),
      easing,
    });
  };
}
