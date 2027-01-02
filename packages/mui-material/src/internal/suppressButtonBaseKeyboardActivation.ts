import type * as React from 'react';
import type { MuiKeyboardEvent } from '../ButtonBase/useButtonBase';

/**
 * Base UI owns Enter and Space activation for an element that is not a native button.
 * ButtonBase would emulate a second click, and `defaultMuiPrevented` turns that off.
 * Spread the result after the merged props, passing them in to keep their key handlers.
 */
export default function suppressButtonBaseKeyboardActivation(props?: {
  onKeyDown?: React.KeyboardEventHandler<HTMLElement> | undefined;
  onKeyUp?: React.KeyboardEventHandler<HTMLElement> | undefined;
}) {
  const externalOnKeyDown = props?.onKeyDown;
  const externalOnKeyUp = props?.onKeyUp;

  return {
    onKeyDown(event: MuiKeyboardEvent) {
      externalOnKeyDown?.(event);
      event.defaultMuiPrevented = true;
      if (event.key === ' ' && event.target === event.currentTarget) {
        // ButtonBase no longer prevents the page scroll, and Base UI skips it when a consumer
        // cancels its handler.
        event.preventDefault();
      }
    },
    onKeyUp(event: MuiKeyboardEvent) {
      externalOnKeyUp?.(event);
      event.defaultMuiPrevented = true;
    },
  };
}
