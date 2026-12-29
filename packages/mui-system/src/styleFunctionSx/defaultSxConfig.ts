import { padding, margin } from '../spacing';
import { borderRadius, borderTransform } from '../borders';
import { gap, rowGap, columnGap } from '../cssGrid';
import { paletteTransform } from '../palette';
import { maxWidth, sizingTransform } from '../sizing';
import type { StyleFunction, TransformFunction } from '../style';

type SimpleStyleFunction<PropKey extends keyof any> = StyleFunction<Partial<Record<PropKey, any>>>;

export interface SxConfigRecord {
  cssProperty?: keyof React.CSSProperties | false | undefined;
  /**
   * dot access in `Theme`
   */
  themeKey?: string | undefined;
  transform?: TransformFunction | undefined;
  style?: SimpleStyleFunction<any> | undefined;
}

export type SxConfig = Record<string, SxConfigRecord>;

// Many sx properties share the same config. Build a fresh record for each
// property (rather than sharing one object) so entries stay independent,
// exactly as with the hand-written object literal this replaces.
function configForKeys(keys: string[], config: SxConfigRecord = {}): SxConfig {
  return Object.fromEntries(keys.map((key) => [key, { ...config }]));
}

const defaultSxConfig: SxConfig = {
  // borders
  ...configForKeys(['border', 'borderTop', 'borderRight', 'borderBottom', 'borderLeft'], {
    themeKey: 'borders',
    transform: borderTransform as TransformFunction,
  }),
  ...configForKeys(
    ['borderColor', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor'],
    { themeKey: 'palette' },
  ),
  outline: { themeKey: 'borders', transform: borderTransform as TransformFunction },
  outlineColor: { themeKey: 'palette' },
  borderRadius: { themeKey: 'shape.borderRadius', style: borderRadius },

  // palette
  color: { themeKey: 'palette', transform: paletteTransform as TransformFunction },
  bgcolor: {
    themeKey: 'palette',
    cssProperty: 'backgroundColor',
    transform: paletteTransform as TransformFunction,
  },
  backgroundColor: { themeKey: 'palette', transform: paletteTransform as TransformFunction },

  // spacing
  ...configForKeys(
    [
      'p',
      'pt',
      'pr',
      'pb',
      'pl',
      'px',
      'py',
      'padding',
      'paddingTop',
      'paddingRight',
      'paddingBottom',
      'paddingLeft',
      'paddingX',
      'paddingY',
      'paddingInline',
      'paddingInlineStart',
      'paddingInlineEnd',
      'paddingBlock',
      'paddingBlockStart',
      'paddingBlockEnd',
    ],
    { style: padding },
  ),
  ...configForKeys(
    [
      'm',
      'mt',
      'mr',
      'mb',
      'ml',
      'mx',
      'my',
      'margin',
      'marginTop',
      'marginRight',
      'marginBottom',
      'marginLeft',
      'marginX',
      'marginY',
      'marginInline',
      'marginInlineStart',
      'marginInlineEnd',
      'marginBlock',
      'marginBlockStart',
      'marginBlockEnd',
    ],
    { style: margin },
  ),

  // display
  displayPrint: {
    cssProperty: false,
    transform: ((value: any) => ({
      '@media print': {
        display: value,
      },
    })) as unknown as TransformFunction,
  },
  ...configForKeys(['display', 'overflow', 'textOverflow', 'visibility', 'whiteSpace']),

  // flexbox
  ...configForKeys([
    'flexBasis',
    'flexDirection',
    'flexWrap',
    'justifyContent',
    'alignItems',
    'alignContent',
    'order',
    'flex',
    'flexGrow',
    'flexShrink',
    'alignSelf',
    'justifyItems',
    'justifySelf',
  ]),

  // grid
  gap: { style: gap },
  rowGap: { style: rowGap },
  columnGap: { style: columnGap },
  ...configForKeys([
    'gridColumn',
    'gridRow',
    'gridAutoFlow',
    'gridAutoColumns',
    'gridAutoRows',
    'gridTemplateColumns',
    'gridTemplateRows',
    'gridTemplateAreas',
    'gridArea',
  ]),

  // positions
  position: {},
  zIndex: { themeKey: 'zIndex' },
  ...configForKeys(['top', 'right', 'bottom', 'left']),

  // shadows
  boxShadow: { themeKey: 'shadows' },

  // sizing
  width: { transform: sizingTransform as unknown as TransformFunction },
  maxWidth: { style: maxWidth },
  ...configForKeys(['minWidth', 'height', 'maxHeight', 'minHeight'], {
    transform: sizingTransform as unknown as TransformFunction,
  }),
  boxSizing: {},

  // typography
  font: { themeKey: 'font' },
  ...configForKeys(['fontFamily', 'fontSize', 'fontStyle', 'fontWeight'], {
    themeKey: 'typography',
  }),
  ...configForKeys(['letterSpacing', 'textTransform', 'lineHeight', 'textAlign']),
  typography: { cssProperty: false, themeKey: 'typography' },
};

export default defaultSxConfig;
