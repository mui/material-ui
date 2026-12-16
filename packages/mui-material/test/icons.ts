import * as React from 'react';
import { render } from '@mui/internal-test-utils';

type IconComponent = React.ComponentType<any> | React.ExoticComponent<any>;

const glyphCache = new WeakMap<IconComponent, string>();

function getGlyph(svg: Element): string {
  return Array.from(svg.children)
    .filter((child) => child.localName !== 'title')
    .map((child) => child.outerHTML)
    .join('');
}

function getIconName(Icon: any): string {
  return Icon.type?.render?.displayName ?? 'icon';
}

function getIconGlyph(Icon: IconComponent): string {
  const cached = glyphCache.get(Icon);
  if (cached !== undefined) {
    return cached;
  }
  const { container, unmount } = render(React.createElement(Icon), {
    container: document.createElement('div'),
  });
  const svg = container.querySelector('svg');
  const glyph = svg && getGlyph(svg);
  unmount();
  if (glyph == null) {
    throw new Error(`${getIconName(Icon)} does not render an <svg> element.`);
  }
  glyphCache.set(Icon, glyph);
  return glyph;
}

/**
 * Returns the `<svg>` elements inside `container` that draw the same shapes as `Icon`.
 */
export function queryAllByIcon(container: ParentNode, Icon: IconComponent): SVGSVGElement[] {
  const glyph = getIconGlyph(Icon);
  return Array.from(container.querySelectorAll('svg')).filter((svg) => getGlyph(svg) === glyph);
}

/**
 * Returns the single `<svg>` element inside `container` that draws the same shapes as `Icon`.
 * Throws if there is not exactly one.
 */
export function getByIcon(container: ParentNode, Icon: IconComponent): SVGSVGElement {
  const matches = queryAllByIcon(container, Icon);
  if (matches.length !== 1) {
    throw new Error(
      `Expected exactly one element rendering ${getIconName(Icon)}, found ${matches.length}.`,
    );
  }
  return matches[0];
}
