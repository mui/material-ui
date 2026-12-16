'use client';
import * as React from 'react';
import SvgIcon from './SvgIcon';

/**
 * Private module reserved for @mui packages.
 */
export default function createSvgIcon(path, displayName) {
  const iconName = `${displayName}Icon`;

  function Component(props, ref) {
    return (
      <SvgIcon data-testid={iconName} ref={ref} {...props}>
        {path}
      </SvgIcon>
    );
  }

  if (process.env.NODE_ENV !== 'production') {
    // Need to set `displayName` on the inner component for React.memo.
    // React prior to 16.14 ignores `displayName` on the wrapper.
    Component.displayName = iconName;
  }

  Component.muiName = SvgIcon.muiName;

  return React.memo(React.forwardRef(Component));
}
