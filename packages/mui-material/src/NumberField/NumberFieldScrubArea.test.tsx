import * as React from 'react';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';
import { act, createRenderer, isJsdom, screen, waitFor } from '@mui/internal-test-utils';
import NumberField, { numberFieldClasses as classes } from '@mui/material/NumberField';
import type { NumberFieldOwnerState } from '@mui/material/NumberField';
import { createTheme, ThemeProvider } from '@mui/material/styles';

interface TestSlotProps {
  'data-testid'?: string;
  ownerState?: NumberFieldOwnerState;
  as?: React.ElementType;
}

describe('<NumberField /> scrub area', () => {
  const { render } = createRenderer();

  const createSlotCallbacks = () => {
    const createCallback = () =>
      vi.fn<(ownerState: NumberFieldOwnerState) => Record<string, never>>(() => ({}));

    return {
      controls: createCallback(),
      root: createCallback(),
      input: createCallback(),
      htmlInput: createCallback(),
      inputLabel: createCallback(),
      formHelperText: createCallback(),
      incrementButton: createCallback(),
      decrementButton: createCallback(),
      scrubArea: createCallback(),
      scrubAreaCursor: createCallback(),
    };
  };

  // Scrubbing is optional and shares the input adornments with controls and consumer
  // content. Cover composition, slot plumbing, and drag interactions through the Material wrapper.
  describe('scrub area', () => {
    it.skipIf(isJsdom())(
      'aligns the end scrub handle with the split controls in a filled field',
      () => {
        const { container } = render(
          <NumberField
            label="Quantity"
            variant="filled"
            controlsPosition="split"
            scrubAreaPosition="end"
          />,
        );
        const handle = container.querySelector(`.${classes.scrubArea}`)!.getBoundingClientRect();
        const button = screen.getByRole('button', { name: 'Increase' }).getBoundingClientRect();
        expect(handle.top + handle.height / 2).to.be.closeTo(button.top + button.height / 2, 0.5);
      },
    );

    it('lets classes and theme style overrides target the scrub area adornment', () => {
      const theme = createTheme({
        components: {
          MuiNumberField: {
            styleOverrides: { scrubAreaAdornment: { marginInlineEnd: 13 } },
          },
        },
      });
      const { container } = render(
        <ThemeProvider theme={theme}>
          <NumberField
            label="Quantity"
            scrubAreaPosition="start"
            classes={{ scrubAreaAdornment: 'custom-adornment' }}
          />
        </ThemeProvider>,
      );
      const adornment = container.querySelector(`.${classes.scrubArea}`)!.parentElement!;

      expect(adornment).to.have.class(classes.scrubAreaAdornment);
      expect(adornment).to.have.class('custom-adornment');
      expect(adornment).toHaveComputedStyle({ marginInlineEnd: '13px' });
    });

    it('resolves scrub slot props only when a scrub area is enabled', () => {
      const slotProps = {
        scrubArea: vi.fn(() => ({})),
        scrubAreaCursor: vi.fn(() => ({})),
      };
      const { container, rerender } = render(<NumberField slotProps={slotProps} />);

      expect(container.querySelector(`.${classes.scrubArea}`)).to.equal(null);
      expect(slotProps.scrubArea).not.toHaveBeenCalled();
      expect(slotProps.scrubAreaCursor).not.toHaveBeenCalled();

      rerender(<NumberField scrubAreaPosition="start" slotProps={slotProps} />);

      expect(slotProps.scrubArea).toHaveBeenCalled();
      expect(slotProps.scrubAreaCursor).toHaveBeenCalled();
    });

    it('resolves scrub slot callbacks and preserves custom children and refs', () => {
      const scrubRef = React.createRef<HTMLSpanElement>();
      const { container } = render(
        <NumberField
          scrubAreaPosition="start"
          size="small"
          slotProps={{
            scrubArea: (ownerState) => ({
              ref: scrubRef,
              render: <div data-testid="render-scrub" />,
              direction: ownerState.size === 'small' ? 'vertical' : 'horizontal',
              children: <span>Drag</span>,
            }),
          }}
        />,
      );
      const scrub = container.querySelector(`.${classes.scrubArea}`)!;

      expect(scrubRef.current).to.equal(scrub);
      expect(scrub).to.equal(screen.getByTestId('render-scrub'));
      expect(scrub).to.have.attribute('data-direction', 'vertical');
      expect(scrub).to.contain(screen.getByText('Drag'));
      expect(scrub.querySelector('svg')).to.equal(null);
    });

    // Mount the cursor to check Material slot props, render bridges and styling.
    // Base UI owns the portal, pointer-lock behavior and ref cleanup.
    // Base UI intentionally omits the custom cursor on WebKit.
    describe.skipIf(typeof CSS !== 'undefined' && CSS.supports?.('-webkit-backdrop-filter:none'))(
      'cursor slot',
      () => {
        let originalRequestPointerLock: PropertyDescriptor | undefined;

        const TestCursor = React.forwardRef<
          HTMLSpanElement,
          React.ComponentPropsWithoutRef<'span'> & TestSlotProps
        >(function TestCursor(props, ref) {
          const { ownerState, as, ...other } = props;
          return <span {...other} ref={ref} data-testid="custom-cursor" />;
        });

        beforeEach(() => {
          originalRequestPointerLock = Object.getOwnPropertyDescriptor(
            document.body,
            'requestPointerLock',
          );
          Object.defineProperty(document.body, 'requestPointerLock', {
            configurable: true,
            value: vi.fn().mockResolvedValue(undefined),
          });
        });

        afterEach(() => {
          if (originalRequestPointerLock) {
            Object.defineProperty(document.body, 'requestPointerLock', originalRequestPointerLock);
          } else {
            Reflect.deleteProperty(document.body, 'requestPointerLock');
          }
        });

        it('resolves callback props through a replacement cursor slot', async () => {
          const ref = vi.fn();
          const renderScrub = vi.fn(() => <section />);
          const renderCursor = vi.fn(() => <div />);
          const { container, user, unmount } = render(
            <NumberField
              label="Amount"
              scrubAreaPosition="start"
              slots={{ scrubArea: 'div', scrubAreaCursor: TestCursor }}
              slotProps={{
                scrubArea: { render: renderScrub },
                scrubAreaCursor: (ownerState) => ({
                  ref,
                  render: renderCursor,
                  title: `Cursor ${ownerState.label}`,
                  className: 'custom-cursor',
                }),
              }}
            />,
          );
          const scrub = container.querySelector(`.${classes.scrubArea}`)!;

          await user.pointer({ keys: '[MouseLeft>]', target: scrub });
          const cursor = screen.getByTitle('Cursor Amount');

          expect(cursor).to.equal(screen.getByTestId('custom-cursor'));
          expect(cursor).to.have.class(classes.scrubAreaCursor);
          expect(cursor).to.have.class('custom-cursor');
          expect(ref).toHaveBeenLastCalledWith(cursor);
          expect(renderScrub).toHaveBeenCalledTimes(0);
          expect(renderCursor).toHaveBeenCalledTimes(0);

          unmount();
        });

        it('merges cursor props and refs with theme overrides during scrubbing', async () => {
          const ref = React.createRef<HTMLSpanElement>();
          const theme = createTheme({
            components: {
              MuiNumberField: {
                styleOverrides: { scrubAreaCursor: { color: 'rgb(255, 0, 0)' } },
              },
            },
          });
          const { container, user } = render(
            <ThemeProvider theme={theme}>
              <NumberField
                scrubAreaPosition="start"
                slotProps={{
                  scrubAreaCursor: {
                    ref,
                    render: (props, state) => (
                      <div {...props} data-render-scrubbing={state.scrubbing} />
                    ),
                    title: 'Custom cursor',
                    className: 'custom-cursor',
                    style: { opacity: 0.5 },
                    children: <span>Drag cursor</span>,
                  },
                }}
              />
            </ThemeProvider>,
          );
          const scrub = container.querySelector(`.${classes.scrubArea}`)!;
          await user.pointer({ keys: '[MouseLeft>]', target: scrub });
          const cursor = screen.getByTitle('Custom cursor');

          expect(cursor).to.have.class(classes.scrubAreaCursor);
          expect(cursor).to.have.class('custom-cursor');
          expect(cursor.style.opacity).to.equal('0.5');
          expect(cursor).to.have.attribute('data-render-scrubbing', 'true');
          expect(cursor).to.contain(screen.getByText('Drag cursor'));
          expect(ref.current).to.equal(cursor);
          expect(window.getComputedStyle(cursor).color).to.equal('rgb(255, 0, 0)');

          await user.pointer({ keys: '[/MouseLeft]', target: scrub });
          await waitFor(() => {
            expect(screen.queryByTitle('Custom cursor')).to.equal(null);
          });
        });
      },
    );

    // Keep drag handlers and render state connected through the Material slots.
    // Base UI owns drag arithmetic, sensitivity, availability and commit timing.
    describe('dragging', () => {
      // user-event does not supply the movementX/movementY deltas used for scrubbing.
      function movePointer(movementX: number, movementY: number) {
        const event = new window.MouseEvent('pointermove', { bubbles: true, cancelable: true });
        Object.defineProperties(event, {
          movementX: { value: movementX },
          movementY: { value: movementY },
        });
        act(() => {
          window.dispatchEvent(event);
        });
      }

      // Check Material customization against the same drag lifecycle as Base UI,
      // without repeating its value-calculation behavior here.
      it('exposes live scrubbing state to slots, root attributes, classes and theme overrides', async () => {
        const callbacks = createSlotCallbacks();
        const theme = createTheme({
          components: {
            MuiNumberField: {
              styleOverrides: {
                root: ({ ownerState }) => ({
                  paddingTop: ownerState.scrubbing ? '7px' : '0px',
                  [`&.${classes.scrubbing}`]: { paddingBottom: 9 },
                }),
              },
            },
          },
        });
        const { container, user } = render(
          <ThemeProvider theme={theme}>
            <NumberField
              label="Amount"
              helperText="Helper text"
              defaultValue={5}
              scrubAreaPosition="start"
              classes={{ scrubbing: 'custom-scrubbing' }}
              slotProps={callbacks}
            />
          </ThemeProvider>,
        );
        const root = container.querySelector(`.${classes.root}`)!;
        const scrub = container.querySelector(`.${classes.scrubArea}`)!;
        const expectScrubbing = (scrubbing: boolean) => {
          Object.entries(callbacks).forEach(([slot, callback]) => {
            expect(callback.mock.lastCall![0].scrubbing, `slotProps.${slot}`).to.equal(scrubbing);
          });
          expect(root.hasAttribute('data-scrubbing')).to.equal(scrubbing);
          expect(root.classList.contains(classes.scrubbing)).to.equal(scrubbing);
          expect(root.classList.contains('custom-scrubbing')).to.equal(scrubbing);
          expect(getComputedStyle(root).paddingTop).to.equal(scrubbing ? '7px' : '0px');
          expect(getComputedStyle(root).paddingBottom).to.equal(scrubbing ? '9px' : '0px');
        };

        expectScrubbing(false);

        await user.pointer({ keys: '[MouseLeft>]', target: scrub });
        expectScrubbing(true);
        movePointer(4, 0);

        await user.pointer({ keys: '[/MouseLeft]', target: scrub });
        await waitFor(() => expectScrubbing(false));
      });

      it('preserves scrubbing through a custom handle', async () => {
        const onValueChange = vi.fn();
        const onValueCommitted = vi.fn();
        const { container, user } = render(
          <NumberField
            label="Amount"
            defaultValue={5}
            scrubAreaPosition="start"
            onValueChange={onValueChange}
            onValueCommitted={onValueCommitted}
            slotProps={{
              scrubArea: {
                direction: 'vertical',
                render: (props, state) => <div {...props} data-render-value={state.value} />,
              },
            }}
          />,
        );
        const input = screen.getByRole('textbox', { name: 'Amount' });
        const scrub = container.querySelector(`.${classes.scrubArea}`)!;

        await user.pointer({ keys: '[MouseLeft>]', target: scrub });
        movePointer(0, -4);
        expect(input).to.have.value('9');
        expect(scrub).to.have.attribute('data-render-value', '9');
        expect(onValueChange).toHaveBeenCalledExactlyOnceWith(
          9,
          expect.objectContaining({ reason: 'scrub' }),
        );
        expect(onValueCommitted).not.toHaveBeenCalled();

        await user.pointer({ keys: '[/MouseLeft]', target: scrub });
        await waitFor(() => {
          expect(onValueCommitted).toHaveBeenCalledExactlyOnceWith(
            9,
            expect.objectContaining({ reason: 'scrub' }),
          );
        });
      });

      it('lets the scrub area pointer handler cancel scrubbing', async () => {
        const onValueChange = vi.fn();
        const { container, user } = render(
          <NumberField
            label="Amount"
            defaultValue={5}
            scrubAreaPosition="start"
            onValueChange={onValueChange}
            slotProps={{
              scrubArea: {
                onPointerDown: (event) => {
                  event.preventBaseUIHandler();
                },
              },
            }}
          />,
        );
        const scrub = container.querySelector(`.${classes.scrubArea}`)!;

        await user.pointer({ keys: '[MouseLeft>]', target: scrub });
        movePointer(4, 0);
        await user.pointer({ keys: '[/MouseLeft]', target: scrub });

        expect(screen.getByRole('textbox', { name: 'Amount' })).to.have.value('5');
        expect(onValueChange).not.toHaveBeenCalled();
      });
    });
  });
});
