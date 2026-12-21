import { mergeConfig } from 'vitest/config';
import sharedConfig, { REACT_MAJOR } from '../../vitest.shared.mts';

export default mergeConfig(await sharedConfig(import.meta.url, { enableScrollbars: true }), {
  optimizeDeps: {
    include: ['@mui/internal-docs-infra/useCode'],
  },
  test: {
    // @mui/internal-core-docs requires React 19. DemoContent.client runs in its own browser project.
    exclude: REACT_MAJOR < 19 ? ['**'] : ['**/DemoContent.client.test.tsx'],
  },
});
