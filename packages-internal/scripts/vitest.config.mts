import { mergeConfig } from 'vitest/config';
import sharedConfig, { REACT_MAJOR } from '../../vitest.shared.mts';

export default mergeConfig(await sharedConfig(import.meta.url), {
  test: {
    // `generate-llms-txt` uses docs-infra, which requires React 19.
    exclude: REACT_MAJOR < 19 ? ['generate-llms-txt/**'] : [],
  },
});
