'use client';
import * as React from 'react';
import PropTypes from 'prop-types';
import clsx from 'clsx';
import type { Interpolation, MUIStyledComponent as StyledComponent } from '@mui/styled-engine';
import type { OverridableComponent } from '@mui/types';
import generateUtilityClass from '@mui/utils/generateUtilityClass';
import composeClasses from '@mui/utils/composeClasses';
import capitalize from '@mui/utils/capitalize';
import type { ContainerProps, ContainerTypeMap } from './ContainerProps';
import useThemePropsSystem from '../useThemeProps';
import systemStyled from '../styled';
import type { Theme as DefaultTheme, Breakpoint } from '../createTheme';
import createTheme from '../createTheme';

interface StyleFnProps<Theme> extends ContainerProps {
  theme: Theme;
  ownerState: ContainerProps;
}

const defaultTheme = createTheme();

const defaultCreateStyledComponent = systemStyled('div', {
  name: 'MuiContainer',
  slot: 'Root',
  overridesResolver: (props, styles) => {
    const { ownerState } = props;

    return [
      styles.root,
      styles[`maxWidth${capitalize(String(ownerState.maxWidth))}`],
      ownerState.fixed && styles.fixed,
      ownerState.disableGutters && styles.disableGutters,
    ];
  },
});

const useThemePropsDefault = (inProps: ContainerProps) =>
  useThemePropsSystem({ props: inProps, name: 'MuiContainer', defaultTheme });

const useUtilityClasses = (ownerState: ContainerProps, componentName: string) => {
  const { classes, fixed, disableGutters, maxWidth } = ownerState;

  const slots = {
    root: [
      'root',
      maxWidth && `maxWidth${capitalize(String(maxWidth))}`,
      fixed && 'fixed',
      disableGutters && 'disableGutters',
    ],
  };

  return composeClasses(slots, (slot) => generateUtilityClass(componentName, slot), classes);
};

type RequiredThemeStructure = Pick<DefaultTheme, 'breakpoints' | 'spacing'>;

export default function createContainer<Theme extends RequiredThemeStructure = DefaultTheme>(
  options: {
    createStyledComponent?:
      | ((...styles: Array<Interpolation<StyleFnProps<Theme>>>) => StyledComponent<ContainerProps>)
      | undefined;
    useThemeProps?:
      | ((
          inProps: ContainerProps,
        ) => ContainerProps & { component?: React.ElementType | undefined })
      | undefined;
    componentName?: string | undefined;
  } = {},
) {
  const {
    // This will allow adding custom styled fn (for example for custom sx style function)
    createStyledComponent = defaultCreateStyledComponent,
    useThemeProps = useThemePropsDefault,
    componentName = 'MuiContainer',
  } = options;

  const ContainerRoot = createStyledComponent(({ theme, ownerState }: StyleFnProps<Theme>) => {
    const { breakpoints, spacing } = theme;
    const { disableGutters, fixed, maxWidth } = ownerState;
    const styles: Record<string, any> = {
      width: '100%',
      marginLeft: 'auto',
      boxSizing: 'border-box',
      marginRight: 'auto',
    };

    if (!disableGutters) {
      styles.paddingLeft = spacing(2);
      styles.paddingRight = spacing(2);
      styles[breakpoints.up('sm')] = {
        paddingLeft: spacing(3),
        paddingRight: spacing(3),
      };
    }

    if (fixed) {
      Object.keys(breakpoints.values).forEach((breakpoint) => {
        const value = breakpoints.values[breakpoint as Breakpoint];

        if (value !== 0) {
          const query = breakpoints.up(breakpoint as Breakpoint);
          styles[query] = { ...styles[query], maxWidth: `${value}${breakpoints.unit}` };
        }
      });
    }

    if (maxWidth) {
      const query = breakpoints.up(maxWidth);
      styles[query] = {
        ...styles[query],
        maxWidth:
          maxWidth === 'xs'
            ? Math.max(breakpoints.values.xs, 444)
            : `${breakpoints.values[maxWidth]}${breakpoints.unit}`,
      };
    }

    return styles as Interpolation<StyleFnProps<Theme>>;
  });

  const Container = React.forwardRef(function Container(inProps, ref) {
    const props: ContainerProps & { component?: React.ElementType | undefined } =
      useThemeProps(inProps);
    const {
      className,
      component = 'div',
      disableGutters = false,
      fixed = false,
      maxWidth = 'lg',
      classes: classesProp,
      ...other
    } = props;

    const ownerState = {
      ...props,
      component,
      disableGutters,
      fixed,
      maxWidth,
    };

    const classes = useUtilityClasses(ownerState, componentName);

    return (
      <ContainerRoot
        as={component}
        // @ts-expect-error: The styled root does not declare its internal ownerState prop.
        ownerState={ownerState}
        className={clsx(classes.root, className)}
        ref={ref}
        {...other}
      />
    );
  }) as OverridableComponent<ContainerTypeMap>;

  Container.propTypes /* remove-proptypes */ = {
    children: PropTypes.node,
    classes: PropTypes.object,
    className: PropTypes.string,
    component: PropTypes.elementType,
    disableGutters: PropTypes.bool,
    fixed: PropTypes.bool,
    maxWidth: PropTypes /* @typescript-to-proptypes-ignore */
      .oneOfType([PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl', false]), PropTypes.string]),
    sx: PropTypes.oneOfType([
      PropTypes.arrayOf(PropTypes.oneOfType([PropTypes.func, PropTypes.object, PropTypes.bool])),
      PropTypes.func,
      PropTypes.object,
    ]),
  };

  return Container;
}
