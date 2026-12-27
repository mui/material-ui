import * as React from 'react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { spy, useFakeTimers } from 'sinon';
import { createRenderer } from '@mui/internal-test-utils';
import useTimeout, { Timeout } from './useTimeout';

describe('useTimeout', () => {
  const { render } = createRenderer();
  let clock: ReturnType<typeof useFakeTimers>;

  beforeEach(() => {
    clock = useFakeTimers();
  });

  afterEach(() => {
    clock.restore();
  });

  it('replaces a pending callback and restarts the delay', () => {
    const timer = Timeout.create();
    const first = spy();
    const second = spy();
    timer.start(10, first);
    clock.tick(5);
    timer.start(10, second);
    clock.tick(5);
    expect(first.callCount).to.equal(0);
    expect(second.callCount).to.equal(0);
    clock.tick(5);
    expect(second.callCount).to.equal(1);
  });

  it('can cancel a follow-up scheduled by the callback itself', () => {
    const timer = Timeout.create();
    const followUp = spy();
    timer.start(10, () => timer.start(5, followUp));
    clock.tick(10);
    timer.clear();
    clock.tick(5);
    expect(followUp.callCount).to.equal(0);
  });

  it('cancels a pending callback on unmount', () => {
    const callback = spy();
    function Test() {
      const timer = useTimeout();
      React.useEffect(() => {
        timer.start(20, callback);
      }, [timer]);
      return null;
    }
    const { unmount } = render(<Test />);
    unmount();
    clock.tick(20);
    expect(callback.callCount).to.equal(0);
  });
});
