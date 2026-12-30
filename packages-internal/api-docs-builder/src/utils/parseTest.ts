import * as path from 'path';
import * as babel from '@babel/core';
import * as fs from 'node:fs/promises';
import glob from 'fast-glob';

function getTestFilesNames(filepath: string) {
  return glob.sync(
    path
      .join(
        path.dirname(filepath),
        `/{tests/,}{*.,}${path.basename(filepath, path.extname(filepath))}.test.{js,ts,tsx}`,
      )
      .replace(/\\/g, '/'),
    { absolute: true },
  );
}

async function parseTestFile(filename: string) {
  const source = await fs.readFile(filename, { encoding: 'utf8' });

  return babel.parseAsync(source, {
    filename,
    babelrc: false,
    configFile: false,
    parserOpts: {
      // JSX syntax makes type assertions and generic arrow functions ambiguous in `.ts` files.
      plugins: filename.endsWith('.ts') ? ['typescript'] : ['jsx', 'typescript'],
    },
  });
}

interface ConformanceDescriptor {
  name: string;
  body: babel.types.ObjectExpression;
}

function findConformanceDescriptors(file: babel.types.File): ConformanceDescriptor[] {
  const { types: t } = babel;

  const descriptors: ConformanceDescriptor[] = [];
  babel.traverse(file, {
    CallExpression(babelPath) {
      const { node: callExpression } = babelPath;
      const { callee } = callExpression;
      if (t.isIdentifier(callee) && callee.name.startsWith('describeConformance')) {
        const [, optionsFactory] = callExpression.arguments;
        if (
          t.isArrowFunctionExpression(optionsFactory) &&
          t.isObjectExpression(optionsFactory.body)
        ) {
          // describeConformance(element, () => options);
          descriptors.push({
            name: callee.name,
            body: optionsFactory.body,
          });
        } else {
          throw new Error(
            `Only an arrow function returning an object expression is supported as the second argument to \`describeConformance\` ` +
              `e.g. \`describeConformance(element, () => ({ someOption: someValue }))\` `,
          );
        }
      }
    },
  });

  return descriptors;
}

function unwrapExpression(node: babel.types.Node): babel.types.Node {
  let current = node;
  while (
    babel.types.isTSAsExpression(current) ||
    babel.types.isTSSatisfiesExpression(current) ||
    babel.types.isTSTypeAssertion(current) ||
    babel.types.isTSNonNullExpression(current)
  ) {
    current = current.expression;
  }
  return current;
}

function getPropertyKey(property: babel.types.ObjectProperty): string | undefined {
  if (property.computed) {
    return undefined;
  }
  if (babel.types.isIdentifier(property.key)) {
    return property.key.name;
  }
  if (babel.types.isStringLiteral(property.key)) {
    return property.key.value;
  }
  return undefined;
}

function getRefInstance(valueNode: babel.types.Node): string | undefined {
  const unwrappedValue = unwrapExpression(valueNode);

  if (babel.types.isIdentifier(unwrappedValue)) {
    return unwrappedValue.name === 'undefined' ? undefined : unwrappedValue.name;
  }

  if (!babel.types.isMemberExpression(unwrappedValue)) {
    throw new Error(
      'Expected a member expression (for example window.HTMLDivElement) or a global identifier (for example Object) in refInstanceof. ' +
        'If the ref will not be resolved use `refInstanceof: undefined`.',
    );
  }

  const { object, property } = unwrappedValue;
  if (!babel.types.isIdentifier(object)) {
    throw new Error(
      `Expected an Identifier as the object of the MemberExpression of refInstanceOf but got '${object.type}'`,
    );
  }
  if (!babel.types.isIdentifier(property)) {
    throw new Error(
      `Expected an Identifier as the property of the MemberExpression of refInstanceOf but got '${property.type}'`,
    );
  }

  switch (object.name) {
    case 'window':
      return property.name;
    case 'React':
      return `React.${property.name}`;
    default:
      throw new Error(`Unrecognized member expression starting with '${object.name}'`);
  }
}

