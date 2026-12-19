import { mergeConfig } from 'vitest/config';
import sharedConfig from '../vitest.shared.mts';

export default mergeConfig(await sharedConfig(import.meta.url, { jsdom: true }), {
  // Vite transforms a module before applying `vi.mock`, and can't parse Markdown as JavaScript.
  assetsInclude: ['**/*.md'],
});
