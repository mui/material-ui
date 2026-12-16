import { mergeConfig } from 'vitest/config';
// eslint-disable-next-line import/no-relative-packages
import sharedConfig from '../vitest.shared.mts';

export default mergeConfig(await sharedConfig(import.meta.url, { jsdom: true }), {
  // Vite transforms a module before applying `vi.mock`, and can't parse Markdown as JavaScript.
  assetsInclude: ['**/*.md'],
  // `@mui/internal-core-docs` can resolve to another copy of Next.js, which `vi.mock('next/router')` doesn't mock.
  resolve: { dedupe: ['next'] },
});
