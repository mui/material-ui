import { describe, it, expect } from 'vitest';
import memoize from './memoize';

describe('memoize', () => {
  it('caches according to key identity including symbols and ordinary object names', () => {
    const resolve = memoize((value: PropertyKey) => ({ value }));
    expect(resolve(1).value).to.equal(1);
    expect(resolve('1').value).to.equal('1');
    expect(resolve('toString').value).to.equal('toString');
    const key = Symbol('1');
    expect(resolve(key)).to.equal(resolve(key));
    expect(resolve(key)).not.to.equal(resolve(Symbol('1')));
  });
  it('caches undefined return values', () => {
    const calls: string[] = [];
    const resolve = memoize((value: string) => {
      calls.push(value);
    });
    resolve('missing');
    resolve('missing');
    expect(calls).to.deep.equal(['missing']);
  });
});
