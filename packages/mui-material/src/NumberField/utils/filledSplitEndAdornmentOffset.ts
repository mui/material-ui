import inputAdornmentClasses from '../../InputAdornment/inputAdornmentClasses';

// Match the top margin that InputAdornment applies on the start side of a filled input.
const filledSplitEndAdornmentOffset = {
  props: { controlsPosition: 'split', position: 'end' },
  style: {
    [`&:where(.${inputAdornmentClasses.filled}:not(.${inputAdornmentClasses.hiddenLabel}))`]: {
      // The variables are set by enhanceDensity. The fallbacks give the default 16px.
      marginTop: 'calc(var(--_filledInputPadTop, 18px) - var(--_filledInputPadBottom, 2px))',
    },
  },
} as const;

export default filledSplitEndAdornmentOffset;
