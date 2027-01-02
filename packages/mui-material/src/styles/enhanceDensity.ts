import resolveProps from '@mui/utils/resolveProps';
import type { Breakpoint } from '@mui/system';
import type { Theme } from './createTheme';
import type { DensityEnhancedTheme, DensityScaleOverrides, EnhanceableTheme } from './densityScale';
import { applyDensity } from './densityScale';
import switchClasses from '../Switch/switchClasses';
import toggleButtonGroupClasses from '../ToggleButtonGroup/toggleButtonGroupClasses';
import paginationItemClasses from '../PaginationItem/paginationItemClasses';
import breadcrumbsClasses from '../Breadcrumbs/breadcrumbsClasses';
import buttonBaseClasses from '../ButtonBase/buttonBaseClasses';
import tabClasses from '../Tab/tabClasses';
import stepLabelClasses from '../StepLabel/stepLabelClasses';
import tablePaginationClasses from '../TablePagination/tablePaginationClasses';
import tableCellClasses from '../TableCell/tableCellClasses';
import accordionSummaryClasses from '../AccordionSummary/accordionSummaryClasses';
import inputLabelClasses from '../InputLabel/inputLabelClasses';
import autocompleteClasses from '../Autocomplete/autocompleteClasses';
import outlinedInputClasses from '../OutlinedInput/outlinedInputClasses';
import inputBaseClasses from '../InputBase/inputBaseClasses';
import filledInputClasses from '../FilledInput/filledInputClasses';
import inputClasses from '../Input/inputClasses';
import selectClasses from '../Select/selectClasses';
import nativeSelectClasses from '../NativeSelect/nativeSelectClasses';
import formControlLabelClasses from '../FormControlLabel/formControlLabelClasses';
import inputAdornmentClasses from '../InputAdornment/inputAdornmentClasses';
import listItemIconClasses from '../ListItemIcon/listItemIconClasses';
import listItemAvatarClasses from '../ListItemAvatar/listItemAvatarClasses';
import listItemButtonClasses from '../ListItemButton/listItemButtonClasses';
import dialogTitleClasses from '../DialogTitle/dialogTitleClasses';
import cardContentClasses from '../CardContent/cardContentClasses';
import dividerClasses from '../Divider/dividerClasses';
import listItemTextClasses from '../ListItemText/listItemTextClasses';

type ThemeComponents = NonNullable<Theme['components']>;

type ThemeComponentName = Exclude<keyof ThemeComponents, 'mergeClassNameAndStyle'>;

type StyleOverridesOf<Name extends ThemeComponentName> =
  NonNullable<ThemeComponents[Name]> extends { styleOverrides?: infer Overrides | undefined }
    ? NonNullable<Overrides>
    : never;

type ThemeComponentSlot<Name extends ThemeComponentName> = Extract<
  keyof StyleOverridesOf<Name>,
  string
>;

function addStyleOverride<Name extends ThemeComponentName, Slot extends ThemeComponentSlot<Name>>(
  components: ThemeComponents,
  name: Name,
  slot: Slot,
  overrides: NonNullable<StyleOverridesOf<Name>[Slot]>,
): void {
  const component = components[name] as Record<string, any> | undefined;
  const existing = component?.styleOverrides?.[slot];
  (components as Record<string, any>)[name] = {
    ...component,
    styleOverrides: {
      ...component?.styleOverrides,
      [slot]: existing === undefined ? [overrides] : [overrides, existing],
    },
  };
}

type DefaultPropsOf<Name extends ThemeComponentName> =
  NonNullable<ThemeComponents[Name]> extends { defaultProps?: infer Props | undefined }
    ? NonNullable<Props>
    : never;

function addDefaultProps<Name extends ThemeComponentName>(
  components: ThemeComponents,
  name: Name,
  defaults: DefaultPropsOf<Name>,
): void {
  const component = components[name] as Record<string, any> | undefined;
  (components as Record<string, any>)[name] = {
    ...component,
    defaultProps: resolveProps(defaults as Record<string, any>, component?.defaultProps ?? {}),
  };
}

/**
 * Make every component density-aware on the one shipped scale (`scale`
 * overrides any step). Apply LAST, on the final composed theme — later
 * `createTheme()` wraps rebuild the vars machinery and drop the emitted scale.
 */
export default function enhanceDensity<T extends EnhanceableTheme>(
  theme: T,
  scale?: DensityScaleOverrides,
): DensityEnhancedTheme<T> {
  if (theme.unstable_densityScale) {
    if (process.env.NODE_ENV !== 'production') {
      console.error(
        'MUI: `enhanceDensity` was called on a theme that is already enhanced. ' +
          'Call it once, on the result of `createTheme()`. The theme is returned unchanged.',
      );
    }
    return theme as DensityEnhancedTheme<T>;
  }
  const enhanced = applyDensity(theme, scale);
  emitComponentDensity(enhanced);
  return enhanced;
}

