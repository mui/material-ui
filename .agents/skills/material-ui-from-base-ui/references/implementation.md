# Implementation

`TaskBar` below is a made-up component on Base UI `Progress`. The code was type-checked, linted, and tested in jsdom and Chromium on top of #50240. Its types are in [api-and-types.md](api-and-types.md#declaring-the-types).

## Files

```text
packages/mui-material/src/TaskBar/
├── TaskBar.tsx            public component: defaults, Base UI root, owner state, classes
├── TaskBar.types.ts       public types
├── TaskBarRootSlot.tsx    root adapter and its styles
├── TaskBarPartSlot.tsx    one adapter for the parts that differ only in name and styles
├── taskBarClasses.ts
├── index.ts
├── TaskBar.test.tsx
└── TaskBar.spec.tsx
```

Internal components go in their own files, marked `@ignore - internal component`. Never put that marker in the public component's file: the API builder skips the whole file. Split further only when a slot has its own logic, as `NumberFieldStepper` does.

## Public component

```tsx
'use client';

// A plain function, because it runs inside Base UI's `render` callback.
function getUtilityClasses(ownerState: TaskBarOwnerState) {
  const { classes, status } = ownerState;

  const slots = {
    root: ['root', status === 'complete' && 'complete'],
    track: ['track'],
  };

  return composeClasses(slots, getTaskBarUtilityClass, classes);
}

const TaskBar = React.forwardRef(function TaskBar(
  inProps: TaskBarProps,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const props = useDefaultProps({ props: inProps, name: 'MuiTaskBar' });
  const {
    classes: classesProp,
    color = 'primary',
    max,
    render,
    slotProps: slotPropsProp,
    slots,
    value,
    ...other
  } = props;
  // TaskBar uses `render` to change elements, so useSlot must ignore `component`.
  warnUnsupportedComponentProp('TaskBar', other);
  const slotProps = omitComponentFromSlotProps(slotPropsProp, 'TaskBar');
  const externalForwardedProps = { ...other, component: undefined, slots, slotProps };

  return (
    <BaseProgress.Root
      max={max}
      value={value}
      render={(baseProps, baseState) => {
        const ownerState: TaskBarOwnerState = { ...props, color, status: baseState.status };
        const classes = getUtilityClasses(ownerState);

        return (
          <TaskBarRootSlot
            ref={ref}
            baseProps={baseProps}
            baseState={baseState}
            className={classes.root}
            externalForwardedProps={externalForwardedProps}
            ownerState={ownerState}
          >
            <BaseProgress.Track
              render={(trackProps, trackState) => (
                <TaskBarPartSlot
                  name="track"
                  baseProps={trackProps}
                  baseState={trackState}
                  className={classes.track}
                  externalForwardedProps={externalForwardedProps}
                  ownerState={ownerState}
                />
              )}
            />
          </TaskBarRootSlot>
        );
      }}
    />
  );
});
```

- The inner Base UI parts render **inside** the root's `render` callback. The owner state and classes are computed once there, with live state, and every slot shares them.
- When the Base UI root has no state (Meter), compute the owner state in the component and pass the parts as children of the Base UI root. `baseProps.children` then holds the parts and Base UI's hidden text.
- **No hooks in a `render` callback.** `useSlot` runs in the adapter component.
- Destructure every prop that Base UI or a slot uses, and pass each to Base UI by name. What stays in `other` lands on the root element. `className`, `style`, and `sx` can stay in `other`, because `useSlot` merges them.
- Read `disabled`, `readOnly`, `required`, and `valid` from `baseState`, not from props. A Base UI `Field` or `Fieldset` can set them: `error: error || baseState.valid === false`.
- A default that the density or `FormControl` theme can set is read from that key: `useDefaultProps({ props: { size: sizeProp }, name: 'MuiFormControl' })`.
- The JSDoc above the component is one sentence, then the `Demos:` and `API:` lists. `pnpm docs:api` reads the first sentence and maintains the lists.

## Slot adapter

```tsx
const TaskBarTrack = styled('div', { name: 'MuiTaskBar', slot: 'track' })({
  height: 4,
  overflow: 'hidden',
});

/**
 * @ignore - internal component.
 */
const TaskBarRootSlot = React.forwardRef(function TaskBarRootSlot(
  props: TaskBarRootSlotProps,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const { baseProps, baseState, children, className, externalForwardedProps, ownerState } = props;

  const [RootSlot, rootProps] = useSlot('root', {
    ref,
    elementType: TaskBarRoot,
    externalForwardedProps,
    ownerState,
    className,
    getSlotProps: (externalHandlers) => mergeProps(baseProps, externalHandlers),
    internalForwardedProps: getRenderElementProps('as', ownerState.render, baseState),
  });

  return (
    <RootSlot {...rootProps}>
      {children}
      {/* The hidden text that NVDA needs to announce the name. */}
      {baseProps.children}
    </RootSlot>
  );
});

/**
 * Renders a Base UI part that differs from the others only in its name and styles.
 * @ignore - internal component.
 */
function TaskBarPartSlot(props: TaskBarPartSlotProps) {
  const { baseProps, baseState, className, externalForwardedProps, name, ownerState } = props;

  const [PartSlot, { render, ...partProps }] = useSlot(name, {
    // The union of styled parts is too narrow for useSlot's generics.
    elementType: partElements[name] as React.ElementType,
    externalForwardedProps,
    ownerState,
    className,
    getSlotProps: (externalHandlers) => mergeProps(baseProps, externalHandlers),
  });

  return (
    <PartSlot
      {...partProps}
      {...getRenderElementProps('as', render, baseState, externalForwardedProps.slots?.[name])}
    />
  );
}
```

