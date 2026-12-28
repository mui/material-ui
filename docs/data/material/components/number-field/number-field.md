---
productId: material-ui
title: React Number Field component
components: NumberField, FormControl, Input, FilledInput, OutlinedInput, InputLabel, FormHelperText, InputAdornment, IconButton
githubLabel: 'scope: number field'
githubSource: packages/mui-material/src/NumberField
---

# Number Field

<p class="description">Number Fields let users enter, format, and adjust numeric values.</p>

Number fields are ideal for values such as quantities, prices, and percentages.
Users can enter a value directly, or adjust it with the stepper buttons and arrow keys.

The Number Field is built on top of the [Base UI Number Field](https://base-ui.com/react/components/number-field).

{{"component": "@mui/internal-core-docs/ComponentLinkHeader"}}

## Basic Number Field

The Number Field is a complete form control that includes a label, an input, stepper buttons, and helper text.
Use the `label` prop to describe the value that users should enter.

The Number Field comes with three variants: `outlined` (default), `filled`, and `standard`.

{{"component": "file://./demos/basic/index.ts"}}

## Form props

Use the following props to control how the field behaves in a form:

- `required`: prevents users from submitting an empty field.
- `disabled`: turns off the field, and skips it during keyboard navigation and form submission.
- `readOnly`: prevents edits, but still lets users focus the field and copy its value.
- `helperText`: gives users more context about what to enter.

{{"component": "file://./demos/form-props/index.ts"}}

## Uncontrolled vs. controlled

The component can be uncontrolled or controlled:

- **Uncontrolled**: use `defaultValue` to set the initial value, or omit it to start with an empty field.
- **Controlled**: use `value` to set the current value, and update it in the `onValueChange` callback. The value is a number, or `null` when the field is empty.

{{"component": "file://./demos/state/index.ts"}}

### Committed values

Use the `onValueCommitted` callback to respond when the user finishes adjusting the value.
The timing depends on how they change it:

- Entering a value commits it when the field loses focus.
- Pressing an arrow key or scrolling the mouse wheel commits the value immediately.
- Clicking a stepper button or dragging the drag handle commits the value on release.

To see the difference in the demo, enter a number in the **Controlled** field, then move focus away from it.

### Change details

Both `onValueChange` and `onValueCommitted` receive a `details` object as their second argument.
Use `details.reason` to find out what caused the change.

In `onValueChange`, call `details.cancel()` to reject a step from the stepper buttons, keyboard, mouse wheel, or drag handle.

:::warning
Don't use `details.cancel()` to reject values that users type.
The typed text stays in the input, but the form submits the last accepted value.
Set `min` and `max`, or display an error, instead.
:::

## Validation

Use the `error` prop to toggle the error state, and pair it with a `helperText` message that explains how to correct the value.
In this demo, users must order at least 10 items.

{{"component": "file://./demos/validation/index.ts"}}

## Minimum and maximum values

Use the `min` and `max` props to limit the value.
The decrement button is disabled at the minimum, and the increment button is disabled at the maximum.

By default, the Number Field clamps values that are out of range.
For example, enter `11` in the **Clamped to range** field: `onValueChange` receives `10`, and the field displays `10` when it loses focus.

Use the `allowOutOfRange` prop to keep out-of-range values that users type or paste, as shown in the **Allow out of range** field.
Stepping still respects the limits.

{{"component": "file://./demos/constraints/index.ts"}}

## Stepping

Use the following props to set how much each step changes the value:

| Prop        | Default | Applies when                                                                |
| :---------- | :------ | :-------------------------------------------------------------------------- |
| `step`      | `1`     | No modifier key is held                                                     |
| `smallStep` | `0.1`   | <kbd class="key">Alt</kbd> (<kbd class="key">Option</kbd> on macOS) is held |
| `largeStep` | `10`    | <kbd class="key">Shift</kbd> is held                                        |

Users can step with the stepper buttons, or with <kbd class="key">Arrow Up</kbd> and <kbd class="key">Arrow Down</kbd>.
Press <kbd class="key">Home</kbd> to jump to `min`, or <kbd class="key">End</kbd> to jump to `max`, when that limit is set.

Use the `snapOnStep` prop to snap the value to step intervals.
Intervals start at `min`, or at `0` if you omit `min`.

{{"component": "file://./demos/steps/index.ts"}}

### Mouse wheel

Use the `allowWheelScrub` prop to let users adjust the value with the mouse wheel.
This only works while the input has focus and the pointer is over it.

```jsx
<NumberField label="Quantity" defaultValue={5} allowWheelScrub />
```

## Formatting and localization

Use the `format` prop to display currencies, percentages, units, or a specific number of decimal places.
It accepts the same options as [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat#options).

By default, the Number Field formats and parses values with the browser's locale.
Use the `locale` prop to set a specific one.

Formatting only changes what the field displays.
The `value` prop and the value callbacks always use a plain number or `null`.
For example, a value of `0.125` is displayed as `12.5%` with percent formatting.

{{"component": "file://./demos/format/index.ts"}}

## Stepper button position

Use the `controlsPosition` prop to change the position of the stepper buttons:

- `"end"` (default): places both buttons side by side at the end of the input.
- `"split"`: places one button on each side of the input.
- `"stacked"`: stacks both buttons at the end of the input.
- `false`: hides both buttons.

The start and end positions follow the text direction.

{{"component": "file://./demos/controls-position/index.ts"}}

Stacked buttons are each half as tall as the field.
With `size="small"` or `variant="standard"`, they're shorter than the 24px minimum target size, so use the `"end"` or `"split"` position instead.

To style each side of a split field separately, pass a callback to `slotProps.controls` and read `ownerState.position`, which is either `'start'` or `'end'`.

## Drag handle

Use the `scrubAreaPosition` prop to add a handle that users can drag to adjust the value.
Set it to `"start"` or `"end"` to choose a side.
The position of the drag handle doesn't depend on the position of the stepper buttons.

{{"component": "file://./demos/scrub-area-placement/index.ts"}}

### Direction and sensitivity

Use the following options in `slotProps.scrubArea` to change how dragging works:

- `direction`: the direction in which users drag. The default is horizontal. Set it to `"vertical"` for vertical dragging.
- `pixelSensitivity`: how far the pointer must move before the value changes. Increase it to require more movement.
- `teleportDistance`: how far the cursor can move from the center of the handle before it wraps back around.

{{"component": "file://./demos/scrub-area-options/index.ts"}}

### Custom handle and cursor

Use `slotProps.scrubArea` to customize the drag handle, and `slotProps.scrubAreaCursor` to customize the cursor that's displayed while dragging.
For both slots, use `children` to change the icon and `sx` to change the styles.

This demo also uses `ownerState.scrubbing` to highlight the handle while the user drags it.

{{"component": "file://./demos/scrub-area-customization/index.ts"}}

The custom cursor is only displayed when dragging with a mouse, in browsers that support pointer lock.
It isn't displayed in Safari.

## Input adornments

Use the `startAdornment` and `endAdornment` props to add a prefix, a suffix, or an action to the input.
You can pass the content directly, without an Input Adornment.
For example, use `startAdornment="$"` and `endAdornment="/hr"` for an hourly rate.

If the same side also has stepper buttons or a drag handle, the adornment is placed closest to the input.

{{"component": "file://./demos/adornments/index.ts"}}

Adornments aren't part of the editable value.
To format the value itself for a given locale, use the [`format` prop](#formatting-and-localization) instead.

## Sizes

Use the `size="small"` prop for a smaller input and stepper buttons.

{{"component": "file://./demos/sizes/index.ts"}}

## Margin

Use the `margin` prop to change the vertical spacing of the Number Field.
The default value, `none`, doesn't apply any margin, whereas `dense` and `normal` add space above and below the field.

{{"component": "file://./demos/margin/index.ts"}}

## Full width

Use the `fullWidth` prop to make the Number Field take up the full width of its container.

{{"component": "file://./demos/full-width/index.ts"}}

## Color

Use the `color` prop to change the highlight color of the Number Field when it's focused.

{{"component": "file://./demos/color/index.ts"}}

## Form submission

Use the `name` prop to include the value in the form data.
In this demo, the field displays `$5.00` and submits `5` under the name `price`.

If the field is outside of the form, pass the form's `id` to the `form` prop.

{{"component": "file://./demos/form/index.ts"}}

:::warning
An uncontrolled Number Field keeps its value when the form resets.
To support a reset button, use a controlled field and restore the initial value in the form's `onReset` handler, as shown in the demo.
:::

## Controlling the HTML input

Use `slotProps.htmlInput` to pass attributes and event handlers to the underlying `<input>` element.
Use `slotProps.input` to customize the `<OutlinedInput />`, `<FilledInput />`, or `<Input />` component that wraps it, depending on the `variant` prop.

In this example, `borderRadius` rounds the outline, and `enterKeyHint` changes the label of the return key on supported mobile keyboards:

```jsx
<NumberField
  label="Quantity"
  slotProps={{
    input: { sx: { borderRadius: 2 } },
    htmlInput: { enterKeyHint: 'done' },
  }}
/>
```

Set `value`, `defaultValue`, `disabled`, `readOnly`, and `required` on the Number Field itself, so that they apply to the whole field.

To focus the input programmatically, use the `inputRef` prop.
The `ref` prop points to the root element instead.

### Overriding event handlers

You can add event handlers to the `htmlInput`, `incrementButton`, `decrementButton`, and `scrubArea` slots.
Your handlers run before the Base UI handlers.

Call `event.preventBaseUIHandler()` to skip the default behavior for an event.
For example, call it in `slotProps.htmlInput.onKeyDown` to handle an arrow key yourself.

## Customization

Here are some examples of customizing the component.
You can learn more about this in the [overrides documentation page](/material-ui/customization/how-to-customize/).

### Rendering custom elements

Use the `render` prop to change the root element while keeping its styles and form behavior.
You can also use `render` in `slotProps` to change the element of an individual slot.

This demo renders the root as a `<section>`, and uses `slotProps.formHelperText.render` to display the current value in the helper text.

{{"component": "file://./demos/render/index.ts"}}

When you use `render`, keep the following in mind:

- If you pass a callback, it receives the props of the slot and the current state of the field. Spread the props onto your element to keep its event handlers, styles, and accessibility attributes.
- If you render a custom component, forward its ref to the DOM element.
- If you render a stepper button as a component that doesn't render a native `<button>`, set `nativeButton` to `false` on that slot. You don't need to do this for HTML elements such as `<span />`.

### Replacing slots

Use the `slots` prop to replace a component entirely.
A replacement takes precedence over `render` for the same slot.
See the [Number Field API](/material-ui/api/number-field/#slots) for the full list of slots.

If you replace `slots.root`, forward its props and ref to a Form Control.
Otherwise, the label doesn't shrink on focus, and the label and helper text don't reflect the error state.

### Theme overrides

Use the `MuiNumberField` key in the theme to customize every Number Field in your app.
This demo uses `defaultProps` to stack the stepper buttons and add a drag handle.
It also uses `styleOverrides` to color the buttons, and to outline the field while the user drags the handle.

{{"component": "file://./demos/theme/index.ts"}}

Use the following selectors in `styleOverrides.root`:

- `& .MuiNumberField-htmlInput` to style the HTML input.
- `&.MuiNumberField-scrubbing` to style the field while the user drags the handle.

To add a custom size, such as `large`, define a [theme variant](/material-ui/customization/theme-components/#variants).
If you use TypeScript, add the size to both the `NumberFieldPropsSizeOverrides` and `FormControlPropsSizeOverrides` interfaces.

### State data attributes

The Number Field provides data attributes from Base UI that you can use in CSS selectors or with Tailwind CSS.
They're available on the `root`, `input`, `htmlInput`, `incrementButton`, `decrementButton`, `scrubArea`, and `scrubAreaCursor` slots.

| Attribute        | Present when                                                                                               |
| :--------------- | :--------------------------------------------------------------------------------------------------------- |
| `data-disabled`  | The field is disabled. On a stepper button, also present when the value reaches the limit for that button. |
| `data-readonly`  | The field is read-only.                                                                                    |
| `data-required`  | The field is required.                                                                                     |
| `data-scrubbing` | The user is dragging the drag handle.                                                                      |

For example, `.MuiNumberField-root[data-scrubbing]` targets the field while the user drags the handle.

These attributes have no value, so use `[data-disabled]` instead of `[data-disabled="true"]`.

For the focused and error states, use the Material UI [state classes](/material-ui/customization/how-to-customize/#state-classes), such as `.Mui-focused` and `.Mui-error`.

## Anatomy

The Number Field is composed of a root `<div>` that contains an optional label, an input group, and optional helper text.
The input group contains the HTML input and the stepper buttons.
This example also includes a drag handle, added with `scrubAreaPosition="start"`.

```html
<div class="MuiNumberField-root">
  <label class="MuiNumberField-inputLabel" id="quantity-label" for="quantity">
    Quantity
  </label>
  <div class="MuiNumberField-input" role="group" aria-labelledby="quantity-label">
    <div class="MuiNumberField-scrubAreaAdornment">
      <span class="MuiNumberField-scrubArea"><!-- Drag handle icon --></span>
    </div>
    <input
      class="MuiNumberField-htmlInput"
      id="quantity"
      aria-describedby="quantity-helper-text"
    />
    <div class="MuiNumberField-controls">
      <button class="MuiNumberField-decrementButton" aria-label="Decrease">
        <!-- Minus icon -->
      </button>
      <button class="MuiNumberField-incrementButton" aria-label="Increase">
        <!-- Plus icon -->
      </button>
    </div>
  </div>
  <p class="MuiNumberField-formHelperText" id="quantity-helper-text">
    Enter the number of items.
  </p>
</div>

<!-- During a mouse drag, the cursor appears in a portal when pointer lock is available. -->
<span class="MuiNumberField-scrubAreaCursor"><!-- Cursor icon --></span>
```

With `controlsPosition="split"`, the `controls` slot is rendered twice: once on each side of the input.

The Number Field also renders a visually hidden `<input>` next to the root element.
To add space between adjacent fields, use `gap` on their flex or grid container.

## Accessibility

The component handles most of the work necessary to make it accessible.
However, you need to make sure that:

- The field has a label.
  Use the `label` prop to add a visible one.
  The Number Field links the label and the helper text to the input, and generates an `id` if you don't provide one.
- A field without a visible label has an accessible name.
  Use the `aria-label` prop, or `aria-labelledby` to point to an element that names it:

  ```jsx
  <NumberField aria-label="Quantity" />
  ```

  The Number Field passes `aria-label`, `aria-labelledby`, and `aria-describedby` to the input.
  It adds the helper text to `aria-describedby`.
  The group around the input and the stepper buttons takes its name from the same props, or from the label.

- The screen reader text matches the language of the page.
  Use `incrementText` and `decrementText` to change the labels of the stepper buttons, and `roleDescriptionText` to change how screen readers describe the input.
  You can also use the [included locales](/material-ui/guides/localization/), which set all three.

### Keyboard

Users can press <kbd class="key">Tab</kbd> to focus the input, then adjust the value with the [stepping keys](#stepping).
The stepper buttons aren't part of the tab order, but they're available to screen readers.
