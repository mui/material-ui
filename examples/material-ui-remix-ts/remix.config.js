/** @type {import('@remix-run/dev').AppConfig} */
module.exports = {
  appDirectory: 'app',
  browserBuildDirectory: 'public/build',
  publicPath: '/build/',
  serverBuildDirectory: 'build',
  devServerPort: 8002,
  // TODO [https://github.com/mui/material-ui/issues/30671]: remove this, the default is esm
  serverModuleFormat: 'cjs',
};
