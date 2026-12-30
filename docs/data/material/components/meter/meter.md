---
productId: material-ui
title: React Meter component
components: Meter
githubLabel: 'scope: meter'
waiAria: https://www.w3.org/WAI/ARIA/apg/patterns/meter/
githubSource: packages/mui-material/src/Meter
---

# Meter

<p class="description">Meters show a value within a known range, such as storage used or battery level.</p>

Use a Meter for a measurement that has a minimum and a maximum.
For a task that moves toward completion, such as a file upload, use [Progress](/material-ui/react-progress/) instead.
If the value has no meaningful maximum, such as a number of followers, display it as text.

The Meter is built on top of the [Base UI Meter](https://base-ui.com/react/components/meter).

{{"component": "@mui/internal-core-docs/ComponentLinkHeader"}}

## Basic Meter

Use the `value` prop to set how much of the bar is filled, and the `label` prop to describe what it measures.
Use the `showValue` prop to display the value next to the label.

{{"component": "file://./demos/basic/index.ts"}}

## Minimum and maximum values

Use the `min` and `max` props to set the range.
The default range is `0` to `100`.
The Meter clamps values that are out of range.

By default, the value is displayed as a percentage of the range.
In this demo, a `value` of `18` with a `max` of `24` is displayed as `75%`.

{{"component": "file://./demos/range/index.ts"}}

## Formatting and localization

Use the `format` prop to display a currency, a unit, or a specific number of decimal places instead of a percentage.
It accepts the same options as [`Intl.NumberFormat`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat#options).

By default, the Meter formats values with the browser's locale.
Use the `locale` prop to set a specific one.

{{"component": "file://./demos/format/index.ts"}}

:::warning
Don't set `format={{ style: 'percent' }}` with the default range.
A `value` of `62` is displayed as `6,200%`, because `Intl.NumberFormat` multiplies percentages by 100.
To change how the percentage is formatted, use a range of 0 to 1, such as `value={0.625}` and `max={1}`.
:::

## Custom value text

Use the following props to customize the text of the value:

- `renderValue`: returns the text displayed next to the label.
- `getAriaValueText`: returns the text that screen readers announce.

Both callbacks receive the formatted value and the original `value`.
Each one changes only its own text.
In this demo, the displayed text is short, while screen readers announce a full phrase.

{{"component": "file://./demos/value-text/index.ts"}}

## Color

Use the `color` prop to change the color of the bar.
The default is `primary`.
Use `inherit` to give the bar, the label, and the value the color of the surrounding text.

The Meter doesn't have thresholds, but you can compute the color from the value.
In this demo, the color depends on the battery level of each device.

{{"component": "file://./demos/color/index.ts"}}

Some people can't tell the colors apart, so also display the value or explain the status in text.

## Customization

Here are some examples of customizing the component.
You can learn more about this in the [overrides documentation page](/material-ui/customization/how-to-customize/).

### Rendering custom elements

Use the `render` prop to change the root element while keeping its styles and accessibility attributes.
You can also use `render` in `slotProps` to change the element of an individual slot.
Both accept an element or a callback:

```jsx
<Meter
  label="Storage used"
  value={62}
  render={<Paper variant="outlined" sx={{ p: 2 }} />}
  slotProps={{
    label: { render: (props) => <div {...props} /> },
  }}
/>
```

Unlike most Material UI components, the Meter doesn't support the `component` prop.
With `render`, you set the props of the custom element on the element itself, so they don't mix with the props of the Meter.

When you use `render`, keep the following in mind:

- If you pass a callback, it receives the props of the slot. Spread them onto your element to keep its styles, content, and accessibility attributes.
- If you render a custom component, forward its ref to the DOM element.

### Replacing slots

Use the `slots` prop to replace a component entirely.
A replacement takes precedence over `render` for the same slot.
See the [Meter API](/material-ui/api/meter/#slots) for the full list of slots.

Spread the props that your component receives onto its element, except `ownerState`, which contains the props of the Meter.
For example, the `style` prop of the `indicator` slot sets how much of the bar is filled, and the `id` of the `label` slot names the Meter.

### Theme overrides

Use the `MuiMeter` key in the theme to customize every Meter in your app.
This demo uses `defaultProps` to display the value, and `styleOverrides` to make the bar thicker and round its corners.

{{"component": "file://./demos/theme/index.ts"}}

To add a custom color, such as `brand`, [add it to the theme palette](/material-ui/customization/palette/#custom-colors).
If you use TypeScript, also add the color to the `MeterPropsColorOverrides` interface.

## Anatomy

The Meter is composed of a root `<div>` that contains an optional label, an optional value, and a track.
The track represents the whole range, and the indicator inside it fills it up to the value.

```html
<div
  class="MuiMeter-root"
  role="meter"
  aria-labelledby="storage-label"
  aria-valuemin="0"
  aria-valuemax="100"
  aria-valuenow="62"
  aria-valuetext="62%"
>
  <span class="MuiMeter-label" id="storage-label" role="presentation">
    Storage used
  </span>
  <span class="MuiMeter-value" aria-hidden="true">62%</span>
  <div class="MuiMeter-track">
    <div class="MuiMeter-indicator" style="width: 62%"></div>
  </div>
  <!-- Visually hidden. NVDA needs this text to announce the name of the meter. -->
  <span role="presentation">x</span>
</div>
```

## Accessibility

The component handles most of the work necessary to make it accessible.
However, you need to make sure that:

- The Meter has a label.
  Use the `label` prop to add a visible one.
  The Meter links the label to the root element, and generates an `id` for the label if you don't provide one.
- A Meter without a visible label has an accessible name.
  Use the `aria-label` prop, or `aria-labelledby` to point to an element that names it:

  ```jsx
  <Meter aria-label="Storage used" value={62} />
  ```

- The text matches the language of the page.
  Use the `locale` prop for the formatted value, and translate the text that `renderValue` and `getAriaValueText` return.

:::info
JAWS announces the value of a meter, but not its name.
This is a [known issue in JAWS](https://github.com/FreedomScientific/standards-support/issues/419).
:::
