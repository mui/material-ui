import * as React from 'react';
import { describe, it, expect } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import RenderElement, { getRenderElementProps } from './RenderElement';

describe('<RenderElement />', () => {
  const { render } = createRenderer();

  it('renders the render element with the slot props and ref', () => {
    const ref = React.createRef<HTMLElement>();
    render(
      <RenderElement
        ref={ref}
        className="slot"
        data-testid="rendered"
        internalRender={<section />}
        internalRenderState={{ disabled: true }}
      />,
    );
    const element = screen.getByTestId('rendered');

    expect(element.tagName).to.equal('SECTION');
    expect(element).to.have.class('slot');
    expect(ref.current).to.equal(element);
    // The state goes to a render callback only. It does not become data attributes.
    expect(element).not.to.have.attribute('data-disabled');
  });

  it('passes the state to a render callback', () => {
    render(
      <RenderElement
        className="slot"
        internalRender={(props, state) => (
          <section {...props} data-testid="rendered" data-state={state.disabled ? 'off' : 'on'} />
        )}
        internalRenderState={{ disabled: true }}
      />,
    );
    const element = screen.getByTestId('rendered');

    expect(element).to.have.class('slot');
    expect(element).to.have.attribute('data-state', 'off');
  });

  describe('getRenderElementProps', () => {
    const state = { disabled: false };

    it('renders a default slot through RenderElement', () => {
      const renderProp = <section />;
      expect(getRenderElementProps('as', renderProp, state)).to.deep.equal({
        as: RenderElement,
        internalRender: renderProp,
        internalRenderState: state,
      });
    });

    it('returns nothing without a render prop or for a replacement slot', () => {
      expect(getRenderElementProps('component', undefined, state)).to.equal(undefined);
      expect(getRenderElementProps('component', <section />, state, 'div')).to.equal(undefined);
    });
  });
});
