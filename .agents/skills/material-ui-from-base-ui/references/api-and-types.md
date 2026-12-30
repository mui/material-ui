# API and types

Types live in `<Name>.types.ts`. The component file imports them, and `pnpm proptypes` and `pnpm docs:api` follow the import. A part whose props fit on one screen (`OTPFieldSeparator`) can keep them in the component file.

## Choosing the props

| Need                                | API                                                                                           | Precedent                        |
| :---------------------------------- | :-------------------------------------------------------------------------------------------- | :------------------------------- |
| A form field                        | `variant`, `size`, `color`, `margin`, `fullWidth`, `label`, `helperText`, `error`, `inputRef` | `TextField`                      |
| A bar or gauge                      | `color`, `variant`                                                                            | `LinearProgress`                 |
| Content next to the main element    | `startAdornment`, `endAdornment` taking any node, wrapped for the user                        | `NumberField`, `Autocomplete`    |
| Placing or hiding built-in controls | One enum with `false` to hide: `'end' \| 'split' \| 'stacked' \| false`                       | `NumberField` `controlsPosition` |
| A fixed string for screen readers   | `<purpose>Text: string`                                                                       | `incrementText`, `closeText`     |
| A string that depends on position   | `getAriaLabel(position, count)`                                                               | `Slider`, `OTPField`             |
| Attributes of one element           | `slotProps.<slot>`, not a new top-level prop                                                  | `slotProps.htmlInput`            |
| Base UI takes a `children` function | A prop named after its Material UI precedent                                                  | `Select` `renderValue`           |

- A default that differs from Base UI is a design decision. Match the closest Material UI component, and state both values in the docs.
- `ref` points to the root. `inputRef` points to the native input.
- `aria-label`, `aria-labelledby`, and `aria-describedby` on the component go to the element that has the role, not to a wrapper `div`.
- `onFocus` and `onBlur` on a composite field fire when focus enters or leaves the whole field.
- `label` and `helperText` render nothing for `''`, `null`, `undefined`, and booleans. `0` renders.
- Every string that a user or a screen reader gets is a prop with a translation in every locale.

## Slot names

Lowercase camelCase, named after what the slot renders, and shared with the closest component: `root`, `input` (the Material input wrapper), `htmlInput` (the native input), `inputLabel` (`InputLabel`), `label` (`FormLabel` or a plain label), `formHelperText`, `track`, `indicator`.

A Base UI part and a Material UI element can be one slot. NumberField's `input` slot is both Base UI's `Group` and the Material input root, so there is no extra wrapper.

## Declaring the types

```ts
import type * as React from 'react';
import type { Progress as BaseProgress } from '@base-ui/react/progress';
import type { OverridableStringUnion } from '@mui/types';
import type { SxProps, Theme } from '../styles';
import type { CreateSlotsAndSlotProps, SlotComponentProps } from '../utils/types';
import type { TaskBarClasses } from './taskBarClasses';

type RootProps = BaseProgress.Root.Props;
type PartSlotProps<Element extends React.ElementType, Overrides> = SlotComponentProps<
  Element,
  // A slot's own `color` would recolor only that slot, and `ownerState.color` wouldn't match it.
  // Without `apply`, a function also matches the object form, and its return value isn't checked.
  Overrides &
    Partial<Record<'apply' | 'color' | 'component', undefined>> & {
      sx?: SxProps<Theme> | undefined;
    },
  TaskBarOwnerState
>;

export interface TaskBarSlots {
  /**
   * The component that renders the root.
   * @default 'div'
   */
  root: React.ElementType;
  /**
   * The component that renders the track.
   * @default 'div'
   */
  track: React.ElementType;
}

export interface TaskBarPropsColorOverrides {}
export interface TaskBarRootSlotPropsOverrides {}
export interface TaskBarTrackSlotPropsOverrides {}

export type TaskBarSlotsAndSlotProps = CreateSlotsAndSlotProps<
  TaskBarSlots,
  {
    /** Props forwarded to the root slot. */
    root: PartSlotProps<'div', TaskBarRootSlotPropsOverrides>;
    /**
     * Props forwarded to the track slot.
     * Use `render` to change the element while preserving Material styling.
     */
    track: PartSlotProps<
      'div',
      TaskBarTrackSlotPropsOverrides & Pick<BaseProgress.Track.Props, 'render'>
    >;
  }
>;

export interface TaskBarProps
  extends
    Omit<
      React.HTMLAttributes<HTMLDivElement>,
      'children' | 'color' | 'defaultChecked' | 'defaultValue'
    >,
    TaskBarSlotsAndSlotProps {
  /** Override or extend the styles applied to the component. */
  classes?: Partial<TaskBarClasses> | undefined;
  /**
   * The color of the component.
   * @default 'primary'
   */
  color?:
    | OverridableStringUnion<
        'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning',
        TaskBarPropsColorOverrides
      >
    | undefined;
  /**
   * The maximum value.
   * @default 100
   */
  max?: RootProps['max'] | undefined;
  /**
   * Replaces the root element while preserving its styles and behavior.
   * Pass an element or a `(props, state) => element` callback. Spread the supplied props and ref
   * onto the root element.
   */
  render?: RootProps['render'] | undefined;
  /** The system prop that allows defining system overrides as well as additional CSS styles. */
  sx?: SxProps<Theme> | undefined;
  /** The current value. The component is indeterminate when the value is `null`. */
  value: RootProps['value'];
}

export interface TaskBarOwnerState extends TaskBarProps {
  color: NonNullable<TaskBarProps['color']>;
  /** Base UI's live state. */
  status: BaseProgress.Root.State['status'];
}
```

