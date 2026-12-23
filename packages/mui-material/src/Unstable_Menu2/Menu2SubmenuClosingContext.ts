'use client';
import * as React from 'react';

export interface Menu2SubmenuClosingContextValue {
  /**
   * Whether the popup is closed and running its exit transition.
   */
  closing: boolean;
  retainClosingTint: boolean;
  onClosingChange?: ((closing: boolean) => void) | undefined;
}

const Menu2SubmenuClosingContext = React.createContext<Menu2SubmenuClosingContextValue>({
  closing: false,
  retainClosingTint: true,
});

if (process.env.NODE_ENV !== 'production') {
  Menu2SubmenuClosingContext.displayName = 'Menu2SubmenuClosingContext';
}

export default Menu2SubmenuClosingContext;
