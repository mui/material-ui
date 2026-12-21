import { mergeConfig } from 'vitest/config';
import sharedConfig, { REACT_MAJOR } from '../vitest.shared.mts';

export default mergeConfig(await sharedConfig(import.meta.url, { jsdom: true }), {
  // Vite transforms a module before applying `vi.mock`, and can't parse Markdown as JavaScript.
  assetsInclude: ['**/*.md'],
  test: {
    // TopLayoutCareers imports the React 19 docs stack.
    exclude: REACT_MAJOR < 19 ? ['src/modules/components/TopLayoutCareers.test.js'] : [],
  },
});
