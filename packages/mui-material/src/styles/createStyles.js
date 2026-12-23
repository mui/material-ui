let warnedOnce = false;

// eslint-disable-next-line unicorn/expiring-todo-comments
// TODO [>=10]: remove (planned for v6)
export default function createStyles(styles) {
  if (!warnedOnce) {
    console.warn(
      [
        'MUI: createStyles from @mui/material/styles is deprecated.',
        'Please use @mui/styles/createStyles',
      ].join('\n'),
    );

    warnedOnce = true;
  }
  return styles;
}
