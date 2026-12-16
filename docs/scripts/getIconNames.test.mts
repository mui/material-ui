import { describe, expect, it } from 'vitest';
import getIconNames from './getIconNames.mts';

describe('getIconNames', () => {
  it('reads icons that are re-exported one by one', () => {
    const source = `
      export { default as Abc } from "./Abc.mjs";
      export { default as AbcOutlined } from "./AbcOutlined.mjs";
    `;

    expect(getIconNames(source)).to.deep.equal(['Abc', 'AbcOutlined']);
  });

  it('reads icons that are exported in a single statement', () => {
    const source = `
      import Abc_default from "./Abc.mjs";
      import AbcOutlined_default from "./AbcOutlined.mjs";

      export { Abc_default as Abc, AbcOutlined_default as AbcOutlined };
    `;

    expect(getIconNames(source)).to.deep.equal(['Abc', 'AbcOutlined']);
  });

  it('throws when the index has no exports', () => {
    expect(() => getIconNames('')).to.throw('No icon exports found');
  });
});