function emitComponentDensity<T extends EnhanceableTheme>(enhanced: DensityEnhancedTheme<T>): void {
  const touchTarget = enhanced.vars?.touchTarget ?? enhanced.touchTarget;
  const iconSize = enhanced.vars?.iconSize ?? enhanced.iconSize;
  const { components, spacing } = enhanced;
  const xxSmallSpacing = spacing('xxSmall');
  const xSmallSpacing = spacing('xSmall');
  const smallSpacing = spacing('small');
  const mediumSpacing = spacing('medium');
  const tableRowHeight = `calc(${touchTarget} + 2*${xxSmallSpacing})`;
  const tableRowHeightDense = `calc(${touchTarget} + ${xxSmallSpacing})`;
  const tinyBox = `calc(${touchTarget} - ${smallSpacing})`;
  const miniBox = `calc(${touchTarget} - ${xSmallSpacing})`;
  const smallBox = `calc(${touchTarget} - ${xxSmallSpacing})`;
  const largeBox = `calc(${touchTarget} + ${smallSpacing})`;
  const hugeBox = `calc(${touchTarget} + ${mediumSpacing})`;
  const iconSmall = `calc(${iconSize} - ${xxSmallSpacing})`;
  const iconLarge = `calc(${iconSize} + 8px)`;
  const inputMediumPadBlock = `calc((${touchTarget} - 1lh) / 2)`;
  const wcagTargetSize = '24px';
  const smallTargetBox = `max(${wcagTargetSize}, ${smallBox})`;
  const buttonSpinnerSize = 16;
  const tooltipArrowSize = 10;
  const borderWidth = '1px';
  const shrinkLabelOverhang = '0.28lh';
  const shrinkLabelY = (contentTop: string) =>
    `clamp(-0.475lh, (${contentTop} - ${shrinkLabelOverhang}) * 999, -0.375lh)`;
  const collapsedBreadcrumbButton = `& li:not(.${breadcrumbsClasses.li})>.${buttonBaseClasses.root}`;
  const inputSmallPadBlock = `calc((${touchTarget} - ${xxSmallSpacing} - 1lh) / 2)`;
  const filledInputMediumPadTop = `calc(${mediumSpacing} + (${touchTarget} - 1lh) / 2)`;
  const filledInputSmallPadTop = `calc(${mediumSpacing} + (${touchTarget} - 1lh) / 4)`;
  // With modularCssLayers, the theme layer beats Select's own resets in the
  // components layer whatever their specificity, so these rules skip Select.
  // :where() keeps the specificity unchanged when layers are off.
  const notSelectInput = `&:where(:not(.${selectClasses.select}, .${nativeSelectClasses.select}))`;
  const notAutoHeightInput = `&:where(:not(.${selectClasses.select}, .${nativeSelectClasses.multiple}))`;
  const notSelectRoot = `&:where(:not(.${selectClasses.root}))`;
  // The rtl stylis plugin only mirrors numeric translate() literals, so the
  // var-based inline offsets carry their own sign.
  const dirSign = enhanced.direction === 'rtl' ? -1 : 1;
  const { pxToRem, body2 } = enhanced.typography;
  const sharedCheckboxRadio = {
    padding: 0,
    width: touchTarget,
    height: touchTarget,
    [`.${formControlLabelClasses.labelPlacementEnd}:has(&)`]: {
      '--_labelMarginLeft': `calc((${touchTarget} - ${iconSize}) / -2)`,
    },
    [`.${formControlLabelClasses.labelPlacementStart}:has(&)`]: {
      '--_labelMarginRight': `calc((${touchTarget} - ${iconSize}) / -2)`,
    },
    variants: [
      {
        props: { size: 'small' },
        style: {
          width: smallTargetBox,
          height: smallTargetBox,
          [`.${formControlLabelClasses.labelPlacementEnd}:has(&)`]: {
            '--_labelMarginLeft': `calc((${smallTargetBox} - ${iconSmall}) / -2)`,
          },
          [`.${formControlLabelClasses.labelPlacementStart}:has(&)`]: {
            '--_labelMarginRight': `calc((${smallTargetBox} - ${iconSmall}) / -2)`,
          },
        },
      },
      {
        props: { edge: 'start' },
        style: { marginLeft: `calc((${iconSize} - ${touchTarget}) / 2)` },
      },
      {
        props: { edge: 'start', size: 'small' },
        style: { marginLeft: `calc((${iconSmall} - ${smallTargetBox}) / 2)` },
      },
      {
        props: { edge: 'end' },
        style: { marginRight: `calc((${iconSize} - ${touchTarget}) / 2)` },
      },
      {
        props: { edge: 'end', size: 'small' },
        style: { marginRight: `calc((${iconSmall} - ${smallTargetBox}) / 2)` },
      },
    ],
  };
  addStyleOverride(components, 'MuiChip', 'deleteIcon', {
    position: 'relative',
    margin: 0,
    width: 'var(--_childSize)',
    height: 'var(--_childSize)',
    marginRight: 'var(--_offset)',
    fontSize: 22,
    variants: [{ props: { size: 'small' }, style: { fontSize: 16 } }],
  });
  addStyleOverride(components, 'MuiAccordionSummary', 'root', {
    minHeight: touchTarget,
    padding: `0 ${xSmallSpacing}`,
    variants: [
      {
        props: ({ ownerState }) => !ownerState.disableGutters,
        style: {
          [`&.${accordionSummaryClasses.expanded}`]: { minHeight: touchTarget },
        },
      },
    ],
  });
  addStyleOverride(components, 'MuiAccordionSummary', 'content', {
    marginBlock: xxSmallSpacing,
    alignItems: 'center',
    gap: xSmallSpacing,
    variants: [
      {
        props: { disableGutters: false },
        style: { [`&.${accordionSummaryClasses.expanded}`]: { marginBlock: xxSmallSpacing } },
      },
    ],
  });
  addStyleOverride(components, 'MuiAccordionDetails', 'root', {
    padding: `${xxSmallSpacing} ${smallSpacing} ${smallSpacing}`,
  });
  addStyleOverride(components, 'MuiButton', 'root', {
    ...enhanced.typography?.button,
    paddingBlock: 0,
    gap: xSmallSpacing,
    paddingInline: 'var(--_padInline)',
    '--_padInline': mediumSpacing,
    variants: [
      {
        props: { size: 'small' },
        style: {
          minHeight: smallBox,
          '--_padInline': smallSpacing,
          '--_touchMargin': `max(0px, (${wcagTargetSize} - ${smallBox}) / 2)`,
          marginBlock: 'var(--_touchMargin)',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '50%',
            insetInline: 0,
            height: `max(100%, ${wcagTargetSize})`,
            transform: 'translateY(-50%)',
          },
        },
      },
      {
        props: { size: 'medium' },
        style: { minHeight: touchTarget },
      },
      {
        props: { size: 'large' },
        style: { minHeight: largeBox, '--_padInline': spacing('large') },
      },
    ],
  });
  addStyleOverride(components, 'MuiButton', 'startIcon', {
    margin: 0,
    '& > *:nth-of-type(1)': { fontSize: '0.8lh' },
    variants: [
      {
        props: { loading: true, loadingPosition: 'start', fullWidth: true },
        style: { marginRight: `calc(-${buttonSpinnerSize}px - ${xSmallSpacing})` },
      },
    ],
  });
  addStyleOverride(components, 'MuiButton', 'endIcon', {
    margin: 0,
    '& > *:nth-of-type(1)': { fontSize: '0.8lh' },
    variants: [
      {
        props: { loading: true, loadingPosition: 'end', fullWidth: true },
        style: { marginLeft: `calc(-${buttonSpinnerSize}px - ${xSmallSpacing})` },
      },
    ],
  });
  addStyleOverride(components, 'MuiButton', 'loadingIndicator', {
    variants: [
      {
        props: { loadingPosition: 'start' },
        style: { left: `calc(var(--_padInline) + 0.4lh - ${buttonSpinnerSize / 2}px)` },
      },
      {
        props: { loadingPosition: 'end' },
        style: { right: `calc(var(--_padInline) + 0.4lh - ${buttonSpinnerSize / 2}px)` },
      },
      {
        props: { loadingPosition: 'start', fullWidth: true },
        style: { left: `calc(${buttonSpinnerSize / 2}px - 0.4lh)` },
      },
      {
        props: { loadingPosition: 'end', fullWidth: true },
        style: { right: `calc(${buttonSpinnerSize / 2}px - 0.4lh)` },
      },
    ],
  });
  addStyleOverride(components, 'MuiIconButton', 'root', {
    padding: 0,
    fontSize: iconSize,
    variants: [
      {
        props: { size: 'small' },
        style: {
          fontSize: iconSmall,
          minWidth: smallBox,
          minHeight: smallBox,
          margin: `max(0px, (${wcagTargetSize} - ${smallBox}) / 2)`,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: `max(100%, ${wcagTargetSize})`,
            height: `max(100%, ${wcagTargetSize})`,
            transform: 'translate(-50%, -50%)',
          },
        },
      },
      {
        props: { size: 'medium' },
        style: { minWidth: touchTarget, minHeight: touchTarget },
      },
      {
        props: { size: 'large' },
        style: { fontSize: iconLarge, minWidth: largeBox, minHeight: largeBox },
      },
      {
        props: { edge: 'start' },
        style: { marginLeft: `calc((${iconSize} - ${touchTarget}) / 2)` },
      },
      {
        props: { edge: 'end' },
        style: { marginRight: `calc((${iconSize} - ${touchTarget}) / 2)` },
      },
      {
        props: { edge: 'start', size: 'small' },
        style: { marginLeft: `calc((${iconSize} - ${smallBox}) / 2)` },
      },
      {
        props: { edge: 'end', size: 'small' },
        style: { marginRight: `calc((${iconSize} - ${smallBox}) / 2)` },
      },
      {
        props: { edge: 'start', size: 'large' },
        style: { marginLeft: `calc((${iconSize} - ${largeBox}) / 2)` },
      },
      {
        props: { edge: 'end', size: 'large' },
        style: { marginRight: `calc((${iconSize} - ${largeBox}) / 2)` },
      },
    ],
  });
  addStyleOverride(components, 'MuiButtonGroup', 'root', {
    variants: [
      {
        props: { size: 'small', orientation: 'horizontal' },
        style: { marginBlock: `max(0px, (${wcagTargetSize} - ${smallBox}) / 2)` },
      },
    ],
  });
  addStyleOverride(components, 'MuiButtonGroup', 'grouped', {
    minWidth: touchTarget,
    '--_touchMargin': '0px',
    variants: [
      {
        props: { size: 'small', orientation: 'vertical' },
        style: {
          minHeight: smallTargetBox,
          '&::before': { content: 'none' },
        },
      },
    ],
  });

  addStyleOverride(components, 'MuiSvgIcon', 'root', {
    variants: [
      { props: { fontSize: 'small' }, style: { fontSize: iconSmall } },
      { props: { fontSize: 'medium' }, style: { fontSize: iconSize } },
      { props: { fontSize: 'large' }, style: { fontSize: iconLarge } },
    ],
  });
  const smUp = enhanced.breakpoints.up('sm' as Breakpoint);
  const menuItemHeight = `max(28px, ${touchTarget})`;
  addStyleOverride(components, 'MuiMenuItem', 'root', {
    paddingBlock: xxSmallSpacing,
    variants: [
      {
        props: { dense: false },
        style: {
          minHeight: menuItemHeight,
          gap: xSmallSpacing,
          [smUp]: { minHeight: menuItemHeight },
        },
      },
      { props: { disableGutters: false }, style: { paddingInline: xSmallSpacing } },
      {
        props: { dense: true },
        style: {
          gap: xSmallSpacing,
          minHeight: `max(24px, ${smallBox})`,
          [`& .${listItemIconClasses.root}`]: { minWidth: '0.8lh' },
          [`& .${listItemIconClasses.root} svg`]: { fontSize: '0.8lh' },
          [`& .${listItemTextClasses.inset}`]: {
            paddingLeft: `calc(0.8lh + ${xSmallSpacing})`,
          },
          [`& + .${dividerClasses.inset}`]: {
            fontFamily: body2?.fontFamily,
            fontSize: body2?.fontSize,
            lineHeight: body2?.lineHeight,
            marginLeft: `calc(0.8lh + 2*${xSmallSpacing})`,
          },
        },
      },
    ],
    [`& + .${dividerClasses.inset}`]: {
      marginLeft: `calc(${iconSize} + 2*${xSmallSpacing})`,
    },
    [`& .${listItemTextClasses.inset}`]: {
      paddingLeft: `calc(${iconSize} + ${xSmallSpacing})`,
    },
    [`& .${listItemIconClasses.root}`]: { minWidth: iconSize },
  });

  addStyleOverride(components, 'MuiTooltip', 'tooltip', {
    variants: [
      {
        props: ({ ownerState }) => !ownerState.touch,
        style: {
          ...enhanced.typography?.caption,
          lineHeight: 16 / 12,
          padding: `${xSmallSpacing} ${smallSpacing}`,
          '--_spacing': '4px',
        },
      },
      {
        props: ({ ownerState }) => !!ownerState.arrow && !ownerState.touch,
        style: { '--_spacing': `calc(4px + ${tooltipArrowSize}px / 2)` },
      },
    ],
  });
  addStyleOverride(components, 'MuiTooltip', 'arrow', {
    fontSize: `${tooltipArrowSize}px`,
  });
  addStyleOverride(components, 'MuiInputBase', 'root', {
    lineHeight: enhanced.typography?.body1?.lineHeight,
    gap: xSmallSpacing,
    variants: [
      { props: { size: 'small' }, style: { gap: xxSmallSpacing } },
      {
        props: { multiline: true },
        style: {
          paddingBlock: xxSmallSpacing,
          [`:has(.${inputAdornmentClasses.positionStart})`]: { alignItems: 'flex-start' },
        },
      },
    ],
  });
  addStyleOverride(components, 'MuiInputBase', 'input', {
    paddingBlock: inputMediumPadBlock,
    variants: [
      { props: { multiline: false }, style: { [notAutoHeightInput]: { height: '1lh' } } },
      { props: { size: 'small' }, style: { paddingBlock: inputSmallPadBlock } },
      {
        props: { multiline: true },
        style: { paddingBlock: 0 },
      },
    ],
  });
  addStyleOverride(components, 'MuiOutlinedInput', 'root', {
    '--_outlinedInputPadBlock': inputMediumPadBlock,
    [`.${inputLabelClasses.root}:has(~ &)`]: {
      '--_restY': inputMediumPadBlock,
      '--_inlinePad': dirSign === 1 ? smallSpacing : `calc(-1 * ${smallSpacing})`,
    },
    variants: [
      {
        props: { size: 'small' },
        style: {
          '--_outlinedInputPadBlock': inputSmallPadBlock,
          [`.${inputLabelClasses.root}:has(~ &)`]: { '--_restY': inputSmallPadBlock },
        },
      },
      {
        props: { multiline: true },
        style: {
          paddingBlock: 'var(--_outlinedInputPadBlock)',
          paddingInline: smallSpacing,
        },
      },
      {
        props: ({ ownerState }) => !!ownerState.startAdornment,
        style: { paddingLeft: smallSpacing },
      },
      {
        props: ({ ownerState }) => !!ownerState.endAdornment,
        style: { [notSelectRoot]: { '--_trailingPad': smallSpacing } },
      },
    ],
  });
  addStyleOverride(components, 'MuiOutlinedInput', 'input', {
    paddingBlock: 'var(--_outlinedInputPadBlock)',
    paddingLeft: smallSpacing,
    [notSelectInput]: { paddingRight: smallSpacing },
    variants: [
      {
        props: { multiline: true },
        style: { paddingBlock: 0, paddingLeft: 0, [notSelectInput]: { paddingRight: 0 } },
      },
      {
        props: ({ ownerState }) => !!ownerState.startAdornment,
        style: { paddingLeft: 0 },
      },
      {
        props: ({ ownerState }) => !!ownerState.endAdornment,
        style: { [notSelectInput]: { paddingRight: 0 } },
      },
    ],
  });
  addStyleOverride(components, 'MuiFilledInput', 'input', {
    paddingTop: 'var(--_filledInputPadTop)',
    paddingBottom: 'var(--_filledInputPadBottom)',
    paddingLeft: smallSpacing,
    [notSelectInput]: { paddingRight: smallSpacing },
    variants: [
      {
        props: { hiddenLabel: true },
        style: { paddingBlock: inputMediumPadBlock },
      },
      {
        props: { hiddenLabel: true, size: 'small' },
        style: { paddingBlock: inputSmallPadBlock },
      },
      {
        props: { multiline: true },
        style: { paddingBlock: 0, paddingLeft: 0, [notSelectInput]: { paddingRight: 0 } },
      },
      {
        props: ({ ownerState }) => !!ownerState.startAdornment,
        style: { paddingLeft: 0 },
      },
      {
        props: ({ ownerState }) => !!ownerState.endAdornment,
        style: { [notSelectInput]: { paddingRight: 0 } },
      },
    ],
  });
  addStyleOverride(components, 'MuiFilledInput', 'root', {
    '--_filledInputPadTop': filledInputMediumPadTop,
    '--_filledInputPadBottom': inputMediumPadBlock,
    [`.${inputLabelClasses.root}:has(~ &)`]: {
      '--_restY': `calc((${filledInputMediumPadTop} + ${inputMediumPadBlock}) / 2)`,
      '--_shrinkY': '6px',
      '--_inlinePad': dirSign === 1 ? smallSpacing : `calc(-1 * ${smallSpacing})`,
    },
    variants: [
      {
        props: { size: 'small' },
        style: {
          '--_filledInputPadTop': filledInputSmallPadTop,
          '--_filledInputPadBottom': inputSmallPadBlock,
          [`.${inputLabelClasses.root}:has(~ &)`]: {
            '--_restY': `calc((${filledInputSmallPadTop} + ${inputSmallPadBlock}) / 2)`,
            '--_shrinkY': '4px',
          },
        },
      },
      {
        props: { multiline: true },
        style: {
          paddingTop: 'var(--_filledInputPadTop)',
          paddingBottom: 'var(--_filledInputPadBottom)',
          paddingInline: smallSpacing,
        },
      },
      {
        props: { multiline: true, hiddenLabel: true },
        style: { paddingBlock: inputMediumPadBlock },
      },
      {
        props: { multiline: true, hiddenLabel: true, size: 'small' },
        style: { paddingBlock: inputSmallPadBlock },
      },
      {
        props: ({ ownerState }) => !!ownerState.startAdornment,
        style: { paddingLeft: smallSpacing },
      },
      {
        props: ({ ownerState }) => !!ownerState.endAdornment,
        style: { [notSelectRoot]: { '--_trailingPad': smallSpacing } },
      },
    ],
  });
  addStyleOverride(components, 'MuiInput', 'root', {
    '--_inputPadBlock': inputMediumPadBlock,
    [`.${inputLabelClasses.root}:has(~ &)`]: {
      '--_restY': `calc(${smallSpacing} + ${inputMediumPadBlock})`,
    },
    variants: [
      {
        props: ({ ownerState }) => !!ownerState.formControl,
        style: {
          [`label + &, .${inputLabelClasses.root} + &`]: { marginTop: smallSpacing },
        },
      },
      {
        props: { size: 'small' },
        style: {
          '--_inputPadBlock': inputSmallPadBlock,
          [`.${inputLabelClasses.root}:has(~ &)`]: {
            '--_restY': `calc(${smallSpacing} + ${inputSmallPadBlock})`,
          },
        },
      },
      {
        props: { multiline: true },
        style: { paddingBlock: 'var(--_inputPadBlock)' },
      },
    ],
  });
  addStyleOverride(components, 'MuiInput', 'input', {
    paddingBlock: 'var(--_inputPadBlock)',
    variants: [
      {
        props: { multiline: true },
        style: { paddingBlock: 0 },
      },
    ],
  });
  addStyleOverride(components, 'MuiInputLabel', 'root', {
    variants: [
      { props: { variant: 'standard' }, style: { '--_restY': '20px' } },
      { props: { variant: 'standard', size: 'small' }, style: { '--_restY': '17px' } },
      {
        props: ({ ownerState }) => !!ownerState.formControl,
        style: { transform: 'translate(0, var(--_restY)) scale(1)' },
      },
      {
        props: { shrink: true },
        style: { transform: 'translate(0, -1.5px) scale(0.75)' },
      },
      {
        props: { variant: 'filled' },
        style: {
          '--_inlinePad': `${dirSign * 12}px`,
          '--_restY': '16px',
          '--_shrinkY': '7px',
          transform: 'translate(var(--_inlinePad), var(--_restY)) scale(1)',
        },
      },
      {
        props: { variant: 'filled', size: 'small' },
        style: { '--_restY': '13px', '--_shrinkY': '4px' },
      },
      {
        props: { variant: 'filled', shrink: true },
        style: {
          transform: 'translate(var(--_inlinePad), var(--_shrinkY)) scale(0.75)',
        },
      },
      {
        props: { variant: 'outlined' },
        style: {
          '--_inlinePad': `${dirSign * 14}px`,
          '--_restY': '16px',
          transform: 'translate(var(--_inlinePad), var(--_restY)) scale(1)',
        },
      },
      { props: { variant: 'outlined', size: 'small' }, style: { '--_restY': '9px' } },
      {
        props: { variant: 'outlined', shrink: true },
        style: {
          // The x offset needs dirSign: the rtl stylis plugin (cssjanus) cannot
          // mirror a translate() that contains clamp(), so it leaves 14px as is.
          transform: `translate(${dirSign * 14}px, ${shrinkLabelY(`var(--_labelContentTop, ${inputMediumPadBlock})`)}) scale(0.75)`,
        },
      },
      {
        props: { variant: 'outlined', shrink: true, size: 'small' },
        style: {
          transform: `translate(${dirSign * 14}px, ${shrinkLabelY(`var(--_labelContentTop, ${inputSmallPadBlock})`)}) scale(0.75)`,
        },
      },
    ],
  });
  addStyleOverride(components, 'MuiFormGroup', 'root', {
    columnGap: mediumSpacing,
  });
  addStyleOverride(components, 'MuiFormLabel', 'root', {
    lineHeight: enhanced.typography?.body1?.lineHeight,
  });
  addStyleOverride(components, 'MuiFormHelperText', 'root', {
    marginTop: xSmallSpacing,
    variants: [
      {
        props: { contained: true },
        style: { marginInline: xSmallSpacing },
      },
      {
        props: { size: 'small' },
        style: { marginTop: xxSmallSpacing },
      },
    ],
  });
  addStyleOverride(components, 'MuiInputAdornment', 'root', {
    variants: [
      { props: { position: 'start' }, style: { margin: 0 } },
      { props: { position: 'end' }, style: { margin: 0 } },
      {
        props: { variant: 'filled' },
        style: {
          [`&.${inputAdornmentClasses.positionStart}&:not(.${inputAdornmentClasses.hiddenLabel})`]:
            {
              marginTop:
                'calc(var(--_filledInputPadTop, 18px) - var(--_filledInputPadBottom, 2px))',
            },
          [`.${inputBaseClasses.multiline} &.${inputAdornmentClasses.positionStart}&:not(.${inputAdornmentClasses.hiddenLabel})`]:
            {
              marginTop: 0,
            },
        },
      },
    ],
  });
  addStyleOverride(components, 'MuiFormControlLabel', 'root', {
    marginLeft: 'var(--_labelMarginLeft, 0px)',
    marginRight: 'var(--_labelMarginRight, 0px)',
  });
  addStyleOverride(components, 'MuiCheckbox', 'root', sharedCheckboxRadio);
  addStyleOverride(components, 'MuiRadio', 'root', sharedCheckboxRadio);
  addStyleOverride(components, 'MuiBreadcrumbs', 'ol', {
    gap: xSmallSpacing,
    '*:where(&) :where(a)': {
      display: 'inline-flex',
      paddingInline: xSmallSpacing,
    },
    [collapsedBreadcrumbButton]: {
      paddingInline: xSmallSpacing,
      height: touchTarget,
      margin: 0,
      '& svg': { width: '1em', height: '1em' },
    },
  });
  addStyleOverride(components, 'MuiBreadcrumbs', 'li', {
    [`&:has(a:not(.${buttonBaseClasses.root}))`]: { lineHeight: touchTarget },
    '&:not(:has(a))': {
      paddingInline: xSmallSpacing,
    },
  });
  addStyleOverride(components, 'MuiBreadcrumbs', 'separator', { marginInline: 0 });
  addStyleOverride(components, 'MuiToggleButton', 'root', {
    ...enhanced.typography?.button,
    '--_size': touchTarget,
    paddingBlock: 0,
    minHeight: 'var(--_size)',
    minWidth: 'var(--_size)',
    paddingInline: `calc((var(--_size) - ${iconSize} - 2 * ${borderWidth}) / 2)`,
    variants: [
      {
        props: { size: 'small' },
        style: {
          '--_size': smallBox,
          '--_touchMargin': `max(0px, (${wcagTargetSize} - ${smallBox}) / 2)`,
          margin: 'var(--_touchMargin)',
          [`&:not(.${toggleButtonGroupClasses.grouped})`]: {
            '&::before': {
              content: '""',
              position: 'absolute',
              top: '50%',
              left: '50%',
              width: `max(100%, ${wcagTargetSize})`,
              height: `max(100%, ${wcagTargetSize})`,
              transform: 'translate(-50%, -50%)',
            },
          },
          [`&.${toggleButtonGroupClasses.grouped}`]: {
            '--_size': smallTargetBox,
            '--_touchMargin': '0px',
          },
        },
      },
      {
        props: { size: 'large' },
        style: { '--_size': largeBox },
      },
    ],
  });
  const switchPullIn = `calc((${mediumSpacing} - ${touchTarget}) / 2)`;
  const switchSmallPullIn = `calc((${mediumSpacing} - 4px - ${smallTargetBox}) / 2)`;
  const switchThumbPadding = 'calc((var(--_touchSize) - var(--_thumbHeight)) / 2)';
  const switchCheckedTransform = `translateX(calc(${dirSign} * (var(--_trackWidth) - var(--_trackHeight) - (var(--_thumbWidth) - var(--_thumbHeight)))))`;
  addStyleOverride(components, 'MuiSwitch', 'root', {
    '--_touchSize': touchTarget,
    '--_thumbWidth': mediumSpacing,
    '--_thumbHeight': mediumSpacing,
    '--_trackWidth': 'calc(var(--_thumbHeight) * 1.7)',
    '--_trackHeight': 'calc(var(--_thumbHeight) * 0.7)',
    '--_edgePull': 'calc((max(var(--_thumbHeight), var(--_trackHeight)) - var(--_touchSize)) / 2)',
    '--_defaultPull': switchPullIn,
    width: 'calc(var(--_trackWidth) + var(--_touchSize) - var(--_trackHeight))',
    height: 'var(--_touchSize)',
    padding: 'calc((var(--_touchSize) - var(--_trackHeight)) / 2)',
    [`.${formControlLabelClasses.labelPlacementEnd}:has(&)`]: {
      '--_labelMarginLeft': switchPullIn,
    },
    [`.${formControlLabelClasses.labelPlacementStart}:has(&)`]: {
      '--_labelMarginRight': switchPullIn,
    },
    marginLeft: 'var(--_switchMarginLeft, 0px)',
    marginRight: 'var(--_switchMarginRight, 0px)',
    [`.${formControlLabelClasses.labelPlacementEnd} &`]: {
      '--_switchMarginLeft': 'calc(var(--_edgePull) - var(--_defaultPull))',
    },
    [`.${formControlLabelClasses.labelPlacementStart} &`]: {
      '--_switchMarginRight': 'calc(var(--_edgePull) - var(--_defaultPull))',
    },
    variants: [
      {
        props: { size: 'small' },
        style: {
          '--_touchSize': smallTargetBox,
          '--_thumbWidth': `calc(${mediumSpacing} - 4px)`,
          '--_thumbHeight': `calc(${mediumSpacing} - 4px)`,
          '--_defaultPull': switchSmallPullIn,
          [`.${formControlLabelClasses.labelPlacementEnd}:has(&)`]: {
            '--_labelMarginLeft': switchSmallPullIn,
          },
          [`.${formControlLabelClasses.labelPlacementStart}:has(&)`]: {
            '--_labelMarginRight': switchSmallPullIn,
          },
          [`& .${switchClasses.thumb}`]: {
            width: 'var(--_thumbWidth)',
            height: 'var(--_thumbHeight)',
          },
          [`& .${switchClasses.switchBase}`]: {
            padding: switchThumbPadding,
            [`&.${switchClasses.checked}`]: { transform: switchCheckedTransform },
          },
        },
      },
      { props: { edge: 'start' }, style: { marginLeft: 'var(--_edgePull)' } },
      { props: { edge: 'end' }, style: { marginRight: 'var(--_edgePull)' } },
    ],
  });
  addStyleOverride(components, 'MuiSwitch', 'switchBase', {
    padding: switchThumbPadding,
    borderRadius: 'var(--_touchSize)',
    [`&.${switchClasses.checked}`]: { transform: switchCheckedTransform },
  });
  addStyleOverride(components, 'MuiSwitch', 'thumb', {
    width: 'var(--_thumbWidth)',
    height: 'var(--_thumbHeight)',
    borderRadius: 'var(--_touchSize)',
  });
  addStyleOverride(components, 'MuiSwitch', 'track', {
    borderRadius: 'var(--_trackHeight)',
  });
  addStyleOverride(components, 'MuiAutocomplete', 'root', {
    [`& .${outlinedInputClasses.root} .${autocompleteClasses.input}, & .${outlinedInputClasses.root}.${inputBaseClasses.sizeSmall} .${autocompleteClasses.input}`]:
      { paddingLeft: '4px' },
    [`& .${autocompleteClasses.inputRoot} .${autocompleteClasses.input}.${inputBaseClasses.input}`]:
      { paddingBlock: 0 },
    [`& .${filledInputClasses.root}.${inputBaseClasses.hiddenLabel}.${inputBaseClasses.sizeSmall} .${autocompleteClasses.input}`]:
      { paddingBlock: 0 },
    [`&.${autocompleteClasses.hasPopupIcon} .${autocompleteClasses.inputRoot}, &.${autocompleteClasses.hasClearIcon} .${autocompleteClasses.inputRoot}`]:
      { paddingRight: `calc(${smallTargetBox} + 2px + var(--_endOffset, 0px))` },
    [`&.${autocompleteClasses.hasPopupIcon}.${autocompleteClasses.hasClearIcon} .${autocompleteClasses.inputRoot}`]:
      { paddingRight: `calc(2 * ${smallTargetBox} + var(--_endOffset, 0px))` },
    [`& .${outlinedInputClasses.root}, & .${filledInputClasses.root}`]: {
      '--_endOffset': `calc(${xSmallSpacing} / 2)`,
      [`& .${autocompleteClasses.endAdornment}`]: { right: 'var(--_endOffset)' },
    },
    [`&:has(.${autocompleteClasses.tag})`]: {
      '--_labelContentTop': `min(${inputMediumPadBlock}, ${xSmallSpacing} / 2)`,
    },
    variants: [
      {
        props: { size: 'small' },
        style: {
          [`&:has(.${autocompleteClasses.tag})`]: {
            '--_labelContentTop': `min(${inputSmallPadBlock}, (${smallSpacing} - ${xxSmallSpacing}) / 2)`,
          },
        },
      },
    ],
  });
  const rowPad = (pad: string) => `calc(${pad} + (1lh - var(--_tagHeight)) / 2)`;
  const filledLabelled = `:where(.${filledInputClasses.root}:not(.${inputBaseClasses.hiddenLabel}))`;
  addStyleOverride(components, 'MuiAutocomplete', 'inputRoot', {
    gap: '2px',
    '--_tagHeight': miniBox,
    paddingTop: rowPad('var(--_fieldPadTop)'),
    paddingBottom: rowPad('var(--_fieldPadBottom)'),
    paddingLeft: 'var(--_fieldPadLeft)',
    [`&:where(.${outlinedInputClasses.root})`]: {
      '--_fieldPadTop': 'var(--_outlinedInputPadBlock)',
      '--_fieldPadBottom': 'var(--_outlinedInputPadBlock)',
      '--_fieldPadLeft': `calc(${smallSpacing} - 4px)`,
    },
    [`&${filledLabelled}`]: {
      '--_fieldPadTop': 'var(--_filledInputPadTop)',
      '--_fieldPadBottom': 'var(--_filledInputPadBottom)',
    },
    [`&:where(.${filledInputClasses.root})`]: {
      '--_fieldPadLeft': `calc(${smallSpacing} - 4px)`,
    },
    [`&:where(.${filledInputClasses.root}.${inputBaseClasses.hiddenLabel})`]: {
      '--_fieldPadTop': inputMediumPadBlock,
      '--_fieldPadBottom': inputMediumPadBlock,
    },
    [`&:where(.${inputClasses.root})`]: {
      '--_fieldPadTop': 'var(--_inputPadBlock)',
      '--_fieldPadBottom': 'var(--_inputPadBlock)',
      '--_fieldPadLeft': '0px',
    },
    [`&.${inputBaseClasses.sizeSmall}`]: {
      '--_tagHeight': tinyBox,
      [`&:where(.${filledInputClasses.root}.${inputBaseClasses.hiddenLabel})`]: {
        '--_fieldPadTop': inputSmallPadBlock,
        '--_fieldPadBottom': inputSmallPadBlock,
      },
      ...(!enhanced.modularCssLayers && {
        [`&:where(.${outlinedInputClasses.root})`]: {
          paddingTop: rowPad('var(--_fieldPadTop)'),
          paddingBottom: rowPad('var(--_fieldPadBottom)'),
          paddingLeft: 'var(--_fieldPadLeft)',
        },
        [`&${filledLabelled}`]: { paddingBottom: rowPad('var(--_fieldPadBottom)') },
      }),
    },
    ...(!enhanced.modularCssLayers && {
      [`&.${inputBaseClasses.hiddenLabel}:where(.${filledInputClasses.root})`]: {
        paddingTop: rowPad('var(--_fieldPadTop)'),
        paddingBottom: rowPad('var(--_fieldPadBottom)'),
      },
    }),
  });
  addStyleOverride(components, 'MuiAutocomplete', 'input', {
    height: 'var(--_tagHeight)',
  });
  addStyleOverride(components, 'MuiAutocomplete', 'clearIndicator', {
    minWidth: smallTargetBox,
    minHeight: smallTargetBox,
  });
  addStyleOverride(components, 'MuiAutocomplete', 'popupIndicator', {
    minWidth: smallTargetBox,
    minHeight: smallTargetBox,
  });
  addStyleOverride(components, 'MuiAutocomplete', 'listbox', {
    '--_subheaderInline': xSmallSpacing,
    [`& .${autocompleteClasses.option}`]: {
      minHeight: touchTarget,
      paddingBlock: xxSmallSpacing,
      paddingInline: xSmallSpacing,
    },
  });
  addStyleOverride(components, 'MuiAutocomplete', 'groupUl', {
    [`& .${autocompleteClasses.option}`]: { paddingLeft: smallSpacing },
  });
  addStyleOverride(components, 'MuiAutocomplete', 'tag', {
    margin: 0,
    '--_height': miniBox,
    [`&.${autocompleteClasses.tagSizeSmall}`]: {
      '--_height': tinyBox,
    },
  });
  addStyleOverride(components, 'MuiStep', 'root', {
    variants: [
      {
        props: { orientation: 'horizontal', alternativeLabel: false, hasConnector: false },
        style: { paddingLeft: '0px' },
      },
      {
        props: { orientation: 'horizontal', alternativeLabel: false, last: true },
        style: { paddingRight: '0px' },
      },
    ],
  });
  addStyleOverride(components, 'MuiStepLabel', 'root', {
    variants: [{ props: { orientation: 'vertical' }, style: { paddingBlock: '0px' } }],
  });
  addStyleOverride(components, 'MuiStepLabel', 'label', {
    variants: [
      {
        props: { orientation: 'horizontal', alternativeLabel: true },
        style: { [`&.${stepLabelClasses.alternativeLabel}`]: { marginTop: '0px' } },
      },
    ],
  });
  addStyleOverride(components, 'MuiStepLabel', 'iconContainer', {
    padding: '0px',
    justifyContent: 'center',
    minWidth: touchTarget,
    minHeight: touchTarget,
    alignItems: 'center',
  });
  addStyleOverride(components, 'MuiStepIcon', 'root', {
    fontSize: `calc(${touchTarget} - ${smallSpacing} + 2px)`,
  });
  addStyleOverride(components, 'MuiStepIcon', 'text', { fontSize: 14 });
  addStyleOverride(components, 'MuiStepConnector', 'root', {
    variants: [
      {
        props: { orientation: 'horizontal', alternativeLabel: true },
        style: { top: `calc(${touchTarget} / 2)` },
      },
      {
        props: { orientation: 'vertical', alternativeLabel: false },
        style: { marginLeft: `calc(${touchTarget} / 2)` },
      },
      {
        props: { orientation: 'vertical', alternativeLabel: true },
        style: { marginRight: `calc(${touchTarget} / 2)` },
      },
    ],
  });
  addStyleOverride(components, 'MuiStepConnector', 'line', {
    variants: [{ props: { orientation: 'vertical' }, style: { minHeight: mediumSpacing } }],
  });
  addStyleOverride(components, 'MuiStepContent', 'root', {
    variants: [
      {
        props: { alternativeLabel: false },
        style: {
          marginLeft: `calc(${touchTarget} / 2)`,
          paddingLeft: `calc(${touchTarget} / 2 - ${borderWidth})`,
        },
      },
      {
        props: { alternativeLabel: true },
        style: {
          marginRight: `calc(${touchTarget} / 2)`,
          paddingRight: `calc(${touchTarget} / 2 - ${borderWidth})`,
        },
      },
    ],
  });
  addStyleOverride(components, 'MuiSnackbarContent', 'root', {
    padding: `8px ${mediumSpacing}`,
    gap: smallSpacing,
  });
  addStyleOverride(components, 'MuiSnackbarContent', 'message', {
    paddingBlock: xSmallSpacing,
  });
  addStyleOverride(components, 'MuiSnackbarContent', 'action', {
    paddingLeft: 0,
    marginRight: spacing('-xSmall'),
  });
  addStyleOverride(components, 'MuiDialogTitle', 'root', {
    // Logical properties instead of a 4-value `padding`: the rtl stylis plugin
    // (cssjanus) cannot swap 4-value shorthands that contain var(), which every
    // value does on a CSS variables theme.
    paddingBlock: smallSpacing,
    paddingInlineStart: mediumSpacing,
    paddingInlineEnd: smallSpacing,
  });
  addStyleOverride(components, 'MuiDialogContent', 'root', {
    variants: [
      {
        props: { dividers: false },
        style: {
          padding: mediumSpacing,
          [`.${dialogTitleClasses.root} + &`]: { paddingTop: 0 },
        },
      },
      { props: { dividers: true }, style: { padding: mediumSpacing } },
    ],
  });
  addStyleOverride(components, 'MuiDialogActions', 'root', {
    padding: mediumSpacing,
    variants: [
      {
        props: { disableSpacing: false },
        style: { gap: smallSpacing, '& > :not(style) ~ :not(style)': { marginLeft: 0 } },
      },
    ],
  });
  addStyleOverride(components, 'MuiDialog', 'paper', {
    '--_dialogMargin': spacing('large'),
  });
  addStyleOverride(components, 'MuiList', 'root', {
    '&:where([role="menu"], [role="listbox"])': { '--_subheaderInline': xSmallSpacing },
    variants: [
      {
        props: ({ ownerState }) => !ownerState.disablePadding && !ownerState.subheader,
        style: { paddingBlock: 8 },
      },
      {
        props: ({ ownerState }) => !ownerState.disablePadding && !!ownerState.subheader,
        style: { paddingBottom: 8 },
      },
    ],
  });
  addStyleOverride(components, 'MuiListSubheader', 'root', {
    fontSize: enhanced.typography?.body2?.fontSize,
    lineHeight: touchTarget,
  });
  addStyleOverride(components, 'MuiListSubheader', 'gutters', {
    paddingInline: `var(--_subheaderInline, ${smallSpacing})`,
  });
  addStyleOverride(components, 'MuiListSubheader', 'inset', {
    paddingLeft: `calc(${smallSpacing} + ${iconSize} + ${xSmallSpacing})`,
  });
  addStyleOverride(components, 'MuiListItemButton', 'root', {
    gap: xSmallSpacing,
    paddingBlock: xxSmallSpacing,
    variants: [
      {
        props: { dense: false },
        style: { minHeight: touchTarget },
      },
      { props: { dense: true }, style: { minHeight: smallTargetBox } },
      {
        props: { dense: false, disableGutters: false },
        style: { paddingInline: smallSpacing },
      },
      {
        props: { dense: true, disableGutters: false },
        style: { paddingInline: xSmallSpacing },
      },
    ],
  });
  addStyleOverride(components, 'MuiListItemIcon', 'root', { minWidth: iconSize });
  addStyleOverride(components, 'MuiListItemAvatar', 'root', {
    minWidth: 0,
    variants: [{ props: { alignItems: 'flex-start' }, style: { marginTop: xSmallSpacing } }],
  });
  addStyleOverride(components, 'MuiListItemText', 'root', {
    margin: 0,
    variants: [
      {
        props: { inset: true },
        style: { paddingLeft: `calc(${iconSize} + ${xSmallSpacing})` },
      },
    ],
  });
  addStyleOverride(components, 'MuiDivider', 'root', {
    variants: [
      {
        props: { variant: 'inset' },
        style: {
          marginLeft: `var(--_insetStart, calc(${smallSpacing} + ${touchTarget} + ${xSmallSpacing}))`,
          [`*:not(:has(.${listItemAvatarClasses.root})) + &`]: {
            '--_insetStart': `calc(${smallSpacing} + ${iconSize} + ${xSmallSpacing})`,
          },
        },
      },
    ],
  });
  addStyleOverride(components, 'MuiListItem', 'root', {
    gap: xSmallSpacing,
    variants: [
      {
        props: { dense: false, disablePadding: false },
        style: { paddingBlock: xSmallSpacing },
      },
      {
        props: { dense: true, disablePadding: false },
        style: { paddingBlock: xxSmallSpacing, minHeight: smallTargetBox },
      },
      {
        props: { dense: false, disableGutters: false, disablePadding: false },
        style: { paddingInline: smallSpacing },
      },
      {
        props: { dense: true, disableGutters: false, disablePadding: false },
        style: { paddingInline: xSmallSpacing },
      },
      {
        props: ({ ownerState }) => !ownerState.disablePadding && !!ownerState.secondaryAction,
        style: {
          paddingRight: `calc(${touchTarget} + ${xSmallSpacing})`,
        },
      },
      {
        props: ({ ownerState }) => !!ownerState.secondaryAction,
        style: {
          [`& > .${listItemButtonClasses.root}`]: {
            paddingRight: `calc(${touchTarget} + ${xSmallSpacing})`,
          },
        },
      },
    ],
  });
  addStyleOverride(components, 'MuiListItemSecondaryAction', 'root', {
    variants: [{ props: { disableGutters: false }, style: { right: smallSpacing } }],
  });
  addStyleOverride(components, 'MuiCardContent', 'root', {
    padding: mediumSpacing,
    '&:last-child': { paddingBottom: mediumSpacing },
  });
  addStyleOverride(components, 'MuiCardActions', 'root', {
    padding: mediumSpacing,
    paddingTop: `var(--_padTop, ${mediumSpacing})`,
    [`.${cardContentClasses.root} + &`]: { '--_padTop': 0 },
    variants: [
      {
        props: { disableSpacing: false },
        style: { gap: xSmallSpacing, '& > :not(style) ~ :not(style)': { marginLeft: 0 } },
      },
    ],
  });
  addStyleOverride(components, 'MuiCardHeader', 'root', {
    padding: mediumSpacing,
    gap: smallSpacing,
  });
  addStyleOverride(components, 'MuiCardHeader', 'avatar', { marginRight: 0 });
  addStyleOverride(components, 'MuiCardHeader', 'action', {
    marginBlock: spacing('-xxSmall'),
    marginRight: spacing('-xSmall'),
  });
  addStyleOverride(components, 'MuiSelect', 'select', {
    minHeight: 'auto',
    [`.${inputBaseClasses.root}:has(> &)`]: {
      '--_caret': `calc(${iconSize} + ${smallSpacing})`,
    },
    [`.${inputBaseClasses.root}:has(> & ~ .${inputAdornmentClasses.root})`]: {
      '--_endAdornment': iconSize,
    },
    '&&': { paddingRight: 'calc(var(--_caret) + var(--_endAdornment, 0px))' },
  });
  addStyleOverride(components, 'MuiSelect', 'icon', { right: xSmallSpacing });
  addStyleOverride(components, 'MuiAlert', 'root', {
    paddingBlock: xSmallSpacing,
    paddingInline: smallSpacing,
    gap: xSmallSpacing,
  });
  addStyleOverride(components, 'MuiAlert', 'icon', {
    marginRight: 0,
    paddingBlock: `max(0px, calc((${touchTarget} - 1em) / 2))`,
    fontSize: '1.1lh',
  });
  addStyleOverride(components, 'MuiAlert', 'action', {
    padding: 0,
    marginRight: 0,
  });
  addDefaultProps(components, 'MuiAlert', {
    slotProps: { closeButton: { size: 'medium' } },
  });
  addStyleOverride(components, 'MuiAlert', 'message', {
    paddingBlock: `max(0px, calc((${touchTarget} - 1lh) / 2))`,
  });
  addStyleOverride(components, 'MuiTab', 'root', {
    minHeight: touchTarget,
    lineHeight: enhanced.typography?.button?.lineHeight,
    paddingBlock: 0,
    paddingInline: smallSpacing,
    gap: xxSmallSpacing,
    [`& > .${tabClasses.icon}`]: { margin: 0 },
    variants: [
      {
        props: ({ ownerState }) =>
          !!ownerState.icon &&
          !!ownerState.label &&
          (ownerState.iconPosition === 'top' || ownerState.iconPosition === 'bottom'),
        style: {
          minHeight: hugeBox,
          paddingBlock: xxSmallSpacing,
        },
      },
    ],
  });
  addStyleOverride(components, 'MuiTabs', 'root', { minHeight: touchTarget });
  addStyleOverride(components, 'MuiTabScrollButton', 'root', {
    variants: [
      { props: { orientation: 'horizontal' }, style: { width: touchTarget } },
      { props: { orientation: 'vertical' }, style: { height: touchTarget } },
    ],
  });
  addStyleOverride(components, 'MuiAvatar', 'root', {
    '--_size': touchTarget,
    width: 'var(--_size)',
    height: 'var(--_size)',
    fontSize: 'calc(var(--_size) / 2)',
  });
  addStyleOverride(components, 'MuiLinearProgress', 'root', { height: 4 });
  addDefaultProps(components, 'MuiCircularProgress', { size: touchTarget });
  addStyleOverride(components, 'MuiSlider', 'root', {
    padding: 0,
    '@media (pointer: coarse)': { padding: 0 },
    '--_trackSize': `calc(${smallSpacing} / 4)`,
    variants: [
      { props: { orientation: 'horizontal' }, style: { height: touchTarget } },
      { props: { orientation: 'vertical' }, style: { width: touchTarget } },
      { props: { size: 'small' }, style: { '--_trackSize': `calc(${xSmallSpacing} / 4)` } },
    ],
  });
  addStyleOverride(components, 'MuiSlider', 'valueLabel', {
    padding: `${xxSmallSpacing} ${xSmallSpacing}`,
  });
  addStyleOverride(components, 'MuiSlider', 'markLabel', {
    variants: [
      {
        props: { orientation: 'horizontal' },
        style: { top: touchTarget, '@media (pointer: coarse)': { top: touchTarget } },
      },
      {
        props: { orientation: 'vertical' },
        style: { left: touchTarget, '@media (pointer: coarse)': { left: touchTarget } },
      },
    ],
  });
  for (const slot of ['rail', 'track'] as const) {
    addStyleOverride(components, 'MuiSlider', slot, {
      variants: [
        { props: { orientation: 'horizontal' }, style: { height: 'var(--_trackSize)' } },
        { props: { orientation: 'vertical' }, style: { width: 'var(--_trackSize)' } },
      ],
    });
  }
  addStyleOverride(components, 'MuiSlider', 'thumb', {
    width: mediumSpacing,
    height: mediumSpacing,
    variants: [{ props: { size: 'small' }, style: { width: smallSpacing, height: smallSpacing } }],
    '&::after': {
      width: touchTarget,
      height: touchTarget,
    },
  });

  addStyleOverride(components, 'MuiTableCell', 'root', {
    boxSizing: 'border-box',
    paddingBlock: xxSmallSpacing,
    variants: [
      {
        props: { size: 'medium' },
        style: {
          height: tableRowHeight,
          paddingInline: smallSpacing,
        },
      },
      {
        props: { size: 'small' },
        style: {
          height: tableRowHeightDense,
          paddingInline: xSmallSpacing,
          [`&.${tableCellClasses.paddingCheckbox}`]: {
            width: tableRowHeightDense,
            padding: '0 0 0 4px',
          },
        },
      },
      {
        props: {
          padding: 'checkbox',
        },
        style: {
          width: tableRowHeight,
          padding: '0 0 0 4px',
        },
      },
      { props: { variant: 'footer' }, style: { ...enhanced.typography?.subtitle2 } },
      { props: { padding: 'none' }, style: { padding: 0 } },
    ],
  });
  addStyleOverride(components, 'MuiTableSortLabel', 'icon', {
    fontSize: `calc(${iconSize} + 2px)`,
    marginInline: xxSmallSpacing,
  });
  addStyleOverride(components, 'MuiTablePagination', 'root', {
    '&:last-child': { padding: 0 },
    [`& .${tablePaginationClasses.select}`]: enhanced.typography?.body2 ?? {},
  });
  addStyleOverride(components, 'MuiTablePagination', 'toolbar', {
    minHeight: hugeBox,
    paddingRight: 2,
    [`${enhanced.breakpoints.up('xs' as Breakpoint)} and (orientation: landscape)`]: {
      minHeight: hugeBox,
    },
    [smUp]: { minHeight: hugeBox, paddingRight: 2 },
  });
  const toolbarHeight = `calc(${touchTarget} + 2*${xSmallSpacing})`;
  const toolbarDenseHeight = `calc(${touchTarget} + 2*${xxSmallSpacing})`;
  const toolbarRegular = {
    minHeight: toolbarHeight,
    [enhanced.breakpoints.up('xs' as Breakpoint)]: {
      '@media (orientation: landscape)': { minHeight: toolbarDenseHeight },
    },
    [smUp]: { minHeight: toolbarHeight },
  };
  enhanced.mixins = {
    ...enhanced.mixins,
    toolbar: { ...enhanced.mixins.toolbar, ...toolbarRegular },
  };
  addStyleOverride(components, 'MuiToolbar', 'root', {
    variants: [
      {
        props: { disableGutters: false },
        style: {
          paddingInline: mediumSpacing,
          [smUp]: { paddingInline: mediumSpacing },
        },
      },
      { props: { variant: 'dense' }, style: { minHeight: toolbarDenseHeight } },
      { props: { variant: 'regular' }, style: toolbarRegular },
    ],
  });
  addStyleOverride(components, 'MuiFab', 'root', {
    minHeight: 0,
    variants: [
      {
        props: { variant: 'circular', size: 'small' },
        style: {
          width: `calc(${touchTarget} + ${xxSmallSpacing})`,
          height: `calc(${touchTarget} + ${xxSmallSpacing})`,
        },
      },
      {
        props: { variant: 'circular', size: 'medium' },
        style: {
          width: `calc(${touchTarget} + ${xSmallSpacing})`,
          height: `calc(${touchTarget} + ${xSmallSpacing})`,
        },
      },
      {
        props: { variant: 'circular', size: 'large' },
        style: {
          width: `calc(${touchTarget} + ${mediumSpacing})`,
          height: `calc(${touchTarget} + ${mediumSpacing})`,
        },
      },
    ],
  });
  addStyleOverride(components, 'MuiPagination', 'ul', { gap: xSmallSpacing });
  addStyleOverride(components, 'MuiPaginationItem', 'icon', {
    fontSize: pxToRem(20),
    variants: [
      { props: { size: 'small' }, style: { fontSize: pxToRem(18) } },
      { props: { size: 'large' }, style: { fontSize: pxToRem(22) } },
    ],
  });
  addStyleOverride(components, 'MuiPaginationItem', 'root', {
    margin: 0,
    paddingBlock: 0,
    paddingInline: xxSmallSpacing,
    variants: [
      { props: { shape: 'circular' }, style: { borderRadius: touchTarget } },
      {
        props: { size: 'small' },
        style: {
          height: smallBox,
          minWidth: smallBox,
          margin: `max(0px, (${wcagTargetSize} - ${smallBox}) / 2)`,
          [`&:not(.${paginationItemClasses.ellipsis})::before`]: {
            content: '""',
            position: 'absolute',
            top: '50%',
            left: '50%',
            width: `max(100%, ${wcagTargetSize})`,
            height: `max(100%, ${wcagTargetSize})`,
            transform: 'translate(-50%, -50%)',
          },
        },
      },
      {
        props: { size: 'medium' },
        style: { height: touchTarget, minWidth: touchTarget },
      },
      {
        props: { size: 'large' },
        style: { height: largeBox, minWidth: largeBox },
      },
      {
        props: ({ ownerState }) =>
          ownerState.type === 'start-ellipsis' || ownerState.type === 'end-ellipsis',
        style: { height: 'auto' },
      },
    ],
  });
  addStyleOverride(components, 'MuiBottomNavigation', 'root', {
    height: spacing('xxLarge'),
  });
  addStyleOverride(components, 'MuiBottomNavigationAction', 'root', {
    gap: xxSmallSpacing,
    paddingInline: smallSpacing,
    variants: [
      {
        props: ({ ownerState }) =>
          !ownerState.showLabel && !ownerState.selected && Boolean(ownerState.label),
        style: { paddingTop: mediumSpacing },
      },
    ],
  });
  addStyleOverride(components, 'MuiBadge', 'badge', {
    borderRadius: 99,
    variants: [
      {
        props: { variant: 'standard' },
        style: {
          height: 'auto',
          lineHeight: 4 / 3,
          minWidth: `calc(1lh + 2*${xxSmallSpacing})`,
          paddingBlock: xxSmallSpacing,
          paddingInline: xSmallSpacing,
        },
      },
      {
        props: { variant: 'dot' },
        style: {
          height: smallSpacing,
          minWidth: smallSpacing,
        },
      },
    ],
  });
  addStyleOverride(components, 'MuiChip', 'root', {
    '--_childSize': `calc(var(--_height) - ${xSmallSpacing})`,
    '--_offset': `calc(var(--_height)/2 - var(--_childSize)/2 - var(--_paddingInline))`,
    height: 'var(--_height)',
    paddingInline: 'var(--_paddingInline)',
    borderRadius: 'var(--_height)',
    ...enhanced.typography?.body1,
    '--_height': touchTarget,
    '--_paddingInline': smallSpacing,
    gap: xSmallSpacing,
    variants: [
      {
        props: { size: 'small' },
        style: {
          '--_height': smallBox,
          '--_paddingInline': xSmallSpacing,
          gap: xxSmallSpacing,
          ...enhanced.typography?.body2,
        },
      },
      {
        props: { size: 'small', clickable: true },
        style: {
          marginBlock: `max(0px, (${wcagTargetSize} - var(--_height)) / 2)`,
          '&::before': {
            content: '""',
            position: 'absolute',
            top: '50%',
            insetInline: 0,
            height: `max(100%, ${wcagTargetSize})`,
            transform: 'translateY(-50%)',
          },
        },
      },
    ],
  });
  addStyleOverride(components, 'MuiChip', 'label', { paddingInline: 0 });
  addStyleOverride(components, 'MuiChip', 'avatar', {
    margin: 0,
    width: 'var(--_childSize)',
    height: 'var(--_childSize)',
    marginLeft: 'var(--_offset)',
    fontSize: pxToRem(12),
    variants: [{ props: { size: 'small' }, style: { fontSize: pxToRem(10) } }],
  });
  addStyleOverride(components, 'MuiChip', 'icon', {
    margin: 0,
    fontSize: iconSize,
    variants: [{ props: { size: 'small' }, style: { fontSize: iconSmall } }],
  });
}
