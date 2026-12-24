import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { act, createRenderer, fireEvent, screen } from '@mui/internal-test-utils';
import ButtonBase from '../ButtonBase';
import suppressButtonBaseKeyboardActivation from './suppressButtonBaseKeyboardActivation';

describe('suppressButtonBaseKeyboardActivation', () => {
  const { render } = createRenderer();

  function renderButton(handlers?: Parameters<typeof suppressButtonBaseKeyboardActivation>[0]) {
    const onClick = vi.fn();
    render(
      <ButtonBase
        component="span"
        nativeButton={false}
        onClick={onClick}
        {...suppressButtonBaseKeyboardActivation(handlers)}
      >
        Step
      </ButtonBase>,
    );
    const button = screen.getByRole('button');
    act(() => {
      button.focus();
    });
    return { button, onClick };
  }

  it('keeps ButtonBase from emulating a click on Enter and Space', () => {
    const { button, onClick } = renderButton();

    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.keyDown(button, { key: ' ' });
    fireEvent.keyUp(button, { key: ' ' });

    expect(onClick).not.toHaveBeenCalled();
  });

  it('prevents the page scroll on Space', () => {
    const { button } = renderButton();

    expect(fireEvent.keyDown(button, { key: ' ' })).to.equal(false);
    expect(fireEvent.keyDown(button, { key: 'Enter' })).to.equal(true);
  });

  it('calls the key handlers passed in', () => {
    const onKeyDown = vi.fn();
    const onKeyUp = vi.fn();
    const { button } = renderButton({ onKeyDown, onKeyUp });

    fireEvent.keyDown(button, { key: 'Enter' });
    fireEvent.keyUp(button, { key: ' ' });

    expect(onKeyDown).toHaveBeenCalledTimes(1);
    expect(onKeyUp).toHaveBeenCalledTimes(1);
  });
});
