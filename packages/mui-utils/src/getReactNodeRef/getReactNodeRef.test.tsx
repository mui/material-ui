import * as React from 'react';
import { describe, expect, it } from 'vitest';
import getReactNodeRef from './getReactNodeRef';

describe('getReactNodeRef', () => {
  it('reads the ref even when props shadow propertyIsEnumerable', () => {
    const ref = React.createRef<HTMLDivElement>();
    const props = { ref, propertyIsEnumerable: 'label' };
    const element = <div {...props} />;
    expect(getReactNodeRef(element)).to.equal(ref);
  });

  it('returns null for nodes without a ref', () => {
    expect(getReactNodeRef('text')).to.equal(null);
    expect(getReactNodeRef([<span key="item" />])).to.equal(null);
    expect(getReactNodeRef(<div />)).to.equal(null);
  });
});
