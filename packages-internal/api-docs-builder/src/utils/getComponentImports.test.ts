import path from 'path';
import { describe, expect, it } from 'vitest';
import type { TypeScriptProject } from './createTypeScriptProject';
import getComponentImports from './getComponentImports';

function createProject({
  rootExports = ['Button'],
  packageName = 'material',
}: {
  rootExports?: string[];
  packageName?: string;
} = {}) {
  return {
    rootPath: path.join(process.cwd(), `packages/mui-${packageName}`),
    exports: Object.fromEntries(rootExports.map((name) => [name, {}])),
  } as TypeScriptProject;
}

function getFilename(project: TypeScriptProject, componentPath: string) {
  return path.join(project.rootPath, 'src', componentPath);
}

describe('getComponentImports', () => {
  it('preserves subpath and barrel imports for a package-root export', () => {
    const project = createProject();

    expect(
      getComponentImports('Button', getFilename(project, 'Button/Button.js'), project),
    ).to.deep.equal([
      "import Button from '@mui/material/Button';",
      "import { Button } from '@mui/material';",
    ]);
  });

  it('preserves aliases for unstable barrel exports', () => {
    const project = createProject({ rootExports: ['Unstable_Preview'] });

    expect(
      getComponentImports('Preview', getFilename(project, 'Unstable_Preview/Preview.tsx'), project),
    ).to.deep.equal([
      "import Preview from '@mui/material/Unstable_Preview';",
      "import { Unstable_Preview as Preview } from '@mui/material';",
    ]);
  });

  it('only includes the subpath for a component not exported from the package root', () => {
    const project = createProject({ rootExports: [] });

    expect(
      getComponentImports('Preview', getFilename(project, 'Unstable_Preview/Preview.tsx'), project),
    ).to.deep.equal(["import Preview from '@mui/material/Unstable_Preview';"]);
  });

  it('keeps the local import name independent of export and subpath names', () => {
    const project = createProject({ rootExports: ['Unstable_Preview'] });

    expect(
      getComponentImports(
        'Preview',
        getFilename(project, 'Unstable_Preview/Preview.tsx'),
        project,
        'Example',
      ),
    ).to.deep.equal([
      "import Example from '@mui/material/Unstable_Preview';",
      "import { Unstable_Preview as Example } from '@mui/material';",
    ]);
  });

  it('preserves named subpath imports for Base UI', () => {
    const project = createProject({ packageName: 'base' });

    expect(
      getComponentImports('Button', getFilename(project, 'Button/Button.tsx'), project),
    ).to.deep.equal([
      "import { Button } from '@mui/base/Button';",
      "import { Button } from '@mui/base';",
    ]);
  });

  it('runs in linear time for paths with many package segments and no src directory', () => {
    const project = createProject();
    const filename = `${'/packages/mui-a'.repeat(10000)}/Button.tsx`;

    const start = performance.now();
    getComponentImports('Button', filename, project);
    expect(performance.now() - start).to.be.lessThan(500);
  });
});
