import { describe, it, expect } from 'vitest';
import isRenderableNode from './isRenderableNode';

describe('isRenderableNode', () => {
  it('is false for the nodes that React renders nothing for', () => {
    [undefined, null, true, false, ''].forEach((node) => {
      expect(isRenderableNode(node)).to.equal(false);
    });
  });

  it('is true for content, including 0', () => {
    [0, 'Storage', ['Storage']].forEach((node) => {
      expect(isRenderableNode(node)).to.equal(true);
    });
  });
});
