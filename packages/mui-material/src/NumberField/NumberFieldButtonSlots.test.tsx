import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import type { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import type { BaseUIEvent } from '@base-ui/react/types';
import IconButton from '@mui/material/IconButton';
import type { IconButtonProps } from '@mui/material/IconButton';
import NumberField from '@mui/material/NumberField';
import type { NumberFieldOwnerState } from '@mui/material/NumberField';

interface TestSlotProps {
  'data-testid'?: string;
  ownerState?: NumberFieldOwnerState;
  as?: React.ElementType;
}

describe('<NumberField /> button slots', () => {
  const { render } = createRenderer();

  const TestIconButton = React.forwardRef<HTMLButtonElement, IconButtonProps & TestSlotProps>(
    function TestIconButton(props, ref) {
      return <IconButton {...props} ref={ref} data-testid={props['data-testid'] ?? 'custom'} />;
    },
  );

  describe('button slot props', () => {
    const NativeButton = React.forwardRef<
      HTMLButtonElement,
      React.ComponentPropsWithoutRef<'button'>
    >(function NativeButton(props, ref) {
      return <button {...props} ref={ref} data-testid="button-component" />;
    });

    (
      [
        { slot: 'incrementButton', name: 'Increase', nextValue: 6 },
        { slot: 'decrementButton', name: 'Decrease', nextValue: 4 },
      ] as const
    ).forEach(({ slot, name, nextValue }) => {
      describe(`slotProps.${slot}`, () => {
        // Each button must retain its own render/replacement wiring and ref.
        describe('props and refs', () => {
          it('resolves callback props for a custom slot and preserves its ref and behavior', async () => {
            const ref = React.createRef<HTMLButtonElement>();
            const renderButton = vi.fn(() => <button />);
            const getSlotProps = (ownerState: NumberFieldOwnerState) => ({
              ref,
              render: renderButton,
              'aria-label': `Step ${ownerState.label}`,
            });
            const { user } = render(
              <NumberField
                label="Amount"
                defaultValue={5}
                slots={{ [slot]: TestIconButton }}
                slotProps={{ [slot]: getSlotProps }}
              />,
            );
            const button = screen.getByRole('button', { name: 'Step Amount' });
            const input = screen.getByRole('textbox', { name: 'Amount' });

            expect(button).to.equal(screen.getByTestId('custom'));
            expect(ref.current).to.equal(button);
            expect(renderButton).toHaveBeenCalledTimes(0);

            await user.click(button);

            expect(input).to.have.value(String(nextValue));
          });

          it('preserves Material styles, the ref and stepping with a render element', async () => {
            const ref = React.createRef<HTMLButtonElement>();
            const { user } = render(
              <NumberField
                label="Amount"
                defaultValue={5}
                slotProps={{
                  [slot]: { render: <NativeButton />, ref, sx: { paddingTop: '7px' } },
                }}
              />,
            );
            const button = screen.getByRole('button', { name });

            expect(button).to.equal(screen.getByTestId('button-component'));
            expect(button).to.have.class('MuiIconButton-root');
            expect(getComputedStyle(button).paddingTop).to.equal('7px');
            expect(ref.current).to.equal(button);
            await user.click(button);
            expect(screen.getByRole('textbox', { name: 'Amount' })).to.have.value(
              String(nextValue),
            );
          });

          it('passes live button state to render, including availability at a value limit', async () => {
            const renderButton: BaseNumberField.Increment.Props['render'] = (props, state) => (
              <button
                {...props}
                data-render-value={state.value}
                data-render-disabled={state.disabled}
              />
            );
            const { user } = render(
              <NumberField
                label="Amount"
                defaultValue={5}
                min={4}
                max={6}
                slotProps={{
                  [slot]: { render: renderButton },
                }}
              />,
            );
            const button = screen.getByRole('button', { name });

            expect(button).to.have.attribute('data-render-value', '5');
            expect(button).to.have.attribute('data-render-disabled', 'false');

            await user.click(button);

            expect(button).to.have.attribute('data-render-value', String(nextValue));
            expect(button).to.have.attribute('data-render-disabled', 'true');
            expect(button).to.have.class('Mui-disabled');
          });
        });
      });
    });

    // Both controls use the same adapter for activation and handler composition.
    describe('shared button behavior', () => {
      it('preserves Enter and Space activation for a Material button rendered as a link', async () => {
        const Link = React.forwardRef<HTMLAnchorElement, React.ComponentPropsWithoutRef<'a'>>(
          function Link({ children, ...other }, ref) {
            return (
              <a {...other} href="#number-field-step" ref={ref}>
                {children}
              </a>
            );
          },
        );
        const onValueChange = vi.fn();
        const onValueCommitted = vi.fn();
        const { user } = render(
          <NumberField
            label="Amount"
            defaultValue={5}
            onValueChange={onValueChange}
            onValueCommitted={onValueCommitted}
            slotProps={{ incrementButton: { render: <Link />, nativeButton: false, tabIndex: 0 } }}
          />,
        );
        expect(screen.getByRole('button', { name: 'Increase' }).tagName).to.equal('A');

        await user.tab();
        await user.tab();
        await user.keyboard('{Enter}');
        await user.keyboard(' ');

        expect(screen.getByRole('textbox', { name: 'Amount' })).to.have.value('7');
        expect(onValueChange.mock.calls.map(([value]) => value)).to.deep.equal([6, 7]);
        expect(onValueCommitted.mock.calls.map(([value]) => value)).to.deep.equal([6, 7]);
      });

      // Base UI owns activation on non-native steppers, including consumer cancellation.
      // Material must not synthesize another click when the composed handler returns.
      (['Enter', ' '] as const).forEach((key) => {
        const keyName = key === 'Enter' ? 'Enter' : 'Space';
        it(`allows a consumer to cancel non-native ${keyName} stepping`, async () => {
          const onValueChange = vi.fn();
          const onValueCommitted = vi.fn();
          const cancelBase = vi.fn((event: BaseUIEvent<React.KeyboardEvent<HTMLButtonElement>>) => {
            if (event.key === key) {
              event.preventBaseUIHandler();
            }
          });
          const { user } = render(
            <NumberField
              label="Amount"
              defaultValue={5}
              onValueChange={onValueChange}
              onValueCommitted={onValueCommitted}
              slotProps={{
                incrementButton: {
                  render: <span />,
                  nativeButton: false,
                  tabIndex: 0,
                  onKeyDown: cancelBase,
                  onKeyUp: cancelBase,
                },
              }}
            />,
          );

          await user.tab();
          await user.tab();
          await user.keyboard(key === 'Enter' ? '{Enter}' : ' ');

          expect(cancelBase).toHaveBeenCalledWith(expect.objectContaining({ key }));
          expect(screen.getByRole('textbox', { name: 'Amount' })).to.have.value('5');
          expect(onValueChange).toHaveBeenCalledTimes(0);
          expect(onValueCommitted).toHaveBeenCalledTimes(0);
        });
      });

      // Host slots rely on Base UI for button semantics; Material replacements
      // add ButtonBase's own handlers, which must not duplicate activation.
      [
        { configuration: 'host slot', renderButton: undefined },
        { configuration: 'Material render element', renderButton: <span /> },
      ].forEach(({ configuration, renderButton }) => {
        it(`supports a non-native ${configuration} with one activation per gesture`, async () => {
          const onValueChange = vi.fn();
          const onValueCommitted = vi.fn();
          const { user } = render(
            <NumberField
              label="Amount"
              defaultValue={5}
              slots={renderButton ? undefined : { incrementButton: 'span' }}
              slotProps={{
                incrementButton: { nativeButton: false, tabIndex: 0, render: renderButton },
              }}
              onValueChange={onValueChange}
              onValueCommitted={onValueCommitted}
            />,
          );
          const button = screen.getByRole('button', { name: 'Increase' });
          const input = screen.getByRole('textbox', { name: 'Amount' });

          expect(button.tagName).to.equal('SPAN');
          expect(button).not.to.have.attribute('nativebutton');

          await user.tab();
          await user.tab();
          await user.keyboard('{Enter}');
          expect(input).to.have.value('6');

          await user.keyboard(' ');
          expect(input).to.have.value('7');

          await user.click(button);
          expect(input).to.have.value('8');

          const expectedValues = [6, 7, 8];
          expect(onValueChange.mock.calls.map(([value]) => value)).to.deep.equal(expectedValues);
          expect(onValueCommitted.mock.calls.map(([value]) => value)).to.deep.equal(expectedValues);
        });
      });
      // A host element tells Base UI whether the stepper is a native button.
      [
        {
          configuration: 'host slot',
          slots: { incrementButton: 'span' as const },
          renderButton: undefined,
        },
        { configuration: 'render element', slots: undefined, renderButton: <span /> },
      ].forEach(({ configuration, slots, renderButton }) => {
        it(`infers a non-native stepper from a ${configuration}`, async () => {
          const onValueChange = vi.fn();
          const { user } = render(
            <NumberField
              label="Amount"
              defaultValue={5}
              slots={slots}
              slotProps={{ incrementButton: { tabIndex: 0, render: renderButton } }}
              onValueChange={onValueChange}
            />,
          );
          const button = screen.getByRole('button', { name: 'Increase' });
          const input = screen.getByRole('textbox', { name: 'Amount' });

          expect(button.tagName).to.equal('SPAN');

          await user.tab();
          await user.tab();
          await user.keyboard('{Enter}');
          await user.keyboard(' ');
          await user.click(button);

          expect(input).to.have.value('8');
          expect(onValueChange.mock.calls.map(([value]) => value)).to.deep.equal([6, 7, 8]);
        });
      });

      // Consumer handlers, cancellation and unset handlers pass through one adapter.
      describe('event composition', () => {
        it('preserves consumer pointer handlers alongside Base UI behavior', async () => {
          const calls: string[] = [];
          const targets: EventTarget[] = [];
          const record = (handler: string) => (event: React.SyntheticEvent<HTMLButtonElement>) => {
            calls.push(handler);
            targets.push(event.currentTarget);
          };
          const onValueCommitted = vi.fn();
          const { user } = render(
            <NumberField
              label="Amount"
              defaultValue={5}
              onValueCommitted={onValueCommitted}
              slotProps={{
                incrementButton: {
                  onPointerDown: record('pointerdown'),
                  onPointerUp: record('pointerup'),
                  onClick: record('click'),
                },
              }}
            />,
          );
          const button = screen.getByRole('button', { name: 'Increase' });
          const input = screen.getByRole('textbox', { name: 'Amount' });

          await user.click(button);
          expect(input).to.have.value('6');
          expect(calls).to.deep.equal(['pointerdown', 'pointerup', 'click']);
          expect(targets).to.deep.equal([button, button, button]);
          expect(onValueCommitted.mock.lastCall![0]).to.equal(6);
        });

        it('composes native Enter and Space clicks before Base UI changes the value', async () => {
          const calls: string[] = [];
          const targets: EventTarget[] = [];
          const onClick = (event: React.MouseEvent<HTMLButtonElement>) => {
            calls.push('click');
            targets.push(event.currentTarget);
          };
          const { user } = render(
            <NumberField
              label="Amount"
              defaultValue={5}
              onValueChange={() => calls.push('change')}
              slotProps={{ incrementButton: { render: <button />, tabIndex: 0, onClick } }}
            />,
          );
          const button = screen.getByRole('button', { name: 'Increase' });

          await user.tab();
          await user.tab();
          expect(document.activeElement).to.equal(button);
          await user.keyboard('{Enter}');
          await user.keyboard(' ');

          expect(calls).to.deep.equal(['click', 'change', 'click', 'change']);
          expect(targets).to.deep.equal([button, button]);
          expect(screen.getByRole('textbox', { name: 'Amount' })).to.have.value('7');
        });

        it('allows the consumer pointer handler to prevent Base UI stepping', async () => {
          const onValueChange = vi.fn();
          const onValueCommitted = vi.fn();
          const onPointerDown = vi.fn((event: BaseUIEvent<React.PointerEvent<HTMLButtonElement>>) =>
            event.preventBaseUIHandler(),
          );
          const { user } = render(
            <NumberField
              label="Amount"
              defaultValue={5}
              onValueChange={onValueChange}
              onValueCommitted={onValueCommitted}
              slotProps={{ incrementButton: { onPointerDown } }}
            />,
          );

          await user.click(screen.getByRole('button', { name: 'Increase' }));

          expect(onPointerDown).toHaveBeenCalledTimes(1);
          expect(screen.getByRole('textbox', { name: 'Amount' })).to.have.value('5');
          expect(onValueChange).toHaveBeenCalledTimes(0);
          expect(onValueCommitted).toHaveBeenCalledTimes(0);
        });

        it('allows the consumer click handler to prevent keyboard stepping', async () => {
          const onValueChange = vi.fn();
          const onValueCommitted = vi.fn();
          const onClick = vi.fn((event: BaseUIEvent<React.MouseEvent<HTMLButtonElement>>) =>
            event.preventBaseUIHandler(),
          );
          const { user } = render(
            <NumberField
              label="Amount"
              defaultValue={5}
              onValueChange={onValueChange}
              onValueCommitted={onValueCommitted}
              slotProps={{ incrementButton: { tabIndex: 0, onClick } }}
            />,
          );
          const button = screen.getByRole('button', { name: 'Increase' });

          await user.tab();
          await user.tab();
          expect(document.activeElement).to.equal(button);
          await user.keyboard('{Enter}');

          expect(onClick).toHaveBeenCalledTimes(1);
          expect(screen.getByRole('textbox', { name: 'Amount' })).to.have.value('5');
          expect(onValueChange).toHaveBeenCalledTimes(0);
          expect(onValueCommitted).toHaveBeenCalledTimes(0);
        });

        [undefined, null].forEach((unsetValue) => {
          it(`preserves Base UI handlers when consumer handlers are ${unsetValue}`, async () => {
            // JavaScript consumers can pass null handlers, which React's types exclude.
            const buttonProps = {
              tabIndex: 0,
              onPointerDown: unsetValue,
              onPointerUp: unsetValue,
              onClick: unsetValue,
            } as IconButtonProps;
            const onValueChange = vi.fn();
            const onValueCommitted = vi.fn();
            const { user } = render(
              <NumberField
                label="Amount"
                defaultValue={5}
                onValueChange={onValueChange}
                onValueCommitted={onValueCommitted}
                slotProps={{ incrementButton: buttonProps }}
              />,
            );

            const button = screen.getByRole('button', { name: 'Increase' });
            const input = screen.getByRole('textbox', { name: 'Amount' });

            await user.click(button);

            expect(input).to.have.value('6');
            expect(onValueChange).toHaveBeenCalledTimes(1);
            expect(onValueCommitted).toHaveBeenCalledTimes(1);

            await user.tab();
            expect(document.activeElement).to.equal(button);
            await user.keyboard('{Enter}');

            expect(input).to.have.value('7');
            expect(onValueChange).toHaveBeenCalledTimes(2);
            expect(onValueCommitted).toHaveBeenCalledTimes(2);
          });
        });
      });
    });
  });
});
