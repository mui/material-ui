import { mergeConfig } from 'vitest/config';
import sharedConfig, { REACT_MAJOR } from '../vitest.shared.mts';

export default mergeConfig(await sharedConfig(import.meta.url, { jsdom: true }), {
  // Vite transforms a module before applying `vi.mock`, and can't parse Markdown as JavaScript.
  assetsInclude: ['**/*.md'],
  test: {
    // The docs require React 19.
    exclude: REACT_MAJOR < 19 ? ['**'] : [],
  },
});
