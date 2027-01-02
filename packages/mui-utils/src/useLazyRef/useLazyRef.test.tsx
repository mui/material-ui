import * as React from 'react';
import { describe, expect, it } from 'vitest';
import { createRenderer } from '@mui/internal-test-utils';
import useLazyRef from './useLazyRef';

describe('useLazyRef', () => {
  const { render } = createRenderer();

  it('keeps an initialized undefined value until the next mount', () => {
    const args: Array<string | undefined> = [];
    let latest: React.RefObject<undefined>;
    function Test({ label }: { label: string }) {
      latest = useLazyRef((arg?: string) => {
        args.push(arg);
        return undefined;
      }, label);
      return null;
    }

    const { setProps, unmount } = render(<Test label="first" />);
    const initial = latest!;
    expect(args).to.include('first');
    args.length = 0;
    setProps({ label: 'updated' });
    expect(args).to.deep.equal([]);
    expect(latest!).to.equal(initial);
    unmount();
    render(<Test label="second" />);
    expect(args).to.include('second');
    expect(latest!).not.to.equal(initial);
  });
});
