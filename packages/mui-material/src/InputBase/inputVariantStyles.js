import selectClasses from '../Select/selectClasses';
import { getTransitionStyles } from '../transitions/utils';
import inputBaseClasses from './inputBaseClasses';
import { rootOverridesResolver as inputBaseRootOverridesResolver } from './InputBase';

export const underlineRootOverridesResolver = (props, styles) => [
  ...inputBaseRootOverridesResolver(props, styles),
  !props.ownerState.disableUnderline && styles.underline,
];

export function getUnderlineVariant(theme, hoverBorderWidth) {
  let bottomLineColor =
    theme.palette.mode === 'light' ? 'rgba(0, 0, 0, 0.42)' : 'rgba(255, 255, 255, 0.7)';
  if (theme.vars) {
    bottomLineColor = theme.alpha(
      theme.vars.palette.common.onBackground,
      theme.vars.opacity.inputUnderline,
    );
  }

  return {
    props: ({ ownerState }) => !ownerState.disableUnderline,
    style: {
      '&::before, &::after': {
        left: 0,
        bottom: 0,
        content: '""',
        position: 'absolute',
        right: 0,
        pointerEvents: 'none', // Transparent to the hover style.
      },
      '&::after': {
        transform: 'scaleX(0)',
        ...getTransitionStyles(theme, 'transform', {
          duration: theme.transitions.duration.shorter,
          easing: theme.transitions.easing.easeOut,
        }),
      },
      [`&.${inputBaseClasses.focused}:after`]: {
        // translateX(0) is a workaround for Safari transform scale bug
        // See https://github.com/mui/material-ui/issues/31766
        transform: 'scaleX(1) translateX(0)',
      },
      [`&.${inputBaseClasses.error}`]: {
        '&::before, &::after': {
          borderBottomColor: (theme.vars || theme).palette.error.main,
        },
      },
      '&::before': {
        borderBottom: `1px solid ${bottomLineColor}`,
        ...getTransitionStyles(theme, 'border-bottom-color', {
          duration: theme.transitions.duration.shorter,
        }),
      },
      [`&:hover:not(.${inputBaseClasses.disabled}, .${inputBaseClasses.error}):before`]: {
        borderBottom: `${hoverBorderWidth}px solid ${(theme.vars || theme).palette.text.primary}`,
        ...(hoverBorderWidth > 1 && {
          // Reset on touch devices, it doesn't add specificity
          '@media (hover: none)': {
            borderBottom: `1px solid ${bottomLineColor}`,
          },
        }),
      },
      [`&.${inputBaseClasses.disabled}:before`]: {
        borderBottomStyle: 'dotted',
      },
    },
  };
}

export function getAutofillStyles(theme) {
  if (theme.vars) {
    return {
      WebkitBoxShadow: theme.vars.palette.Input.autofillWebkitBoxShadow,
      ...theme.applyStyles('dark', {
        WebkitTextFillColor: '#fff',
        caretColor: '#fff',
      }),
    };
  }
  if (theme.palette.mode !== 'light') {
    return {
      WebkitBoxShadow: '0 0 0 100px #266798 inset',
      WebkitTextFillColor: '#fff',
      caretColor: '#fff',
    };
  }
  return undefined;
}

export function getAdornedRootVariants(padding) {
  return [
    {
      props: ({ ownerState }) => ownerState.startAdornment,
      style: {
        paddingLeft: padding,
      },
    },
    {
      props: ({ ownerState }) => ownerState.endAdornment,
      style: {
        // use CSS variable to keep specificity
        '--_trailingPad': `${padding}px`,
        paddingRight: 'var(--_trailingPad)',
        [`&.${selectClasses.root}`]: {
          '--_trailingPad': '0px',
        },
      },
    },
  ];
}
