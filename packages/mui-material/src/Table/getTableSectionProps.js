import clsx from 'clsx';

export default function getTableSectionProps(props, ref, defaultComponent, getUtilityClass) {
  const { className, component = defaultComponent, ...other } = props;

  return {
    as: component,
    className: clsx(getUtilityClass('root'), props.classes?.root, className),
    ref,
    role: component === defaultComponent ? null : 'rowgroup',
    ownerState: { ...props, component },
    ...other,
  };
}
