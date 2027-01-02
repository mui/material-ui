let warnedOnce = false;

// TODO [>=10]: remove (planned for v6)
export default function createStyles(styles) {
  if (process.env.NODE_ENV !== 'production') {
    if (!warnedOnce) {
      console.warn(
        [
          'MUI: createStyles from @mui/material/styles is deprecated.',
          'Please use @mui/styles/createStyles',
        ].join('\n'),
      );

      warnedOnce = true;
    }
  }
  return styles;
}
