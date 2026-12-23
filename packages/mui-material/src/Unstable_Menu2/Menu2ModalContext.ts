'use client';
import * as React from 'react';

export interface Menu2ModalContextValue {
  triggerRef: React.RefObject<HTMLElement | null>;
  blockerRef: React.RefObject<HTMLDivElement | null>;
}

// Non-modal and hover-opened menus have no blocker or scroll lock.
const Menu2ModalContext = React.createContext<Menu2ModalContextValue | null>(null);

if (process.env.NODE_ENV !== 'production') {
  Menu2ModalContext.displayName = 'Menu2ModalContext';
}

export default Menu2ModalContext;
