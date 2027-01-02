---
name: material-ui-from-base-ui
description: Build a new Material UI component from its Base UI (`@base-ui/react`) equivalent, following the decisions made on NumberField, OTPField, and Menu v2. Covers API design, slots and slotProps, the `render` prop, merging slot props with Base UI props, types, theme registration, tests, and the docs page. Use when creating, extending, or reviewing a Material UI component that wraps Base UI, or when asked to refresh or reload this context.
---

# Material UI component from Base UI

Base UI owns behavior, state, and ARIA. Material UI owns the look, the theme, and the public API.
A user should not be able to tell the finished component apart from any other Material UI component.

Argument: a component name (`Meter`) to build one, or `refresh` to reload this context and check it against the sources.

## Load the context

Read this file, then the reference for the phase you are in. After a context summary, or when asked to refresh, read them again instead of working from memory.

| Phase                                         | Reference                                                    |
| :-------------------------------------------- | :----------------------------------------------------------- |
| Props, slots, and type declarations           | [references/api-and-types.md](references/api-and-types.md)   |
| Component, slots, merging, `render`, styles   | [references/implementation.md](references/implementation.md) |
| Classes, theme, exports, locales, shared code | [references/registration.md](references/registration.md)     |
| Unit, type, and visual tests                  | [references/tests.md](references/tests.md)                   |
| Docs page and demos                           | [references/docs.md](references/docs.md)                     |

## Sources

These conventions were taken from the commits below on 2026-12-29. All four PRs were open then.

