# Tests

A test earns its place when it fails for a bug that no other test catches.

## What conformance already covers

`describeConformance` tests the following. Don't write any of it again:

- the root class, `className` merging, spreading props to the root, and the ref
- `slots.<slot>` with a component and with an element
- `slotProps.<slot>` as an object and as a callback, and class merging on each slot
- theme `defaultProps`, `styleOverrides`, `variants`, and a custom palette

```tsx
describeConformance(<TaskBar value={40} label="Upload" />, () => ({
  classes,
  render,
  muiName: 'MuiTaskBar',
  refInstanceof: window.HTMLDivElement,
  testVariantProps: { color: 'secondary' },
  skip: ['componentProp'],
  slots: {
    root: { expectedClassName: classes.root },
    label: { expectedClassName: classes.label },
    track: { expectedClassName: classes.track },
  },
}));
```

- Render the element with every optional slot visible, and list every slot.
- `skip: ['componentProp']` is the only skip that needs no explanation. Any other skip has a comment.
- `inheritComponent: FormControl` when the root is a Material UI component. `testWithElement: null` when a host element can't stand in for a slot. `testDeepOverrides` covers slots that `slots` doesn't expose.
- Every exported part runs its own suite. Without `refInstanceof`, the API page says that the component can't hold a ref.

## What to write

One test, or one `it.each` table, per line. Skip a line that doesn't apply.

| Contract              | Assert                                                                                                                                |
| :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------ |
| `render` keeps styles | With an element on the root and on each inner slot: new tag, slot class, Material UI base class, ref, accessible name                 |
| `render` state        | A callback receives live Base UI state, before and after an interaction                                                               |
| `slots` wins          | With both set, the replacement is in the document **and** gets no `render`, `internalRender`, `as`, or `component`                    |
| `component` ignored   | Passed from JavaScript at the top level, in a `slotProps` object, and in a callback. Each logs its error (`toErrorDev`)               |
| Handler order         | Consumer, Base UI, theme. `preventBaseUIHandler()` stops the behavior. An `undefined` handler doesn't remove Base UI's                |
| Theme input props     | `slotProps.input` from `MuiInputBase` and from each variant's key: its handler runs, and Base UI's attributes win                     |
| Callbacks             | One test maps each interaction to `[value, details.reason]` for every callback                                                        |
| Forwarded props       | One test per group of Base UI props, through their visible effect. This proves the forwarding, not Base UI's logic                    |
| Owned state           | Conflicting `slotProps.root` values lose, and every slot stays in sync                                                                |
| Inherited state       | `disabled` and `invalid` from a Base UI `Field`                                                                                       |
| ID links              | A table of ID sources (`slotProps` object, callback, `render` element, replacement slot), asserting accessible names and descriptions |
| Description order     | Helper text, prop, slot, `Field`                                                                                                      |
| Empty content         | `''`, `null`, `undefined`, `false`, and `true` render nothing and leave no reference. `0` renders                                     |
| Base UI children      | What Base UI adds to `children` (hidden text, hidden inputs) is still in the DOM                                                      |
| Keyboard and focus    | Tab stops, arrow keys in RTL, one activation per key press on a non-native button                                                     |
| Forms                 | The submitted value, `required`, and an external `form`                                                                               |
| Server rendering      | `renderToString`: the name, the formatted value, and the label state                                                                  |

## Rules

- Query by role and accessible name. Use `user.*`, not `fireEvent`. Import from `vitest` and `@mui/internal-test-utils`.
- Test through the Material UI component. Base UI's own behavior is tested in Base UI.
- Write a matrix as a few tests that assert every flag, not one test per combination. In the NumberField review, 16 tests became 3.
- Don't unit test visuals: alignment, sizes, colors, and forced colors go in [Visual](#visual). Keep a computed-style test only for what a screenshot can't show, such as a transition that reduced motion turns off, because the visual suite disables transitions.
- "Was not called" alone passes when nothing renders. Also assert what is rendered.
- Never guard an assertion with `if (element)`.
- Group tests by topic (`accessibility`, `value`, `slots`), as NumberField and OTPField do. A title starts with a verb and makes sense without its group's name: `names the meter from aria-label over the label`, not `comes from aria-label`.
- Tables use objects with a `source` that completes the title (`names the meter from $source`). Keep it under 40 characters, because Vitest cuts longer ones.
- When a test looks odd without its background (hidden text, a browser bug), explain it in a comment with a link to the issue.
- `it.skipIf(isJsdom())` is for what jsdom can't do, such as computed styles and pointer capture. A conditional skip for anything else has a comment.
- Split the file by topic when it passes about 900 lines (`NumberFieldLabels.test.tsx`, `NumberFieldSlots.test.tsx`). Don't move conformance.
- The first Chromium run can fail with "Vite unexpectedly reloaded a test" while a new Base UI entry is optimized. Run it again before you read the result.

## Overlap check

Do this before you call the tests done:

1. List the titles: `grep -nE "^\s*(describe|it)" <Name>*.test.tsx`. Merge titles that describe the same contract.
2. For each test, name the line of source it protects. Two tests with the same answer are one test.
3. Break that line. The test fails, and no unrelated one does. If nothing fails, the test is worthless. Restore the line.
4. In a precedence test, set only the two sources you compare. A third one can hide which of them won.

## Types

`<Name>.spec.tsx`, checked by `pnpm typescript`:

- Valid use: callback parameters, `slotProps` callbacks receiving `ownerState`, and `render` receiving the Base UI state (`expectType`).
- One `@ts-expect-error` per rejected API, with the reason in the comment: `component` on the root, in a slot, and returned from a `slotProps` callback, `color` in a slot, owned props in `slotProps.root`, an unknown color, a Base UI prop that isn't exposed.
- The behavior props match Base UI's (`Pick` compared with `expectType`), so an upstream type change fails here.
- No `data-*` keys in `slotProps`, and no casts to allow them.

Module augmentation (custom `color` and `size`, theme `variants` that read live state) goes in `test/moduleAugmentation/material/<name>CustomProps.spec.tsx` with its `tsconfig.json`. A component with the `es2020.intl` reference also gets a theme-only fixture with `lib: ["es6", "dom"]`, as in `numberFieldThemeOnly`. These fixtures compile against the built package, so run `pnpm typescript:module-augmentation`, which builds first.

## Visual

- Every demo is a screenshot already. Add a fixture in `test/regressions/fixtures/<Name>/` only for a state that no demo shows: empty, large root font, awkward combinations.
- Show `color="inherit"` on a colored background with white text, and with every text slot visible. On the default background, text that doesn't inherit looks correct.
- A focused or edited state goes in `test/regressions/index.test.js`.
- Forced colors: a test in the same file that calls `page.emulateMedia({ forcedColors: 'active' })`, as for `Switch` and `Meter`. Its fixture includes a theme with `modularCssLayers`.
- Run it with `pnpm test:regressions:build`, then `pnpm test:regressions:run -t <Name>`. The run deletes `test/regressions/screenshots/chrome` first, so check for screenshots that someone wants to keep.
- Opt-outs go in `test/regressions/demoMeta.ts`. Don't add `A11Y_RULES`.
