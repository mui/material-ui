'use client';

import * as React from 'react';
import { DirectionProvider, useDirection } from '@base-ui/react/direction-provider';
import { mergeProps } from '@base-ui/react/merge-props';
import type { OTPField as BaseOTPField } from '@base-ui/react/otp-field';
import resolveComponentProps from '@mui/utils/resolveComponentProps';
import { useRtl } from '@mui/system/RtlProvider';
import FormControl from '../FormControl';
import FormControlContext from '../FormControl/FormControlContext';
import FormHelperText from '../FormHelperText';
import FormLabel from '../FormLabel';
import { getRenderElementProps } from '../internal/RenderElement';
import unwrapRenderElement from '../internal/unwrapRenderElement';
import { getTransitionStyles } from '../transitions/utils';
import memoTheme from '../utils/memoTheme';
import useSlot from '../utils/useSlot';
import { styled } from '../zero-styled';
import { OTPFieldContextProvider } from './OTPFieldContext';
import type { OTPFieldOwnerState, OTPFieldProps } from './OTPField.types';
import type { OTPFieldClasses } from './otpFieldClasses';

function hasContent(node: React.ReactNode) {
  return node != null && typeof node !== 'boolean' && node !== '';
}

const OTPFieldGroup = styled('div', { name: 'MuiOTPField', slot: 'group' })<{
  ownerState: OTPFieldOwnerState;
}>(
  memoTheme(({ theme }) => ({
    display: 'flex',
    gap: theme.spacing(1),
    variants: [
      {
        props: ({ ownerState }: { ownerState: OTPFieldOwnerState }) => hasContent(ownerState.label),
        style: { marginTop: theme.spacing(0.5) },
      },
    ],
  })),
);

interface OTPFieldLayoutProps {
  children: React.ReactNode;
  rootRef: React.ForwardedRef<HTMLDivElement>;
  groupProps: React.ComponentPropsWithRef<'div'>;
  baseState: BaseOTPField.Root.State;
  ownerState: OTPFieldOwnerState;
  classes: OTPFieldClasses;
  externalForwardedProps: Pick<OTPFieldProps, 'slotProps' | 'slots'> &
    React.HTMLAttributes<HTMLDivElement>;
}

const OTPFieldRoot = styled(FormControl, { name: 'MuiOTPField', slot: 'root' })({
  maxWidth: '100%',
});
const OTPFieldLabel = styled(FormLabel, { name: 'MuiOTPField', slot: 'label' })(
  memoTheme(({ theme }) => ({
    ...getTransitionStyles(theme, 'color', {
      duration: theme.transitions.duration.shorter,
      easing: theme.transitions.easing.easeOut,
    }),
  })),
);
const OTPFieldFormHelperText = styled(FormHelperText, {
  name: 'MuiOTPField',
  slot: 'formHelperText',
})({ marginLeft: 0, marginRight: 0 });

// useRender gives a JSX element's own attributes precedence. Read those when linking the slots.
function getRenderElement(render: unknown, slot: React.ElementType | undefined) {
  return slot ? undefined : unwrapRenderElement<React.HTMLAttributes<HTMLElement>>(render);
}

// Each character has its own InputBase. The outer FormControl represents the whole code.
function OTPFieldFormControlState({
  filled,
  children,
}: {
  filled: boolean;
  children: React.ReactNode;
}) {
  const formControl = React.useContext(FormControlContext);
  const value = React.useMemo(
    () => formControl && { ...formControl, filled },
    [formControl, filled],
  );
  return <FormControlContext.Provider value={value}>{children}</FormControlContext.Provider>;
}

