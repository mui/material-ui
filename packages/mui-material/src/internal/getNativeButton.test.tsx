import * as React from 'react';
import { describe, it, expect } from 'vitest';
import getNativeButton from './getNativeButton';

describe('getNativeButton', () => {
  function Custom() {
    return null;
  }

  it('keeps an explicit value', () => {
    expect(getNativeButton(false, 'button', <button />, true)).to.equal(false);
    expect(getNativeButton(true, 'span', <span />, false)).to.equal(true);
  });

  it('infers it from a host slot before the render element', () => {
    expect(getNativeButton(undefined, 'span', <button />, true)).to.equal(false);
    expect(getNativeButton(undefined, 'button', <span />, false)).to.equal(true);
  });

  it('infers it from a host render element', () => {
    expect(getNativeButton(undefined, undefined, <span />, true)).to.equal(false);
    expect(getNativeButton(undefined, undefined, <button />, false)).to.equal(true);
  });

  it('uses the default when the element is unknown', () => {
    [undefined, <Custom />, () => <span />].forEach((render) => {
      expect(getNativeButton(undefined, undefined, render, true)).to.equal(true);
      expect(getNativeButton(undefined, undefined, render, false)).to.equal(false);
    });
    expect(getNativeButton(undefined, Custom, <span />, true)).to.equal(true);
  });
});