function getInheritComponentName(valueNode: babel.types.Node): string | undefined {
  const unwrappedValue = unwrapExpression(valueNode);
  if (babel.types.isIdentifier(unwrappedValue) && unwrappedValue.name !== 'undefined') {
    return unwrappedValue.name;
  }
  return undefined;
}

function getConformanceTests(
  valueNode: babel.types.Node,
  optionName: 'skip' | 'only',
): string[] | undefined {
  const unwrappedValue = unwrapExpression(valueNode);

  if (babel.types.isIdentifier(unwrappedValue) && unwrappedValue.name === 'undefined') {
    return undefined;
  }

  if (!babel.types.isArrayExpression(unwrappedValue)) {
    throw new TypeError(
      `Unable to determine \`${optionName}\` tests from '${unwrappedValue.type}'. Expected an 'ArrayExpression' i.e. \`${optionName}: ["a", "b"]\`.`,
    );
  }

  return unwrappedValue.elements.map((element) => {
    const unwrappedElement = element ? unwrapExpression(element) : null;
    if (!babel.types.isStringLiteral(unwrappedElement)) {
      throw new TypeError(
        `Unable to determine \`${optionName}\` test from '${unwrappedElement?.type}'. Expected a 'StringLiteral' i.e. \`"a"\`.`,
      );
    }
    return unwrappedElement.value;
  });
}

function isTestIncluded(
  testName: string,
  onlyTests: string[] | undefined,
  skippedTests: string[],
): boolean {
  return (
    (onlyTests === undefined || onlyTests.includes(testName)) && !skippedTests.includes(testName)
  );
}

export interface ParseResult {
  forwardsRefTo: string | undefined;
  inheritComponent: string | undefined;
  spread: boolean | undefined;
  themeDefaultProps: boolean | undefined | null;
}

/**
 * Returns `null` when the component has no test file.
 */
export default async function parseTest(componentFilename: string): Promise<ParseResult | null> {
  const testFilenames = getTestFilesNames(componentFilename);

  if (testFilenames.length === 0) {
    return null;
  }

  let descriptors: ConformanceDescriptor[] = [];

  for (const testFilename of testFilenames) {
    // eslint-disable-next-line no-await-in-loop -- stop parsing at the first file with a conformance descriptor
    const babelParseResult = await parseTestFile(testFilename);
    if (babelParseResult === null) {
      throw new Error(`Could not parse ${testFilename}.`);
    }
    descriptors = findConformanceDescriptors(babelParseResult);
    if (descriptors.length > 0) {
      break;
    }
  }

  const result: ParseResult = {
    forwardsRefTo: undefined,
    inheritComponent: undefined,
    spread: undefined,
    themeDefaultProps: null,
  };

  if (descriptors.length === 0) {
    return result;
  }

  let spread = false;
  let hasStyledConformance = false;
  let themeDefaultProps = false;

  descriptors.forEach((descriptor) => {
    let skippedTests: string[] = [];
    let onlyTests: string[] | undefined;

    descriptor.body.properties.forEach((property) => {
      if (!babel.types.isObjectProperty(property)) {
        return;
      }

      const key = getPropertyKey(property);

      switch (key) {
        case 'refInstanceof': {
          const forwardsRefTo = getRefInstance(property.value);
          if (forwardsRefTo !== undefined) {
            result.forwardsRefTo = forwardsRefTo;
          }
          break;
        }
        case 'inheritComponent': {
          const inheritComponent = getInheritComponentName(property.value);
          if (inheritComponent !== undefined) {
            result.inheritComponent = inheritComponent;
          }
          break;
        }
        case 'skip':
          skippedTests = getConformanceTests(property.value, 'skip') ?? [];
          break;
        case 'only':
          onlyTests = getConformanceTests(property.value, 'only');
          break;
        default:
          break;
      }
    });

    if (isTestIncluded('propsSpread', onlyTests, skippedTests)) {
      spread = true;
    }

    if (descriptor.name !== 'describeConformanceUnstyled') {
      hasStyledConformance = true;
      if (isTestIncluded('themeDefaultProps', onlyTests, skippedTests)) {
        themeDefaultProps = true;
      }
    }
  });

  result.spread = spread;
  result.themeDefaultProps = hasStyledConformance ? themeDefaultProps : undefined;

  return result;
}