`TaskBar` is a made-up component used in all the references. This code was type-checked and tested against Base UI 1.10.0.

- **Base UI props** use indexed access (`RootProps['max']`) with JSDoc in Material UI terms. Base UI's own comments name parts that our users don't have.
- **Root HTML props**: `Omit<React.HTMLAttributes<…>, …>` for a new element, without `children`, `color`, `defaultChecked`, and `defaultValue`, which Base UI's root doesn't take either. For a Material UI root, extend its props: `StandardProps<FormControlProps, 'children' | 'component' | 'defaultValue' | 'onChange' | …>`.
- **Never use the `SlotProps` type** from `utils/types`. It adds `component`. Use `SlotComponentProps`.
- **A slot built on a Material UI component** takes its props without `component`: `SlotComponentProps<React.ElementType<Omit<FormHelperTextProps, 'component'>>, Overrides & RenderProps, OwnerState>`.
- **`render` on a slot**: `Pick<BaseX.Part.Props, 'render'>` when a Base UI part is behind it. For a Material-only slot, `Pick<useRender.ComponentProps<'label', BaseX.Root.State>, 'render'>`.
- **Handlers merged with Base UI's** are typed with `WithCancellableEvents<Props>`, so `event.preventBaseUIHandler()` type-checks.
- **Every `slotProps` entry sets `apply` and `component` to `undefined`** (`LayoutSlotProps` in OTPField). A function matches an object type whose keys are all optional, so without `apply` a callback can return anything. NumberField doesn't have this yet.
- **Every slot that the component's `color` styles also sets `color` to `undefined`.** React's HTML attributes include `color`, and a palette variant matches the slot's own prop as well as `ownerState.color`. So `slotProps.track.color` would recolor only the track. A slot built on a Material UI component with a `color` of its own, such as an `IconButton`, keeps it.
- **Owned props are `undefined` in `slotProps`**: `Partial<Record<'disabled' | 'error' | 'size', undefined>>`. This covers values a slot must not override, and content that has its own prop (`children` of the label).
- **`OwnerState`** extends the props and makes every defaulted key `NonNullable`. Add live Base UI flags here, not in the props.
- **Augmentation interfaces**: `<Name>PropsColorOverrides`, `<Name>PropsSizeOverrides`, and one `<Name><Slot>SlotPropsOverrides` per slot. When the root is a `FormControl`, a custom size also needs `FormControlPropsSizeOverrides`. Say so in the docs.
- **Optional props end in `| undefined`** (`mui/add-undef-to-optional`).
- **Callbacks have `@param` tags** that list each `reason` and what causes it. The API page takes its signature from them.
- **A prop that changes other props' types** (`variant` with its input) is a discriminated union, like `NumberFieldProps<Variant>`.

## `index.ts`

```ts
export { default } from './TaskBar';
export type * from './TaskBar.types';

export { default as taskBarClasses } from './taskBarClasses';
export * from './taskBarClasses';

export type {
  NumberFieldRootChangeEventDetails as NumberFieldChangeEventDetails,
  NumberFieldRootChangeEventReason as NumberFieldChangeEventReason,
} from '@base-ui/react/number-field';
```

- Re-export the callback detail and reason types under Material UI names, without `Root`.
- When a Base UI declaration uses `Intl.LocalesArgument` (any part with `locale`: meter, progress, slider, number field), start the file with `/// <reference lib="es2020.intl" preserve="true" />`. Theme types import the component's props, so without it every `@mui/material/styles` user on an older `lib` gets errors. Only a nightly job tests this. Check with `grep -rn LocalesArgument docs/node_modules/@base-ui/react/<kebab-name>`.

## propTypes

`pnpm proptypes --pattern <Name>` generates them for one component. Write a value by hand only when the generated one is wrong, and keep the marker so that the generator leaves it alone:

```tsx
color: PropTypes /* @typescript-to-proptypes-ignore */
  .oneOfType([PropTypes.oneOf(['primary', 'secondary']), PropTypes.string]),
```

| Prop                              | Hand-written value                                                   |
| :-------------------------------- | :------------------------------------------------------------------- |
| `color`, `size` with augmentation | `oneOfType([oneOf([…]), string])`, or custom values warn             |
| `locale`                          | `oneOfType([string, object, array])`, not the expanded `Intl.Locale` |
| `anchor`, `container`             | `oneOfType([HTMLElementType, object, func])`                         |

An inherited prop that should appear on the API page (`margin`) is listed in `useExternalDocumentation` in `scripts/generateProptypes.ts`.
