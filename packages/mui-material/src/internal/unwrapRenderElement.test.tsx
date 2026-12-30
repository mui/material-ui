import * as React from 'react';
import { describe, it, expect } from 'vitest';
import unwrapRenderElement from './unwrapRenderElement';

describe('unwrapRenderElement', () => {
  it('returns an element as is', () => {
    const element = <input id="amount" />;
    expect(unwrapRenderElement(element)).to.equal(element);
  });

  // A Server Component can pass a `render` element in a lazy wrapper.
  it('unwraps an element in a resolved lazy wrapper', () => {
    const element = <input id="amount" />;
    const lazy = {
      $$typeof: Symbol.for('react.lazy'),
      _payload: element,
      _init: (payload: React.ReactElement) => payload,
    };
    expect(unwrapRenderElement<{ id: string }>(lazy)?.props.id).to.equal('amount');
  });

  it('returns undefined for anything other than an element', () => {
    [undefined, null, 'input', () => <input />, {}].forEach((render) => {
      expect(unwrapRenderElement(render)).to.equal(undefined);
    });
  });
});