| Source                                                              | Commit       | Use it for                                                                           |
| :------------------------------------------------------------------ | :----------- | :----------------------------------------------------------------------------------- |
| [NumberField #50240](https://github.com/mui/material-ui/pull/50240) | `86498ff3f3` | One component with many slots, `ButtonBase` slots, SSR, shared helpers               |
| [OTPField #50242](https://github.com/mui/material-ui/pull/50242)    | `76754347b9` | A field with public parts, context between parts, ID and ARIA linking                |
| [Menu v2 #48823](https://github.com/mui/material-ui/pull/48823)     | `d33cd17bb5` | Popups, items, triggers                                                              |
| [Team skills #49684](https://github.com/mui/material-ui/pull/49684) | `4fde8bcc7f` | Overlays (`compound-parts.md`), and a list of bugs past builds shipped (`verify.md`) |

Read the real code when a rule here is not enough. It needs no checkout:

```bash
git fetch upstream pull/50240/head && git show FETCH_HEAD:packages/mui-material/src/NumberField/NumberField.tsx
```

To refresh, check whether the sources moved, then update the rules and the commits in this table. If git doesn't know the old commit, the PR was force-pushed: read its comments and its full diff instead.

```bash
git fetch upstream pull/50240/head && git log --oneline 86498ff3f3..FETCH_HEAD
gh api repos/mui/material-ui/pulls/50240/comments --paginate --jq '.[] | "\(.created_at) \(.user.login) \(.path)\n\(.body)\n"'
```

### When sources disagree

Merged code on the base branch wins, then NumberField and OTPField with their latest maintainer reviews, then Menu v2, then #49684. These points are already settled:

| Topic                              | Do this                                                                                        | Not this                                                                           |
| :--------------------------------- | :--------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------- |
| `render` bridge                    | Shared `internal/RenderElement.tsx` with `getRenderElementProps`                               | A `RenderElement` file per component (#49684)                                      |
| Base UI props in the types         | Redeclare each one: `RootProps['min']` plus its own JSDoc                                      | A bare `Pick<…>` that inherits Base UI's wording (#49684)                          |
| Data attributes                    | List them as strings in a docs table                                                           | Re-export the `*DataAttributes` constants (#49684)                                 |
| Live state in theme `variants`     | Add the owner state to `ComponentsOwnerStateList`, so `props: { scrubbing: true }` type-checks | Limit `variants` to props (#49684)                                                 |
| Typing styles that have `variants` | `satisfies Interpolation<StyleProps>` on the object that `memoTheme` returns                   | A new `memoTheme` overload (proposed in review, not adopted)                       |
| High contrast                      | `forced-colors` styles in the component, as in `Slider` and `Badge` (#48320)                   | New entries in `enhanceHighContrast`, an opt-in fix for older components (Menu v2) |
| `component` from JavaScript        | Log an error that points to `render`, with `warnUnsupportedComponentProp`                      | Ignore it silently, as NumberField and OTPField still do at the commits above      |
| `overridesResolver`                | Never set it. Style nested elements and states through selectors in `root`                     | Copy the one in `OTPFieldInputElement`, a special case for its `input` key         |
| Base UI in the docs prose          | One sentence with a link in the intro, and the data attributes section                         | Explaining the component through Base UI                                           |

## API rules

1. **`render`, never `component`.** The root and every public part that renders an element take `render`. Every inner slot takes `slotProps.<slot>.render`. The types reject `component`. A `component` passed from JavaScript is ignored, and logs an error in development.
2. **`render` keeps the Material styles, `slots` replaces them.** When both are set for a slot, `slots` wins and the replacement receives no `render`.
3. **`render` does not apply** to a part that renders no element (a context-only root) or to a transition slot. It is required on a trigger that users place and style themselves.
4. **Behavior props keep Base UI names and signatures**: `onValueChange(value, details)`, `onOpenChange(open, details)`, `min`, `side`. Forward each one by name. A new upstream prop must not reach the types or the DOM by accident.
5. **Presentation props keep Material UI names, values, and defaults**, taken from the closest existing component: `variant`, `size`, `color`, `margin`, `fullWidth`, `label`, `helperText`, `error`, `startAdornment`.
6. **`slots` and `slotProps` reach every styled element.** `slotProps.<slot>` takes an object or a callback that receives the resolved `ownerState`.
7. **`ownerState` is the resolved state**: props with defaults applied, plus Base UI's live flags (`disabled`, `scrubbing`). A `render` callback receives the Base UI state unchanged.
8. **One owner per piece of state.** A prop that several slots depend on (`color`, `disabled`, `size`, `error`) is set on the component only. It is typed `undefined` in `slotProps.root` and applied after the slot props. `color` is `undefined` in every slot that it styles.
9. **One component or several parts?** Default to one component with slots. Export a part only when users repeat, reorder, or place it themselves (`OTPFieldInput`, menu items). An exported part gets its own folder, subpath, theme key, classes, and API page.
10. **Parts are flat PascalCase exports**, with no namespace object. New components have no `Unstable_` prefix. Only a successor to an existing component has one.

## Steps

### 1. Map

Read the Base UI docs and types that ship with the package: `docs/node_modules/@base-ui/react/docs/react/components/<kebab-name>.md` and `docs/node_modules/@base-ui/react/<kebab-name>/**/*.d.ts`. Read the closest existing Material UI component. Check for open PRs and issues about the component, because someone may have started it: `gh pr list -R mui/material-ui --state all --search "<name> in:title"`.

Write two tables and show them before coding:

- **Parts**: every Base UI export, its Material UI slot or part, and what it renders through (`FormControl`, `IconButton`, a new styled `div`), or `not exposed: <reason>`.
- **Props**: every public prop, whether it comes from Base UI, from a Material UI precedent (name the component), or is new, and its default.

Stop and ask only when a choice is a product decision with no precedent in either library. Otherwise choose, and say which precedent you followed.

### 2. Check the foundation

The shared pieces may not be on the base branch yet. Follow [registration.md, Shared code](references/registration.md#shared-code) and copy what is missing byte for byte from the PR that adds it.

### 3. Build

Types first, then the component and its slots, then registration. Write only what the two tables contain.

### 4. Test

Follow [references/tests.md](references/tests.md). Each test fails for a reason that no other test catches.

### 5. Document

Follow [references/docs.md](references/docs.md). Open every demo in a browser.

### 6. Verify

```bash
pnpm proptypes && pnpm docs:api      # keep the generated files
pnpm prettier
pnpm typescript
pnpm test:unit run <Name>            # jsdom and Chromium
pnpm exec eslint --max-warnings 0 --no-warn-ignored <changed files>
pnpm vale docs/data/material/components/<kebab-name>/<kebab-name>.md
```

Then check:

- [ ] Every row of both tables is implemented, or dropped with a reason.
- [ ] `render`, `slots`, `slotProps` as an object, and `slotProps` as a callback work on every slot.
- [ ] No internal prop reaches the DOM: `ownerState`, `internalRender`, `render`, `component`, or an unforwarded Base UI prop.
- [ ] Handlers run in this order: consumer, Base UI, theme. The consumer can cancel with `event.preventBaseUIHandler()`.
- [ ] Labels and descriptions still link when an ID comes from `slotProps` or from a `render` element.
- [ ] The API JSON lists every prop, slot, and class, and `forwardsRefTo` is set.
- [ ] `git status` shows no unrelated or deleted generated files.

Report what you ran and its result, the two tables, and known limitations with their upstream issue links. Say that the component is not enrolled in the accessibility suite: components join it in a separate PR.

## Clean code

- Name a helper only when it is used twice, or when it hides a rule that needs a comment. A shared Base UI helper goes in `src/internal/` with its own test. A helper for one component stays next to it.
- Slots that differ only in name and styles share one adapter driven by a config object (`stepperConfig` in `NumberFieldStepper.tsx`).
- Comments explain why, usually a Base UI or Material UI constraint. They don't restate the code.
- No casts to silence types. A cast that remains has a comment naming the type that is wrong.
- Don't change shared components (`ButtonBase`, `InputBase`, `useSlot`) to make one component work. Split that into its own PR.
- Don't copy Base UI's logic. When a slot callback needs a value that Base UI computes later (`atBound` in the stepper), mirror it in one place, name the source in a comment, and test that both agree.
