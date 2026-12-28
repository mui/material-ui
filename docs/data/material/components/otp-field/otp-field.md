---
productId: material-ui
title: React OTP Field component
components: OTPField, OTPFieldInput, OTPFieldSeparator, FormControl, FormLabel, FormHelperText
githubSource: packages/mui-material/src/OTPField
---

# OTP Field

<p class="description">OTP Fields let users type, paste, or autofill a one-time password.</p>

Use an OTP Field for a fixed-length code, such as a sign-in code sent by text message or a recovery code printed on a card.

The OTP Field is built on top of the [Base UI OTP Field](https://base-ui.com/react/components/otp-field).

{{"component": "@mui/internal-core-docs/ComponentLinkHeader"}}

## Basic OTP Field

The OTP Field displays six inputs by default, each accepting one digit. Use the `length` prop to change how many characters the code contains.
Use the `label` prop to name the field, and the `helperText` prop to tell users where to find their code.

Try pasting a six-digit code into the first input. On supported browsers, the default `autoComplete="one-time-code"` also lets users fill the code from a text message.

{{"component": "file://./demos/basic/index.ts"}}

## Variants

Use the `variant` prop to choose `outlined` (default), `filled`, or `standard`, to match a Text Field in the same form.
Each character uses the selected variant, with one label above the group.

{{"component": "file://./demos/variants/index.ts"}}

## Form props

Use the following props to control how the field behaves in a form:

- `required`: prevents form submission until the code is complete.
- `disabled`: turns off the field, and skips it during keyboard navigation and form submission.
- `readOnly`: prevents edits, but still lets users focus the field, and submits its value.
- `mask`: conceals the characters on screen. The form still submits the original code.

{{"component": "file://./demos/form-props/index.ts"}}

## Uncontrolled vs. controlled

The value is a single string, so a code like `"0123"` keeps its leading zero.
The component can be uncontrolled or controlled:

- **Uncontrolled**: use `defaultValue` to set the initial code, or omit it to start with an empty field.
- **Controlled**: use `value` to set the current code, and update it in the `onValueChange` callback. An empty code is `''`.

In the controlled example, entering another digit updates the count in the helper text.

{{"component": "file://./demos/state/index.ts"}}

### Change details

The `onValueChange` callback receives a `details` object as its second argument.
Use `details.reason` to distinguish typing, pasting, and deletion, and call `details.cancel()` to reject the proposed change.

## Validation

Use the `validationType` prop to accept digits (`numeric`, the default), letters A–Z and a–z (`alpha`), or both (`alphanumeric`). Choose `none` to allow other characters.
All modes strip whitespace and limit the code to `length` characters. Use the `inputMode` prop to choose a different mobile keyboard.

Use the `onValueInvalid` callback to give feedback when the field filters out characters. The callback receives the text the user typed or pasted.
In this example, typing a letter sets `error` and displays "Use digits 0–9." in the helper text. Enter a digit to clear the error.

{{"component": "file://./demos/validation/index.ts"}}

## Composition

By default, the OTP Field creates one input per character. To customize the layout, pass `OTPFieldInput` children and set `length` to the number of inputs.
Place an `OTPFieldSeparator` between groups of inputs. It displays a hyphen by default. Pass children to the separator to change what it displays.
Separators are decorative and contribute no characters to the value.

### Grouped recovery code

This example groups six characters into two sets of three to match a recovery card.
Paste `ab1-cd2` into the first input. The alphanumeric filter removes the hyphen, then `normalizeValue` converts the letters to uppercase. The field displays `AB1-CD2` and its value is `"AB1CD2"`.
If you supply a normalizer, applying it to an already normalized code should give the same result.

{{"component": "file://./demos/grouped/index.ts"}}

## Sizes

Use the `size="small"` prop for more compact character inputs. The default size is `medium`.

{{"component": "file://./demos/sizes/index.ts"}}

## Margin

Use the `margin` prop to change the vertical spacing of the OTP Field.
The default is `none`. Use `dense` or `normal` to add space above and below the field.

{{"component": "file://./demos/margin/index.ts"}}

## Full width

Use the `fullWidth` prop to make the character inputs share the available width equally. Separators keep their natural width.

{{"component": "file://./demos/full-width/index.ts"}}

## Color

Use the `color` prop to change the color of the label, and of the active character's outline or underline, when the field is focused.
The default is `primary`, and the `error` state takes precedence.
Use the `focused` prop to show the highlight without moving keyboard focus. For a partially entered code, the first empty character is highlighted until you focus a character.

{{"component": "file://./demos/color/index.ts"}}

## Form submission

Use the `name` prop to submit the whole code under one form key. For example, `name="pin"` lets the submit handler read `new FormData(form).get('pin')`.
If the field is outside of the form, pass the form's `id` to the `form` prop.

Submit an incorrect four-digit PIN to see the error message and return focus to the first input. Then try `0012`. The submit handler receives all four digits, including both leading zeros.

{{"component": "file://./demos/form/index.ts"}}

Use the `onValueComplete(code, details)` callback to respond when the user finishes entering a code or pastes a complete one. Use the `autoSubmit` prop to submit the associated form after this callback runs.

:::warning
An uncontrolled OTP Field keeps its current code when the form resets, even if you supplied `defaultValue`.
To support a reset button, use a [controlled field](#uncontrolled-vs-controlled) and restore the initial code in the form's `onReset` handler.
:::

## Customization

Here are some examples of customizing the component.
You can learn more about this in the [overrides documentation page](/material-ui/customization/how-to-customize/).

### Individual inputs

Set `id`, `name`, and `value` on the OTP Field. The field assigns the first character its `id`, derives an ID for each subsequent character, and submits the whole code under one name. These rules also apply when you pass a JSX element to `OTPFieldInput.render`.

Pass per-character attributes, event handlers, or a ref to an `OTPFieldInput` child. They apply to the native input, while `className`, `style`, and `sx` apply to the box around it. In this example, `aria-label` gives the second input the accessible name "Check digit", and `slotProps.group.sx` adds space between the inputs.

```jsx
import OTPField from '@mui/material/OTPField';
import OTPFieldInput from '@mui/material/OTPFieldInput';

<OTPField label="Check code" length={2} slotProps={{ group: { sx: { gap: 2 } } }}>
  <OTPFieldInput />
  <OTPFieldInput aria-label="Check digit" />
</OTPField>;
```

The field's `ref` points to the outer container. Use `inputRef` to focus the first input programmatically or `autoFocus` to focus it on mount.
For spacing around the whole field, use `margin` or `sx`.

### Rendering custom elements

Use the `render` prop to change the field's outer element while keeping its styles and `FormControl` context.
The example renders a `<section>` and uses `slotProps.formHelperText.render` to announce when all four digits have been entered.

{{"component": "file://./demos/render/index.ts"}}

The `label`, `group`, and `formHelperText` slots accept `render(props, state)` through `slotProps`. Use `state.complete` in a render callback or the group's `data-complete` attribute in CSS to respond to a complete code.
To set the group's `className` or `style` based on field props such as `size` or `error`, return them from the `slotProps.group` callback.

Spread the supplied props onto your element and forward its ref. Both `OTPFieldInput` and `OTPFieldSeparator` accept `render` directly. For a custom character input, forward the props and ref to a native `<input>` to preserve focus, typing, and paste.

### Replacing slots

Use the `slots` prop to replace a component entirely.
A replacement takes precedence over `render` for the same slot.
See the [OTP Field API](/material-ui/api/otp-field/#slots) for the full list of slots.

If you replace `slots.root`, forward its props and ref to a Form Control.
Otherwise, the label and helper text don't reflect the field's error and disabled states.

### Theme overrides

Use `MuiOTPFieldInput.styleOverrides.root` to style the box around each character, and `styleOverrides.input` to style the native input that holds it.
The example rounds the corners of each box and makes the digits bold. See the [theme style overrides guide](/material-ui/customization/theme-components/#theme-style-overrides) for more details.

{{"component": "file://./demos/theme/index.ts"}}

### State data attributes

The OTP Field provides these Base UI `data-*` attributes for CSS selectors and Tailwind CSS. The `group` slot and the native input of each `OTPFieldInput` carry them.

| Attribute       | Present when                                                              |
| :-------------- | :------------------------------------------------------------------------ |
| `data-complete` | Every character is entered.                                               |
| `data-filled`   | On the group, at least one character is entered. On an input, it has one. |
| `data-focused`  | One of the inputs is focused.                                             |
| `data-disabled` | The field is disabled.                                                    |
| `data-readonly` | The field is read-only.                                                   |
| `data-required` | The field is required.                                                    |

`OTPFieldSeparator` carries `data-orientation`, set to `vertical` or `horizontal`.

State attributes have an empty value when active and are absent otherwise: use `[data-filled]`, not `[data-filled="true"]`.
For example, `&[data-filled]` in `MuiOTPFieldInput.styleOverrides.input` selects each filled character, and `.MuiOTPField-group[data-complete]` selects the row once the code is complete.

For the focused, error, and disabled states, use the Material UI [state classes](/material-ui/customization/how-to-customize/#state-classes), such as `.Mui-focused`, `.Mui-error`, and `.Mui-disabled`.

## Anatomy

The root `FormControl` contains the optional `FormLabel`, the group of character inputs, and the optional `FormHelperText`.
Each `OTPFieldInput` renders an `OutlinedInput`, `FilledInput`, or `Input` box with the `MuiOTPFieldInput-root` class. The native character input inside it has the `MuiOTPFieldInput-input` class and the data attributes.
This simplified HTML shows a four-digit PIN with an `OTPFieldSeparator` between two pairs of outlined inputs.

```html
<div class="MuiOTPField-root">
  <label class="MuiOTPField-label" id="pin-label" for="pin">PIN</label>
  <div
    class="MuiOTPField-group"
    role="group"
    aria-labelledby="pin-label"
    aria-describedby="pin-helper-text"
  >
    <div class="MuiOTPFieldInput-root MuiOutlinedInput-root">
      <input class="MuiOTPFieldInput-input" id="pin" aria-labelledby="pin-label" />
    </div>
    <div class="MuiOTPFieldInput-root MuiOutlinedInput-root">
      <input
        class="MuiOTPFieldInput-input"
        id="pin-2"
        aria-label="Character 2 of 4"
      />
    </div>
    <div class="MuiOTPFieldSeparator-root" aria-hidden="true">-</div>
    <div class="MuiOTPFieldInput-root MuiOutlinedInput-root">
      <input
        class="MuiOTPFieldInput-input"
        id="pin-3"
        aria-label="Character 3 of 4"
      />
    </div>
    <div class="MuiOTPFieldInput-root MuiOutlinedInput-root">
      <input
        class="MuiOTPFieldInput-input"
        id="pin-4"
        aria-label="Character 4 of 4"
      />
    </div>
  </div>
  <p class="MuiOTPField-formHelperText" id="pin-helper-text">
    Enter all four digits.
  </p>
</div>
```

A visually hidden text input follows the root as a sibling. It holds the full code for native form validation and submission.

## Accessibility

### Labels and descriptions

Give the field a visible `label`. It names both the group and the first input, and clicking it focuses that input. For a field without a visible label, set `aria-label`, or `aria-labelledby` to point to an element that names it:

```jsx
<OTPField aria-label="Verification code" />
```

The field generates the input IDs and links the label to the first one. To choose the IDs, set `id` on `OTPField`. For example, `id="pin"` gives the first two inputs the IDs `pin` and `pin-2`. Each `OTPFieldInput` ignores an `id` passed directly to it.

The helper text describes the group and each character input. Set `aria-describedby` on the field to add another description, which is read after the helper text.
If you customize the label or helper text, set its ID through `slotProps.label.id` or `slotProps.formHelperText.id` and forward the supplied attributes.

Subsequent inputs have positional labels, such as "Character 2 of 6". The [theme locale](/material-ui/guides/localization/#locale-text) supplies the translations.
Use `getAriaLabel(position, length)` to customize these labels. Positions start at one. To name a single input after the first, pass `aria-label` to that `OTPFieldInput`. To change the labels across your app, set `components.MuiOTPField.defaultProps.getAriaLabel`.

### Keyboard and focus

The field is one tab stop. Typing advances focus, and pasting fills consecutive inputs from the current position.
Use the left and right arrow keys to move in the visual direction, <kbd class="key">Home</kbd> to reach the first character, and <kbd class="key">End</kbd> to reach the first empty input or the last input when the code is complete.
Press <kbd class="key">Tab</kbd> or <kbd class="key">Shift</kbd>+<kbd class="key">Tab</kbd> to leave the field.
The `onFocus` and `onBlur` callbacks on `OTPField` run when focus enters and leaves the field, not when it moves between characters. To handle focus on each character, pass them to `OTPFieldInput`.

If the code should read left to right in a right-to-left form, set `dir` on the group so arrow-key navigation follows the displayed order.

```jsx
<OTPField label="Verification code" slotProps={{ group: { dir: 'ltr' } }} />
```
