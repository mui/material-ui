'use client';
import * as React from 'react';
import getReactElementRef from '@mui/utils/getReactElementRef';
import Transition from '../internal/Transition';
import type { TransitionProps } from './types';
import useReducedMotion from './useReducedMotion';
import { useTheme } from '../zero-styled';
import { reflow, getTransitionProps, getTransitionChildStyle } from './utils';
import useForkRef from '../utils/useForkRef';

interface SimpleTransitionProps extends TransitionProps {
  children: React.ReactElement<
    React.HTMLAttributes<HTMLElement> & React.RefAttributes<HTMLElement>
  >;
}

export default function createSimpleTransition(
  property: 'opacity' | 'transform',
  from: string | number,
  to: string | number,
) {
  const exited = { [property]: from };
  const entered = { [property]: to };
  const styles = { entering: entered, entered, exiting: exited, exited };
  const hiddenStyles: React.CSSProperties = { ...exited, visibility: 'hidden' };

  return React.forwardRef<HTMLElement, SimpleTransitionProps>(
    function SimpleTransition(props, ref) {
      const theme = useTheme();
      const defaultTimeout = {
        enter: theme.transitions.duration.enteringScreen,
        exit: theme.transitions.duration.leavingScreen,
      };

      const {
        addEndListener,
        appear = true,
        children,
        disablePrefersReducedMotion = false,
        easing,
        in: inProp,
        onEnter,
        onEntered,
        onEntering,
        onExit,
        onExited,
        onExiting,
        style,
        timeout = defaultTimeout,
        ...other
      } = props;
      const reducedMotion = useReducedMotion(
        theme.motion.reducedMotion,
        disablePrefersReducedMotion,
      );

      const nodeRef = React.useRef<HTMLElement>(null);
      const handleRef = useForkRef(nodeRef, getReactElementRef(children), ref);

      function setTransition(node: HTMLElement, mode: 'enter' | 'exit') {
        const transitionProps = getTransitionProps({ style, timeout, easing }, { mode });
        const { duration, delay } = reducedMotion.getTransitionTiming(transitionProps);

        node.style.transition = theme.transitions.create(property, {
          duration,
          easing: transitionProps.easing,
          delay,
        });
      }

      function handleEnter(isAppearing: boolean) {
        const node = nodeRef.current!;
        if (!reducedMotion.shouldReduceMotion) {
          reflow(node); // Force layout so the animation starts from the initial styles.
        }
        setTransition(node, 'enter');
        onEnter?.(node, isAppearing);
      }

      function handleExit() {
        const node = nodeRef.current!;
        setTransition(node, 'exit');
        onExit?.(node);
      }

      function handleExited() {
        // Clear the transition so fixed elements like Backdrop don't keep a compositor layer alive.
        const node = nodeRef.current!;
        node.style.transition = '';
        onExited?.(node);
      }

      const handleAddEndListener = addEndListener
        ? (next: () => void) => addEndListener(nodeRef.current!, next)
        : undefined;

      return (
        <Transition
          appear={appear}
          in={inProp}
          nodeRef={nodeRef}
          onEnter={handleEnter}
          onEntered={(isAppearing) => onEntered?.(nodeRef.current!, isAppearing)}
          onEntering={(isAppearing) => onEntering?.(nodeRef.current!, isAppearing)}
          onExit={handleExit}
          onExited={handleExited}
          onExiting={() => onExiting?.(nodeRef.current!)}
          addEndListener={handleAddEndListener}
          reduceMotion={reducedMotion.shouldReduceMotion}
          timeout={timeout}
          {...other}
        >
          {(state, { ownerState, ...restChildProps }) => {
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
          }}
        </Transition>
      );
    },
  );
}
