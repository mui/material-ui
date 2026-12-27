import { describe, it, expect } from 'vitest';
import fastObjectShallowCompare from './fastObjectShallowCompare';

describe('fastObjectShallowCompare', () => {
  it('does not let inherited or non-enumerable keys stand in for own enumerable keys', () => {
    const left = { toString: Object.prototype.toString };
    const right: Record<string, unknown> = { value: 1 };
    expect(fastObjectShallowCompare(left, right)).to.equal(false);
    expect(fastObjectShallowCompare(right, left)).to.equal(false);
    const hidden = Object.defineProperty({ other: 1 }, 'value', { value: 1 });
    expect(fastObjectShallowCompare<Record<string, unknown>>(right, hidden)).to.equal(false);
  });
  it('compares dictionaries independently of their prototypes', () => {
    const a = Object.assign(Object.create(null), { count: Number.NaN });
    const b = Object.assign(Object.create({ inherited: 1 }), { count: Number.NaN });
    expect(fastObjectShallowCompare(a, b)).to.equal(true);
    expect(fastObjectShallowCompare(b, a)).to.equal(true);
    expect(fastObjectShallowCompare({ count: 0 }, { count: -0 })).to.equal(false);
  });

  it('returns true for the same reference', () => {
    const object = { foo: 'bar' };

    expect(fastObjectShallowCompare(object, object)).to.equal(true);
  });

  it('returns true for shallow-equal objects', () => {
    expect(fastObjectShallowCompare({ foo: 'bar', count: 1 }, { foo: 'bar', count: 1 })).to.equal(
      true,
    );
  });

  it('returns false when a value differs', () => {
    expect(fastObjectShallowCompare({ foo: 'bar' }, { foo: 'baz' })).to.equal(false);
  });

  it('returns false when the keys differ', () => {
    expect(fastObjectShallowCompare({ foo: 'bar' }, { foo: 'bar', count: 1 })).to.equal(false);
  });

  it('returns false when one side is null', () => {
    expect(fastObjectShallowCompare(null, { foo: 'bar' })).to.equal(false);
  });
});
