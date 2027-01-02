import clsx from 'clsx';
import composeClasses from '@mui/utils/composeClasses';

export function actionsOverridesResolver({ ownerState }, styles) {
  return [styles.root, !ownerState.disableSpacing && styles.spacing];
}

export function getActionsRootProps(props, ref, getUtilityClass) {
  const { className, disableSpacing = false, ...other } = props;
  const ownerState = { ...props, disableSpacing };
  const slots = { root: ['root', !disableSpacing && 'spacing'] };
  const classes = composeClasses(slots, getUtilityClass, ownerState.classes);

  return { className: clsx(classes.root, className), ref, ownerState, ...other };
}
