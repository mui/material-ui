import { describe, expect, it } from 'vitest';
import { createRenderer } from '@mui/internal-test-utils';
import animate from './animate';

describe('animate', () => {
  const { clock } = createRenderer({ clock: 'fake' });

  it('scrolls from the current position to the target over the given duration', () => {
    const element = { scrollLeft: 200 };
    animate('scrollLeft', element, 300, 100);
    clock.tick(64);
    expect(element.scrollLeft).to.be.above(200).and.below(300);
    clock.tick(64);
    expect(element.scrollLeft).to.equal(300);
  });

  it('leaves a subsequent scroll alone when already at the target', () => {
    const element = { scrollLeft: 200 };
    animate('scrollLeft', element, 200);
    element.scrollLeft = 250;
    clock.tick(500);
    expect(element.scrollLeft).to.equal(250);
  });

  it('can cancel an animation after the first frame', () => {
    const element = { scrollTop: 200 };
    const cancel = animate('scrollTop', element, 300);
    clock.tick(64);
    const position = element.scrollTop;
    expect(position).to.be.above(200).and.below(300);
    cancel();
    clock.tick(500);
    expect(element.scrollTop).to.equal(position);
  });
});
