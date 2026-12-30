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
