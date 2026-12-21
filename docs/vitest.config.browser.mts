import { mergeConfig } from 'vitest/config';
import sharedConfig, { REACT_MAJOR } from '../vitest.shared.mts';

export default mergeConfig(await sharedConfig(import.meta.url), {
  test: {
    // The docs require React 19.
    exclude: REACT_MAJOR < 19 ? ['**'] : ['scripts/syncCareers.test.mts'],
  },
});