/** @ignore - internal component. */
function OTPFieldLayout({
  groupProps,
  baseState,
  ownerState,
  classes,
  externalForwardedProps,
  rootRef,
  children,
}: OTPFieldLayoutProps) {
  const { slots, slotProps } = externalForwardedProps;
  const { helperText, id, label, render } = ownerState;
  const formControlState = typeof slots?.root === 'string' ? undefined : ownerState;

  const [RootSlot, rootProps] = useSlot('root', {
    elementType: OTPFieldRoot,
    externalForwardedProps,
    ownerState,
    className: classes.root,
    ref: rootRef,
    additionalProps: formControlState && {
      color: formControlState.color,
      focused: formControlState.focused ?? baseState.focused,
    },
    // FormControl, FormLabel, and FormHelperText use `component` to render `render`
    // while keeping Material styles and context. An explicit slot supplies its own element.
    internalForwardedProps: getRenderElementProps('component', render, baseState, slots?.root),
  });
  const [LabelSlot, { render: labelRender, ...labelProps }] = useSlot('label', {
    elementType: OTPFieldLabel,
    externalForwardedProps,
    ownerState,
    className: classes.label,
    additionalProps: { htmlFor: id },
  });
  const [HelperTextSlot, { render: helperRender, ...helperProps }] = useSlot('formHelperText', {
    elementType: OTPFieldFormHelperText,
    externalForwardedProps,
    ownerState,
    className: classes.formHelperText,
  });
  const hasLabel = hasContent(label);
  const hasHelperText = hasContent(helperText);
  const labelId = hasLabel
    ? (getRenderElement(labelRender, slots?.label)?.props.id ??
      labelProps.id ??
      (id && `${id}-label`))
    : undefined;
  const helperId = hasHelperText
    ? (getRenderElement(helperRender, slots?.formHelperText)?.props.id ??
      helperProps.id ??
      (id && `${id}-helper-text`))
    : undefined;

  const { render: groupRender, ...otherGroupProps } =
    resolveComponentProps(slotProps?.group, ownerState) ?? {};
  const [GroupSlot, groupSlotProps] = useSlot('group', {
    elementType: OTPFieldGroup,
    externalForwardedProps: { slots, slotProps: { group: otherGroupProps } },
    ownerState,
    className: classes.group,
    // Base UI runs the consumer's handlers first for cancellation. useSlot combines the refs.
    getSlotProps: (externalHandlers) => mergeProps(groupProps, externalHandlers),
    internalForwardedProps: getRenderElementProps('as', groupRender, baseState, slots?.group),
  });
  const groupRenderElement = getRenderElement(groupRender, slots?.group);
  const groupRenderProps = groupRenderElement?.props;
  const ariaLabel = groupRenderProps?.['aria-label'] ?? groupSlotProps['aria-label'];
  // An explicit aria-labelledby wins over aria-label. Use Base UI's inferred label ID
  // only when the consumer hasn't supplied either name.
  const labelledBy =
    groupRenderProps?.['aria-labelledby'] ??
    otherGroupProps['aria-labelledby'] ??
    ownerState['aria-labelledby'] ??
    (ariaLabel?.trim() ? undefined : (groupSlotProps['aria-labelledby'] ?? labelId));
  // Match NumberField: the helper text first, then the prop and slot IDs, then Base UI's, which
  // repeat the prop before any Field.Description IDs. Join them so a slot cannot drop the others.
  const describedByIds = [
    helperId,
    ownerState['aria-describedby'],
    otherGroupProps['aria-describedby'],
    groupRenderProps?.['aria-describedby'],
    groupProps['aria-describedby'],
  ]
    .join(' ')
    .match(/\S+/g);
  const describedBy = describedByIds ? Array.from(new Set(describedByIds)).join(' ') : undefined;

  const isRtl = useRtl();
  const inheritedDirection = useDirection();
  // Base UI reads direction from its provider when moving focus with the arrow keys.
  const dir =
    groupRenderProps?.dir ??
    groupSlotProps.dir ??
    getRenderElement(render, slots?.root)?.props.dir ??
    rootProps.dir;
  const themeDirection = isRtl ? 'rtl' : inheritedDirection;
  const direction = dir === 'ltr' || dir === 'rtl' ? dir : themeDirection;
  // InputBase reports the focused character even when the browser focused it before hydration.
  // While idle, highlight the first empty character, or the final one for a complete code.
  const [focusedIndex, setFocusedIndex] = React.useState(0);
  const activeIndex = baseState.focused
    ? focusedIndex
    : Math.min(baseState.value.length, baseState.length - 1);
  const contextValue = {
    ownerState,
    ariaLabel,
    labelledBy,
    describedBy,
    activeIndex,
    setFocusedIndex,
  };

  return (
    <RootSlot
      {...rootProps}
      // The character inputs read these from the field, so root slot props cannot override them.
      {...(formControlState && {
        disabled: formControlState.disabled,
        error: formControlState.error,
        fullWidth: formControlState.fullWidth,
        required: formControlState.required,
        size: formControlState.size,
        variant: formControlState.variant,
      })}
    >
      <OTPFieldFormControlState filled={baseState.filled}>
        {hasLabel && (
          <LabelSlot
            {...labelProps}
            {...getRenderElementProps('component', labelRender, baseState, slots?.label)}
            id={labelId}
          >
            {label}
          </LabelSlot>
        )}
        <DirectionProvider direction={direction}>
          <OTPFieldContextProvider value={contextValue}>
            <GroupSlot
              {...groupSlotProps}
              {...(groupRenderElement &&
                describedBy && {
                  // useRender applies the element's own props last. Keep its description in sync with the inputs.
                  internalRender: React.cloneElement(groupRenderElement, {
                    'aria-describedby': describedBy,
                  }),
                })}
              role="group"
              aria-labelledby={labelledBy}
              aria-describedby={describedBy}
            >
              {children}
            </GroupSlot>
          </OTPFieldContextProvider>
        </DirectionProvider>
        {hasHelperText && (
          <HelperTextSlot
            {...helperProps}
            {...getRenderElementProps('component', helperRender, baseState, slots?.formHelperText)}
            id={helperId}
          >
            {helperText}
          </HelperTextSlot>
        )}
      </OTPFieldFormControlState>
    </RootSlot>
  );
}

export default OTPFieldLayout;