The root's `render` is a component prop, so it goes through `internalForwardedProps`, which `useSlot` drops when `slots.root` is set. An inner slot's `render` comes out of the resolved slot props, so take it out and pass the replacement slot to `getRenderElementProps`.

### `as` or `component`

| Slot base                                                              | First argument |
| :--------------------------------------------------------------------- | :------------- |
| `styled('div')`                                                        | `'as'`         |
| `styled(FormControl)`, `styled(IconButton)`, any Material UI component | `'component'`  |

`as` on a Material UI component replaces the whole component: its styles and context are lost, and its props leak to the DOM.

## Merging props

`useSlot` with `getSlotProps` merges in this order, and later values win:

```text
Base UI props → additionalProps → other (root only) → slotProps.<slot>
```

- `className` values are joined, `style` objects are merged, and refs are combined, including the ref in `baseProps`.
- **Handlers**: `mergeProps(baseProps, externalHandlers)` calls the rightmost first. The consumer's handler runs before Base UI's and can call `event.preventBaseUIHandler()`.
- **Base UI can add its own children.** The roots of Meter and Progress render hidden text that NVDA needs to announce the name. JSX children replace `baseProps.children`, so render both. Search the Base UI source for `children` before you write a slot.
- **`mergeProps` doesn't merge refs.** Outside `useSlot`, combine them with `useForkRef`, or pass the ref to the Base UI part, which puts it in `baseProps`.
- **Consumer handlers set to `undefined`** are ignored by `useSlot`. When you call `mergeProps` yourself with consumer props, filter them first (`omitNullishEventHandlers` in NumberField), or they erase Base UI's.
- **Values that must win** go after the slot props in the JSX: the owned state (`disabled`, `size`), `role`, and the resolved ARIA IDs.
- **An ARIA prop that the consumer sets to `undefined`** (`aria-valuetext`) erases the value that Base UI computes. Destructure it, and pass it on only when it has a value.
- **`aria-invalid={undefined}` from Base UI** must not clear the one from Material UI. Drop the key when it is undefined.

### Material inputs

`InputBase` spreads its theme's `slotProps.input` over `inputProps`, which would replace Base UI's handlers. Read the theme defaults of `MuiInputBase` and of the variant's key, and merge them as the leftmost argument:

```ts
mergeProps(themeInputProps, baseProps, externalHandlers);
```

The consumer's handler runs first, then Base UI's, then the theme's. Base UI's attributes win over the theme's. Copy the approach from `NumberFieldInputSlot.tsx`, with its test for all three variants. Pass the native props through `slotProps.htmlInput`, never through the wrapper.

## `render`

`getRenderElementProps(elementProp, render, state, replacementSlot)` returns the props that render the slot through `RenderElement`, or `undefined`. `RenderElement` gives the state to a callback, but doesn't pass it to `useRender`, which would add `data-*` attributes to parts that Base UI doesn't own.

A `render` element's own props win over the slot props. So when another slot needs an attribute from it, such as an `id`, `aria-label`, or `dir`, read it with `unwrapRenderElement(render)?.props`. That helper also handles the lazy elements that Server Components pass.

## IDs and ARIA

Generate one ID with `useId(idProp)` and derive `${id}-label` and `${id}-helper-text`. Resolve the final ID in this order, then use the result everywhere the ID is referenced:

```text
the `render` element's id (only without a replacement slot) → slotProps.<slot>.id → the generated id
```

- `htmlFor`, `aria-labelledby`, `aria-describedby`, and `aria-controls` all use the resolved ID. `slotProps.htmlInput.id` counts too.
- When Base UI links a part by its `id` prop (`Meter.Label`, `Progress.Label`), pass the resolved ID to that Base UI part. A slot ID alone only reaches the DOM. Base UI registers it in an effect, so also set `aria-labelledby` yourself, or the server HTML has no name.
- **Name**: `aria-labelledby`, then `aria-label`, then the visible label. Native `<input>` and `<meter>` elements use the same order. Some Base UI parts link their label even when `aria-label` is set (Meter, Progress), so pass `aria-labelledby` yourself, as `undefined` when `aria-label` is the name.
- **An empty `aria-label` counts as unset.** Test `!ariaLabel`, not `ariaLabel == null`, or `aria-label=""` leaves the component without a name.
- **Description**: join the helper text ID, the `aria-describedby` prop, slot IDs, then Base UI's `Field` IDs, without duplicates. A slot ID adds to the list and never replaces it.
- An element with `role="group"` needs a name.
- Omit the reference when its element isn't rendered.

