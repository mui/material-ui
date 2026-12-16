import * as fs from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import parseTest from './parseTest';

describe('parseTest', () => {
  let directory: string;

  beforeEach(async () => {
    directory = await fs.mkdtemp(path.join(os.tmpdir(), 'parse-test-'));
  });

  afterEach(async () => {
    await fs.rm(directory, { recursive: true });
  });

  async function parse(testFilename: string, source: string) {
    await fs.writeFile(path.join(directory, testFilename), source);
    return parseTest(path.join(directory, 'Button.js'));
  }

  it('reads the conformance options from a JavaScript test with JSX', async () => {
    const result = await parse(
      'Button.test.js',
      `describeConformance(<Button>Conformance?</Button>, () => ({
        inheritComponent: ButtonBase,
        refInstanceof: window.HTMLButtonElement,
        skip: ['propsSpread'],
      }));`,
    );

    expect(result).to.deep.equal({
      forwardsRefTo: 'HTMLButtonElement',
      inheritComponent: 'ButtonBase',
      spread: false,
      themeDefaultProps: true,
    });
  });

  it('reads the conformance options from a TypeScript test with JSX', async () => {
    const result = await parse(
      'Button.test.tsx',
      `const props: ButtonProps = {};
      describeConformance(<Button<'a'> {...props} />, () => ({
        inheritComponent: ButtonBase,
        refInstanceof: window.HTMLAnchorElement,
        skip: ['themeDefaultProps'],
      }));`,
    );

    expect(result).to.deep.equal({
      forwardsRefTo: 'HTMLAnchorElement',
      inheritComponent: 'ButtonBase',
      spread: true,
      themeDefaultProps: false,
    });
  });

  it('reads the conformance options from a TypeScript test with angle bracket assertions', async () => {
    const result = await parse(
      'Button.test.ts',
      `const element = <ReactElement>createElement(Button);
      describeConformance(element, () => ({
        inheritComponent: ButtonBase,
        refInstanceof: window.HTMLButtonElement,
      }));`,
    );

    expect(result).to.deep.equal({
      forwardsRefTo: 'HTMLButtonElement',
      inheritComponent: 'ButtonBase',
      spread: true,
      themeDefaultProps: true,
    });
  });
});
