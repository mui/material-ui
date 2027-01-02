# Registration

Repeat these for every exported part.

## Shared code

Check each row on the base branch before building. When a piece is missing, copy it from the source without changes, so that whichever PR lands second only deletes its copy. List the copies in the PR description.

| Piece                                                                                                     | Source              | Needed when                                |
| :-------------------------------------------------------------------------------------------------------- | :------------------ | :----------------------------------------- |
| `@base-ui/react` in `packages/mui-material/package.json`, and the `docs` catalog in `pnpm-workspace.yaml` | #50240              | Always. Use the same version in both.      |
| `vitest.shared.mts`: inline `@base-ui/react` and `@base-ui/utils` on React 17                             | #50240              | Always                                     |
| `src/internal/RenderElement.tsx`, `src/internal/unwrapRenderElement.ts`, and their tests                  | #50240              | Always                                     |
| `docs/data/material/components/menubar/demos/Menubar.tsx` re-exports `Menu.RadioGroup` directly           | #50240              | When the bump reaches Base UI 1.10         |
| The `es2020.intl` note under TypeScript in `supported-platforms.md`                                       | #50240              | `index.ts` has the `es2020.intl` reference |
| `ComponentsOwnerStateList` in `styles/props.ts`, `overrides.ts`, `variants.ts`, and `index.d.ts`          | #50240              | `ownerState` has fields that aren't props  |
| `WithCancellableEvents` in `src/utils/types.ts`                                                           | #50240              | A slot merges handlers with Base UI's      |
| `src/internal/getNativeButton.ts`, `suppressButtonBaseKeyboardActivation.ts`, and their tests             | #50240              | A slot renders through `ButtonBase`        |
| `defaultMuiPrevented` in `useButtonBase.ts`                                                               | Already on `master` | A slot renders through `ButtonBase`        |

```bash
git fetch upstream pull/50240/head
git show FETCH_HEAD:packages/mui-material/src/internal/RenderElement.tsx > packages/mui-material/src/internal/RenderElement.tsx
```

Meter added the next three helpers. NumberField and OTPField still carry their own copies of the first and the last, and don't log the error yet. Create the helpers if they don't exist:

```ts
// src/utils/omitComponentFromSlotProps.ts (same purpose as in #49684, plus the component name)
import resolveComponentProps from '@mui/utils/resolveComponentProps';
import warnUnsupportedComponentProp from './warnUnsupportedComponentProp';

/**
 * Drops `component` from every `slotProps` entry. Components built on Base UI customize the
 * element with `render`, but `useSlot` still honors a `component` passed from JavaScript.
 * In development, `componentName` tells which component logs the error about it.
 */
export default function omitComponentFromSlotProps<SlotProps extends object>(
  slotProps: SlotProps | undefined,
  componentName: string,
): SlotProps | undefined {
  return (
    slotProps &&
    (Object.fromEntries(
      Object.entries(slotProps).map(([name, slotProp]) => [
        name,
        (ownerState: object) => {
          const props = resolveComponentProps(slotProp, ownerState);
          warnUnsupportedComponentProp(componentName, props, name);
          return { ...props, component: undefined };
        },
      ]),
    ) as SlotProps)
  );
}
```

```ts
// src/utils/warnUnsupportedComponentProp.ts
const loggedMessages = /* @__PURE__ */ new Set<string>();

// Exported for the tests, because each message is logged only once.
export function resetWarningFlags() {
  loggedMessages.clear();
}

/**
 * Logs an error in development when `props` contains `component`. Components built on Base UI
 * customize the element with `render`. Their types reject `component`, but JavaScript can pass it.
 *
 * `props` are the props of the component, or of one of its slots when `slotName` is set.
 */
export default function warnUnsupportedComponentProp(
  componentName: string,
  props: object | undefined,
  slotName?: string,
) {
  if (process.env.NODE_ENV !== 'production') {
    if (!props || !('component' in props) || props.component == null) {
      return;
    }
    const path = slotName ? `slotProps.${slotName}.` : '';
    // The root slot takes `render` from the component itself.
    const renderPath = slotName === 'root' ? '' : path;
    const message =
      `MUI: ${componentName} doesn't support the \`${path}component\` prop. ` +
      `Use the \`${renderPath}render\` prop instead.`;
    if (!loggedMessages.has(message)) {
      loggedMessages.add(message);
      console.error(message);
    }
  }
}
```

```ts
// src/internal/isRenderableNode.ts (NumberField/utils/isRenderableNode.ts, `hasContent` in OTPFieldLayout.tsx)
import type * as React from 'react';

/** Whether React renders something for the node. `0` counts, an empty string and booleans don't. */
export default function isRenderableNode(node: React.ReactNode) {
  return node != null && typeof node !== 'boolean' && node !== '';
}
```

## Classes

`<name>Classes.ts` with `<Name>Classes`, `<Name>ClassKey`, `get<Name>UtilityClass`, and the generated object. Add one key per slot and one per live state. Each key has a `/** Styles applied to … */` comment, which becomes the API page.

## Exports and theme

| File                                           | Add                                                                                                     |
| :--------------------------------------------- | :------------------------------------------------------------------------------------------------------ |
| `packages/mui-material/package.json` `exports` | `"./<Name>": "./src/<Name>/index.ts"`                                                                   |
| `src/index.js` and `src/index.d.ts`            | `export { default as <Name> } from './<Name>';` and `export * from './<Name>';`                         |
| `src/styles/components.ts`                     | `Mui<Name>` with `defaultProps`, `styleOverrides`, and `variants`                                       |
| `src/styles/props.ts`                          | `Mui<Name>` in `ComponentsPropsList`, and in `ComponentsOwnerStateList` when it has live state          |
| `src/styles/overrides.ts`                      | `Mui<Name>: <Name>ClassKey`. Use `Exclude<…>` for keys with no styled slot (`htmlInput`) and for states |

Keep each list in alphabetical order. The `exports` entry is required because the `./*` wildcard only finds `index.js`.

## Theme enhancers

| File                       | Add an entry when                                                                                                  | Test                              |
| :------------------------- | :----------------------------------------------------------------------------------------------------------------- | :-------------------------------- |
| `styles/enhanceDensity.ts` | The component has a height, a touch target, an icon, or a gap that follows density. Skip values that stay the same | `styles/densityContract.test.tsx` |

Don't add to `styles/enhanceHighContrast.ts`. High contrast styles go in the component: see [implementation.md, Styles](implementation.md#styles).

## Locales

For each text prop:

- `src/locale/utils/LocaleTextApi.ts`: `Pick<ComponentsPropsList['Mui<Name>'], '<prop>'>`.
- Every file in `src/locale/`. `enUS.ts` has the default as a comment.
- `src/locale/locale.test.tsx`: a test that fails when a locale lacks the prop.
- Use the locale's `formatNumber` helper for numbers. Tell the user that native speakers need to review the translations.

## Docs links

List the Material UI components that the new one renders under `components:` in the page's front matter. `pnpm docs:api` then adds the page to their demo lists.