## State

- A live flag that users style gets a class on the root (`MuiNumberField-scrubbing`) and a key in `ownerState`. It isn't a `styleOverrides` key.
- `generateUtilityClass` turns global states (`disabled`, `checked`, `open`, `selected`, …) into `Mui-disabled`.
- Each Base UI part already carries its `data-*` attributes through `baseProps`. Don't add your own.
- Parts that share state use a context with the resolved `ownerState` (`OTPFieldContext`). Set `DirectionProvider` from `useRtl()` when Base UI handles arrow keys.

## Buttons and items

Base UI and `ButtonBase` both activate a non-native button on Enter and Space, which fires the action twice.

- `getNativeButton(nativeButton, slots?.<slot>, render, default)` tells Base UI what is rendered. A host element such as `<span />` is detected. A custom component needs `nativeButton={false}` from the user.
- When it is not native, spread `suppressButtonBaseKeyboardActivation(mergedProps)` last. It sets `event.defaultMuiPrevented`, which `useButtonBase` reads.
- A disabled button ignores pointer events, so a press on it lands on the parent and moves focus. NumberField prevents that on the controls' `mousedown`.

## Popups

Read `compound-parts.md` in #49684 and `Unstable_Menu2Popup` in #48823 before you start. They cover the Portal → Positioner → Popup chain, `Grow` as a slot, `zIndex`, `keepMounted`, and focus return.

## Styles

```tsx
interface TaskBarIndicatorStyleProps {
  ownerState: TaskBarOwnerState;
}

const TaskBarIndicator = styled('div', {
  name: 'MuiTaskBar',
  slot: 'indicator',
})<TaskBarIndicatorStyleProps>(
  memoTheme(
    ({ theme }) =>
      ({
        height: '100%',
        backgroundColor: (theme.vars || theme).palette.primary.main,
        variants: [
          {
            props: { status: 'complete' },
            style: { backgroundColor: (theme.vars || theme).palette.success.main },
          },
        ],
      }) satisfies Interpolation<TaskBarIndicatorStyleProps>,
  ),
);
```

- Import `styled` from `../zero-styled`. Wrap styles that read the theme in `memoTheme`. A static object doesn't need it.
- Read values from `(theme.vars || theme)`, and use `theme.alpha()` for transparency.
- Use an object rule for equality, also for several keys. Use a callback only for `||`, `!==`, or a content check. With `satisfies`, `({ ownerState }) => …` needs no annotation.
- An object rule matches the slot's prop **or** `ownerState`. When a slot has its own value for a shared key (`slotProps.incrementButton.size`), put the resolved value in that slot's `ownerState`.
- Color rules come from the palette, so custom colors work: `Object.entries(theme.palette).filter(createSimplePaletteValueFilter())`. In TypeScript the keys lose their type, so copy `getPaletteColors` from `MeterPartSlot.tsx`.
- **`color="inherit"` applies to the text too.** A label or value that keeps `text.primary` is unreadable on a colored surface. Give every slot that sets a color an `inherit` variant. Don't make the text lighter with `opacity`: white on the default primary color is 4.60:1, and the minimum is 4.5:1.
- Keep the specificity of default styles at one class, so theme overrides win. Don't use `label + &`. Use a `variants` rule. When styling through a Material UI root whose own theme key should win, wrap it in `:where()`, as `OTPFieldInput` does.
- **A color that differs in dark mode goes in a CSS variable** (`--AppBar-background`, `--Meter-trackColor`), and `theme.applyStyles('dark', …)` changes only the variable. A dark rule on `backgroundColor` itself beats `styleOverrides` when the theme uses a class or data selector.
- **High contrast is part of the component.** In forced colors the browser replaces background colors with the page color and removes shadows. Anything visible only through them (a bar, a track, a thumb) needs `'@media (forced-colors: active)'` styles with system colors, as in `Slider`, `Switch`, `Badge`, and `MeterPartSlot.tsx`. When `variants` set the same property, put the media query in a last variant with `props: {}`. Otherwise the variant wins under `modularCssLayers`.
- Expose a size that the density theme changes as a CSS variable: `--NumberField-buttonPadding`.
- Use logical properties (`marginInlineStart`) so RTL works.
- Match the closest component's height, spacing, hover, focus, and disabled look. Compare them side by side in each variant and size, with a 20px root font size too.

## Server rendering

- The first render must match on the server. `FormControl` looks for an input among its direct children to shrink the label, and an input inside a `render` callback isn't one. NumberField adds a marker child with `muiName = 'Input'`.
- Pass `locale` to anything that formats a number or date in demos and tests.
