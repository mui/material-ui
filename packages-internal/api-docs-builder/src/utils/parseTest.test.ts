import fs from 'fs';
import os from 'os';
import path from 'path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import parseTest from './parseTest';

describe('parseTest', () => {
  let directory: string;

  beforeEach(() => {
    directory = fs.mkdtempSync(path.join(os.tmpdir(), 'mui-parse-test-'));
  });

  afterEach(() => {
    fs.rmSync(directory, { recursive: true, force: true });
  });

  function writeComponentTest(source: string, testFilename = 'Fixture.test.tsx') {
    const componentFilename = path.join(directory, 'Fixture.tsx');
    fs.writeFileSync(componentFilename, '');
    fs.writeFileSync(path.join(directory, testFilename), source);
    return componentFilename;
  }

  it('returns null when no matching test file exists', async () => {
    const componentFilename = path.join(directory, 'Fixture.tsx');
    fs.writeFileSync(componentFilename, '');

    expect(await parseTest(componentFilename)).to.equal(null);
  });

  it('returns default empty result when test file has no describeConformance call', async () => {
    const componentFilename = writeComponentTest(`
      describe('<Fixture />', () => {
        it('renders', () => {});
      });
    `);

    expect(await parseTest(componentFilename)).to.deep.equal({
      forwardsRefTo: undefined,
      inheritComponent: undefined,
      spread: undefined,
      themeDefaultProps: null,
    });
  });

  describe('standard describeConformance options', () => {
    it('extracts window refInstanceof and component inheritComponent', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          refInstanceof: window.HTMLDivElement,
          inheritComponent: Paper,
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: 'HTMLDivElement',
        inheritComponent: 'Paper',
        spread: true,
        themeDefaultProps: true,
      });
    });

    it('extracts React member refInstanceof and ignores HTML tag string inheritComponent', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          refInstanceof: React.Component,
          inheritComponent: 'div',
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: 'React.Component',
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: true,
      });
    });

    it('extracts global identifier refInstanceof and treats undefined inheritComponent as undefined', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          refInstanceof: Object,
          inheritComponent: undefined,
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: 'Object',
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: true,
      });
    });

    it('treats refInstanceof: undefined as undefined', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          refInstanceof: undefined,
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: true,
      });
    });
  });

  describe('skip option', () => {
    it('marks spread false when propsSpread is skipped', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          skip: ['propsSpread'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: true,
      });
    });

    it('marks themeDefaultProps false when themeDefaultProps is skipped', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          skip: ['themeDefaultProps'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: false,
      });
    });

    it('treats empty skip array and undefined skip as skipping nothing', async () => {
      const emptySkipComponent = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          skip: [],
        }));
      `);

      expect(await parseTest(emptySkipComponent)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: true,
      });

      const undefinedSkipComponent = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          skip: undefined,
        }));
      `);

      expect(await parseTest(undefinedSkipComponent)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: true,
      });
    });

    it('preserves forwardsRefTo when refForwarding is skipped', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          refInstanceof: window.HTMLDivElement,
          skip: ['refForwarding'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: 'HTMLDivElement',
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: true,
      });
    });
  });

  describe('only option', () => {
    it('sets spread false and themeDefaultProps true when only includes themeDefaultProps', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          only: ['themeDefaultProps'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: true,
      });
    });

    it('sets spread true and themeDefaultProps false when only includes propsSpread', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          only: ['propsSpread'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: false,
      });
    });

    it('preserves forwardsRefTo and sets spread and themeDefaultProps false when only includes refForwarding', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          refInstanceof: window.HTMLSelectElement,
          only: ['refForwarding'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: 'HTMLSelectElement',
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: false,
      });
    });

    it('sets spread and themeDefaultProps false when only is empty', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          only: [],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: false,
      });
    });

    it('treats only: undefined as omitted', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          only: undefined,
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: true,
      });
    });
  });

  describe('combining only and skip options', () => {
    it('lets skip override overlapping entries in only', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          only: ['themeDefaultProps', 'propsSpread'],
          skip: ['propsSpread'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: true,
      });
    });

    it('disables a test when it appears in both only and skip', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          only: ['themeDefaultProps'],
          skip: ['themeDefaultProps'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: false,
      });
    });

    it('keeps non-skipped entries from only enabled', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          only: ['propsSpread'],
          skip: ['componentProp'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: false,
      });
    });
  });

  describe('describeConformanceUnstyled', () => {
    it('keeps themeDefaultProps undefined while respecting only and skip for spread', async () => {
      const defaultUnstyled = writeComponentTest(`
        describeConformanceUnstyled(<Fixture />, () => ({
          refInstanceof: window.HTMLDivElement,
        }));
      `);
      expect(await parseTest(defaultUnstyled)).to.deep.equal({
        forwardsRefTo: 'HTMLDivElement',
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: undefined,
      });

      const onlySpread = writeComponentTest(`
        describeConformanceUnstyled(<Fixture />, () => ({
          only: ['propsSpread'],
        }));
      `);
      expect(await parseTest(onlySpread)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: undefined,
      });

      const onlyThemeDefaultProps = writeComponentTest(`
        describeConformanceUnstyled(<Fixture />, () => ({
          only: ['themeDefaultProps'],
        }));
      `);
      expect(await parseTest(onlyThemeDefaultProps)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: undefined,
      });

      const onlyRefForwarding = writeComponentTest(`
        describeConformanceUnstyled(<Fixture />, () => ({
          only: ['refForwarding'],
        }));
      `);
      expect(await parseTest(onlyRefForwarding)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: undefined,
      });

      const skipSpread = writeComponentTest(`
        describeConformanceUnstyled(<Fixture />, () => ({
          skip: ['propsSpread'],
        }));
      `);
      expect(await parseTest(skipSpread)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: undefined,
      });
    });
  });

  describe('multiple describeConformance calls in the same file', () => {
    it('aggregates a full conformance call followed by a slot-only call', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          refInstanceof: window.HTMLDivElement,
          inheritComponent: FormControl,
          skip: ['componentProp'],
        }));

        describeConformance(<Fixture />, () => ({
          only: ['slotsProp', 'slotPropsProp'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: 'HTMLDivElement',
        inheritComponent: 'FormControl',
        spread: true,
        themeDefaultProps: true,
      });
    });

    it('aggregates a slot-only call followed by a full conformance call identically', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          only: ['slotsProp', 'slotPropsProp'],
        }));

        describeConformance(<Fixture />, () => ({
          refInstanceof: window.HTMLDivElement,
          inheritComponent: FormControl,
          skip: ['componentProp'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: 'HTMLDivElement',
        inheritComponent: 'FormControl',
        spread: true,
        themeDefaultProps: true,
      });
    });

    it('aggregates split only calls across separate descriptors', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          only: ['propsSpread'],
        }));

        describeConformance(<Fixture />, () => ({
          only: ['themeDefaultProps'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: true,
      });
    });

    it('returns false for spread and themeDefaultProps when none of the restricted calls include them', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          only: ['slotsProp'],
        }));

        describeConformance(<Fixture />, () => ({
          only: ['slotPropsProp'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: false,
      });
    });

    it('sets themeDefaultProps true when combining describeConformanceUnstyled with describeConformance only themeDefaultProps', async () => {
      const componentFilename = writeComponentTest(`
        describeConformanceUnstyled(<Fixture />, () => ({
          refInstanceof: window.HTMLDivElement,
        }));

        describeConformance(<Fixture />, () => ({
          only: ['themeDefaultProps'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: 'HTMLDivElement',
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: true,
      });
    });
  });

  describe('TypeScript AST wrappers', () => {
    it('unwraps TSAsExpression for only', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          only: ['themeDefaultProps'] as const,
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: true,
      });
    });

    it('unwraps TSSatisfiesExpression for only', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          only: ['propsSpread'] satisfies string[],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: false,
      });
    });

    it('unwraps TSAsExpression for skip', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          skip: ['propsSpread'] as const,
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: true,
      });
    });

    it('unwraps TSTypeAssertion and TSNonNullExpression in .test.ts files', async () => {
      const componentFilename = writeComponentTest(
        `
        describeConformance(element, () => ({
          only: <const>['themeDefaultProps'],
          skip: ([] as string[])!,
        }));
      `,
        'Fixture.test.ts',
      );

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: true,
      });
    });
  });

  describe('property key forms', () => {
    it('supports string literal property keys for only and skip', async () => {
      const onlyComponent = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          'only': ['themeDefaultProps'],
        }));
      `);
      expect(await parseTest(onlyComponent)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: true,
      });

      const skipComponent = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          'skip': ['propsSpread'],
        }));
      `);
      expect(await parseTest(skipComponent)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: false,
        themeDefaultProps: true,
      });
    });

    it('safely ignores computed property keys', async () => {
      const componentFilename = writeComponentTest(`
        describeConformance(<Fixture />, () => ({
          [skip]: ['propsSpread'],
          [only]: ['themeDefaultProps'],
        }));
      `);

      expect(await parseTest(componentFilename)).to.deep.equal({
        forwardsRefTo: undefined,
        inheritComponent: undefined,
        spread: true,
        themeDefaultProps: true,
      });
    });
  });

  describe('invalid AST shapes', () => {
    [
      { label: 'non-array string literal for only', option: "only: 'themeDefaultProps'" },
      { label: 'non-array identifier for only', option: 'only: myOnly' },
      { label: 'non-array string literal for skip', option: "skip: 'propsSpread'" },
      { label: 'non-array identifier for skip', option: 'skip: mySkip' },
      { label: 'identifier element in only', option: 'only: [testName]' },
      { label: 'spread element in only', option: 'only: [...base]' },
      { label: 'sparse array in only', option: "only: [, 'themeDefaultProps']" },
      { label: 'identifier element in skip', option: 'skip: [testName]' },
      { label: 'spread element in skip', option: 'skip: [...base]' },
      { label: 'sparse array in skip', option: "skip: [, 'propsSpread']" },
    ].forEach(({ label, option }) => {
      it(`throws TypeError for ${label}`, async () => {
        const componentFilename = writeComponentTest(`
          describeConformance(<Fixture />, () => ({
            ${option},
          }));
        `);

        await expect(parseTest(componentFilename)).rejects.toThrow(TypeError);
      });
    });
  });
});
