import type { Config } from 'react-docgen';

/**
 * Keeps `react-docgen` from loading the Babel config of the repository that runs the builder.
 */
const docgenBabelOptions: Config['babelOptions'] = {
  babelrc: false,
  configFile: false,
  parserOpts: {
    plugins: ['jsx', 'typescript'],
  },
};

export default docgenBabelOptions;
