import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { createRenderer, isJsdom, screen } from '@mui/internal-test-utils';
import { Field as BaseField } from '@base-ui/react/field';
import type { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import type { BaseUIEvent } from '@base-ui/react/types';
import IconButton from '@mui/material/IconButton';
import type { IconButtonProps } from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import type { InputAdornmentProps } from '@mui/material/InputAdornment';
import NumberField, { numberFieldClasses as classes } from '@mui/material/NumberField';
import type { NumberFieldOwnerState, NumberFieldProps } from '@mui/material/NumberField';
import { createTheme, ThemeProvider } from '@mui/material/styles';

interface TestSlotProps {
  'data-testid'?: string;
  ownerState?: NumberFieldOwnerState;
  as?: React.ElementType;
}

describe('<NumberField /> controls', () => {
  const { render } = createRenderer();

  const TestIconButton = React.forwardRef<HTMLButtonElement, IconButtonProps & TestSlotProps>(
    function TestIconButton(props, ref) {
      return <IconButton {...props} ref={ref} data-testid={props['data-testid'] ?? 'custom'} />;
    },
  );

  const TestAdornment = React.forwardRef<
    HTMLDivElement,
    Partial<InputAdornmentProps> & TestSlotProps
  >(function TestAdornment(props, ref) {
    const { ownerState, as, position = 'end', ...other } = props;
    return (
      <InputAdornment
        {...other}
        position={position}
        ref={ref}
        data-testid={props['data-testid'] ?? 'custom'}
      />
    );
  });

  // Map Base UI availability and field size to the Material buttons and supply icons.
  describe('controls', () => {
    // The adapter must apply Base UI's resolved availability to IconButton,
    // even when consumer props try to re-enable a control.
    describe('availability', () => {
      it('keeps Material button availability aligned with the value limits', async () => {
        const { user } = render(
          <NumberField
            label="Amount"
            defaultValue={1}
            min={0}
            max={1}
            slotProps={{
              incrementButton: { disabled: false },
              decrementButton: { disabled: false },
            }}
          />,
        );
        const increment = screen.getByRole<HTMLButtonElement>('button', { name: 'Increase' });
        const decrement = screen.getByRole<HTMLButtonElement>('button', { name: 'Decrease' });

        expect(increment.disabled).to.equal(true);
        expect(increment).to.have.class('Mui-disabled');
        expect(decrement.disabled).to.equal(false);

        await user.click(decrement);
        expect(increment.disabled).to.equal(false);
        expect(increment).not.to.have.class('Mui-disabled');
        expect(decrement.disabled).to.equal(true);
        expect(decrement).to.have.class('Mui-disabled');

        await user.click(increment);
        expect(decrement.disabled).to.equal(false);
        expect(decrement).not.to.have.class('Mui-disabled');
      });

      [
        { name: 'disabled', disabled: true, readOnly: false, inheritedDisabled: false },
        { name: 'read-only', disabled: false, readOnly: true, inheritedDisabled: false },
        { name: 'inherited disabled', disabled: false, readOnly: false, inheritedDisabled: true },
      ].forEach(({ name, disabled, readOnly, inheritedDisabled }) => {
        it(`cannot re-enable ${name} controls with disabled=false slot props`, () => {
          render(
            <BaseField.Root disabled={inheritedDisabled}>
              <NumberField
                disabled={disabled}
                readOnly={readOnly}
                slotProps={{
                  incrementButton: { disabled: false },
                  decrementButton: { disabled: false },
                }}
              />
            </BaseField.Root>,
          );
          screen.getAllByRole<HTMLButtonElement>('button').forEach((button) => {
            expect(button.disabled).to.equal(true);
            expect(button).to.have.class('Mui-disabled');
          });
        });
      });

      it.skipIf(isJsdom())(
        'keeps the focus in the input when a disabled stepper is pressed',
        async () => {
          const onBlur = vi.fn();
          const onMouseDown = vi.fn();
          const { user } = render(
            <NumberField
              label="Amount"
              defaultValue={9}
              max={10}
              onBlur={onBlur}
              slotProps={{ controls: { onMouseDown } }}
            />,
          );
          const input = screen.getByRole('textbox', { name: 'Amount' });
          const increment = screen.getByRole('button', { name: 'Increase' });

          await user.click(increment);
          expect(increment).to.have.property('disabled', true);
          expect(document.activeElement).to.equal(input);
        },
      );

      [
        { disabledSlot: 'incrementButton', disabledName: 'Increase', activeName: 'Decrease' },
        { disabledSlot: 'decrementButton', disabledName: 'Decrease', activeName: 'Increase' },
      ].forEach(({ disabledSlot, disabledName, activeName }) => {
        it(`disables ${disabledSlot} independently without blocking the other control`, () => {
          render(
            <NumberField
              slotProps={{
                incrementButton: { disabled: disabledSlot === 'incrementButton' },
                decrementButton: { disabled: disabledSlot === 'decrementButton' },
              }}
            />,
          );

          expect(
            screen.getByRole<HTMLButtonElement>('button', { name: disabledName }).disabled,
          ).to.equal(true);
          expect(
            screen.getByRole<HTMLButtonElement>('button', { name: activeName }).disabled,
          ).to.equal(false);
        });
      });
    });

    // Supply the appropriate icons and field size without replacing accessible names.
    describe('icons and size', () => {
      const iconCases = [
        { controlsPosition: 'end', incrementIcon: 'AddIcon', decrementIcon: 'RemoveIcon' },
        {
          controlsPosition: 'stacked',
          incrementIcon: 'KeyboardArrowUpIcon',
          decrementIcon: 'KeyboardArrowDownIcon',
        },
      ] as const;

      iconCases.forEach(({ controlsPosition, incrementIcon, decrementIcon }) => {
        it(`renders the default ${controlsPosition} icons and forwards the field size to both controls`, () => {
          render(<NumberField label="Amount" controlsPosition={controlsPosition} size="small" />);
          const increment = screen.getByRole('button', { name: 'Increase' });
          const decrement = screen.getByRole('button', { name: 'Decrease' });
          const incrementIconElement = screen.getByTestId(incrementIcon);
          const decrementIconElement = screen.getByTestId(decrementIcon);

          expect(increment).to.contain(incrementIconElement);
          expect(decrement).to.contain(decrementIconElement);
          for (const button of [increment, decrement]) {
            expect(button).to.have.class('MuiIconButton-sizeSmall');
          }
          for (const icon of [incrementIconElement, decrementIconElement]) {
            expect(icon).to.have.class('MuiSvgIcon-fontSizeInherit');
          }
        });
      });

      it.skipIf(isJsdom())('applies a size override only to the specified button', () => {
        render(<NumberField label="Amount" slotProps={{ incrementButton: { size: 'large' } }} />);

        const increment = screen.getByRole('button', { name: 'Increase' });
        const decrement = screen.getByRole('button', { name: 'Decrease' });

        expect(getComputedStyle(increment).paddingInlineStart).to.equal('12px');
        expect(getComputedStyle(decrement).paddingInlineStart).to.equal('6px');
      });

      it('replaces the default icons while preserving the button names', () => {
        render(
          <NumberField
            label="Amount"
            controlsPosition="stacked"
            slotProps={{
              incrementButton: { children: <span>Plus</span> },
              decrementButton: { children: <span>Minus</span> },
            }}
          />,
        );
        const increment = screen.getByRole('button', { name: 'Increase' });
        const decrement = screen.getByRole('button', { name: 'Decrease' });

        expect(increment).to.contain(screen.getByText('Plus'));
        expect(decrement).to.contain(screen.getByText('Minus'));
        expect(screen.queryByTestId('KeyboardArrowUpIcon')).to.equal(null);
        expect(screen.queryByTestId('KeyboardArrowDownIcon')).to.equal(null);
      });
    });
  });

  // Consumer button props must survive both useSlot and the Base UI render adapter.
  // Exercise each control's wiring without repeating the shared input variants.
  describe('text props', () => {
    it('labels the steppers and describes the input', () => {
      render(
        <NumberField
          label="Amount"
          incrementText="Add one"
          decrementText="Remove one"
          roleDescriptionText="Amount field"
        />,
      );

      expect(screen.getByRole('button', { name: 'Add one' })).not.to.equal(null);
      expect(screen.getByRole('button', { name: 'Remove one' })).not.to.equal(null);
      expect(screen.getByRole('textbox', { name: 'Amount' })).to.have.attribute(
        'aria-roledescription',
        'Amount field',
      );
    });

    it('lets slot props override the text props', () => {
      render(
        <NumberField
          label="Amount"
          incrementText="Add one"
          decrementText="Remove one"
          roleDescriptionText="Amount field"
          slotProps={{
            incrementButton: { 'aria-label': 'Slot increase' },
            decrementButton: () => ({ 'aria-label': 'Slot decrease' }),
            htmlInput: { 'aria-roledescription': 'Slot field' },
          }}
        />,
      );

      expect(screen.getByRole('button', { name: 'Slot increase' })).not.to.equal(null);
      expect(screen.getByRole('button', { name: 'Slot decrease' })).not.to.equal(null);
      expect(screen.getByRole('textbox', { name: 'Amount' })).to.have.attribute(
        'aria-roledescription',
        'Slot field',
      );
    });
  });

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

  // Controls must occupy the requested adornment, with consumer adornments kept
  // beside the input. Stacked controls put increment above decrement; horizontal
  // controls keep decrement first. Check DOM order and grouping independently of CSS.
  describe('controls placement', () => {
    // Stacked buttons fill the input height without increasing it or narrowing the controls.
    // Variants and sizes have different available heights, so exercise each geometry.
    (['outlined', 'filled', 'standard'] as const).forEach((variant) => {
      (['small', 'medium'] as const).forEach((size) => {
        it.skipIf(isJsdom())(`fits stacked controls within the ${size} ${variant} input`, () => {
          render(
            <React.Fragment>
              <NumberField label="End" variant={variant} size={size} defaultValue={5} />
              <NumberField
                label="Stacked"
                variant={variant}
                size={size}
                defaultValue={5}
                controlsPosition="stacked"
              />
            </React.Fragment>,
          );
          const endInput = screen.getByRole('textbox', { name: 'End' });
          const stackedInput = screen.getByRole('textbox', { name: 'Stacked' });
          const wrapper = stackedInput.closest('.MuiInputBase-root')!;
          const group = wrapper.querySelector(`.${classes.controls}`)!;
          const increment = group
            .querySelector(`.${classes.incrementButton}`)!
            .getBoundingClientRect();
          const decrement = group
            .querySelector(`.${classes.decrementButton}`)!
            .getBoundingClientRect();
          const wrapperRect = wrapper.getBoundingClientRect();
          const endButtonRect = endInput
            .closest('.MuiInputBase-root')!
            .querySelector(`.${classes.incrementButton}`)!
            .getBoundingClientRect();

          expect(wrapperRect.height).to.equal(
            endInput.closest('.MuiInputBase-root')!.getBoundingClientRect().height,
          );
          expect(increment.left).to.equal(decrement.left);
          expect(increment.bottom).to.be.closeTo(decrement.top, 0.01);
          expect(increment.top).to.be.closeTo(wrapperRect.top, 0.01);
          expect(decrement.bottom).to.be.closeTo(wrapperRect.bottom, 0.01);
          expect(increment.height).to.be.closeTo(wrapperRect.height / 2, 0.1);
          expect(decrement.height).to.be.closeTo(wrapperRect.height / 2, 0.1);
          expect(increment.width).to.equal(decrement.width);
          expect(increment.width).to.be.at.least(endButtonRect.width);
        });
      });
    });

    const placements = [
      { controlsPosition: undefined, startButtons: [], endButtons: ['Decrease', 'Increase'] },
      { controlsPosition: 'stacked', startButtons: [], endButtons: ['Increase', 'Decrease'] },
      { controlsPosition: 'split', startButtons: ['Decrease'], endButtons: ['Increase'] },
      { controlsPosition: false, startButtons: [], endButtons: [] },
    ] as const;

    placements.forEach(({ controlsPosition, startButtons, endButtons }) => {
      it.each([false, 'start', 'end'] as const)(
        `orders consumer adornments with controlsPosition=${controlsPosition ?? 'default'} and scrubAreaPosition=%s`,
        (scrubAreaPosition) => {
          render(
            <NumberField
              label="Amount"
              controlsPosition={controlsPosition}
              scrubAreaPosition={scrubAreaPosition}
              startAdornment={<button type="button">Start action</button>}
              endAdornment={<button type="button">End action</button>}
            />,
          );

          const wrapper = screen.getByRole('group');
          const input = screen.getByRole('textbox', { name: 'Amount' });
          const scrub = wrapper.querySelector(`.${classes.scrubArea}`);
          const getButton = (name: string) => screen.getByRole('button', { name });
          const start = startButtons.map(getButton);
          const end = endButtons.map(getButton);

          expect(
            Array.from(wrapper.querySelectorAll(`button, input, .${classes.scrubArea}`)),
          ).to.deep.equal([
            ...start,
            ...(scrubAreaPosition === 'start' ? [scrub] : []),
            getButton('Start action'),
            input,
            getButton('End action'),
            ...(scrubAreaPosition === 'end' ? [scrub] : []),
            ...end,
          ]);

          const groups = wrapper.querySelectorAll(`.${classes.controls}`);
          const expectedGroups = [
            { positionClass: 'MuiInputAdornment-positionStart', buttons: start },
            { positionClass: 'MuiInputAdornment-positionEnd', buttons: end },
          ].filter(({ buttons }) => buttons.length > 0);
          expect(groups).to.have.length(expectedGroups.length);
          expectedGroups.forEach(({ positionClass, buttons }, index) => {
            expect(groups[index]).to.have.class(positionClass);
            expect(Array.from(groups[index].querySelectorAll('button'))).to.deep.equal(buttons);
          });

          if (scrubAreaPosition) {
            expect(scrub!.parentElement).to.have.class(
              scrubAreaPosition === 'start'
                ? 'MuiInputAdornment-positionStart'
                : 'MuiInputAdornment-positionEnd',
            );
            expect(scrub!.closest(`.${classes.controls}`)).to.equal(null);
          }
        },
      );
    });

    it('preserves the input and its adornments when controls move or are removed', async () => {
      function Test({ controlsPosition }: Pick<NumberFieldProps, 'controlsPosition'>) {
        return (
          <NumberField
            label="Amount"
            defaultValue={5}
            controlsPosition={controlsPosition}
            startAdornment={<input aria-label="Prefix" />}
            endAdornment={<input aria-label="Suffix" />}
          />
        );
      }

      const { user, rerender } = render(<Test controlsPosition="end" />);
      const input = screen.getByRole('textbox', { name: 'Amount' });
      const prefix = screen.getByRole('textbox', { name: 'Prefix' });
      const suffix = screen.getByRole('textbox', { name: 'Suffix' });

      await user.clear(input);
      await user.keyboard('8');
      await user.type(prefix, '$');
      await user.type(suffix, 'kg');

      const moveAndCheckControls = async (
        position: NonNullable<NumberFieldProps['controlsPosition']>,
        focusedInput: HTMLElement,
      ) => {
        await user.click(focusedInput);
        rerender(<Test controlsPosition={position} />);

        expect(focusedInput).toHaveFocus();
        expect(screen.getByRole('textbox', { name: 'Amount' })).to.equal(input);
        expect(input).to.have.value('8');
        expect(screen.getByRole('textbox', { name: 'Prefix' })).to.have.value('$');
        expect(screen.getByRole('textbox', { name: 'Suffix' })).to.have.value('kg');
        if (position === false) {
          expect(screen.queryByRole('button', { name: 'Increase' })).to.equal(null);
          expect(screen.queryByRole('button', { name: 'Decrease' })).to.equal(null);
          return;
        }

        const increment = screen.getByRole('button', { name: 'Increase' });
        const decrement = screen.getByRole('button', { name: 'Decrease' });

        expect(increment.closest(`.${classes.controls}`)).to.have.class(
          'MuiInputAdornment-positionEnd',
        );
        expect(decrement.closest(`.${classes.controls}`)).to.have.class(
          position === 'split'
            ? 'MuiInputAdornment-positionStart'
            : 'MuiInputAdornment-positionEnd',
        );
        expect(increment).to.contain(
          screen.getByTestId(position === 'stacked' ? 'KeyboardArrowUpIcon' : 'AddIcon'),
        );
        expect(decrement).to.contain(
          screen.getByTestId(position === 'stacked' ? 'KeyboardArrowDownIcon' : 'RemoveIcon'),
        );

        await user.click(increment);
        expect(input).to.have.value('9');
        await user.click(decrement);
        expect(input).to.have.value('8');
      };

      await moveAndCheckControls('stacked', suffix);
      await moveAndCheckControls('split', prefix);
      await moveAndCheckControls('end', input);
      await moveAndCheckControls(false, suffix);
    });
  });

  // Compare icon edges with an unadorned input's text inset. The cases cover each
  // variant/size and outer controls, scrub-only sides, and controls sharing a side.
  describe.skipIf(isJsdom())('side padding', () => {
    const cases = [
      {
        variant: 'outlined',
        size: 'medium',
        controlsPosition: 'split',
        scrubAreaPosition: 'start',
      },
      { variant: 'outlined', size: 'small', controlsPosition: 'end', scrubAreaPosition: 'start' },
      {
        variant: 'filled',
        size: 'medium',
        controlsPosition: 'stacked',
        scrubAreaPosition: 'start',
      },
      { variant: 'filled', size: 'small', controlsPosition: false, scrubAreaPosition: 'end' },
      { variant: 'standard', size: 'medium', controlsPosition: 'split', scrubAreaPosition: 'end' },
      { variant: 'standard', size: 'small', controlsPosition: false, scrubAreaPosition: 'start' },
    ] satisfies Pick<
      NumberFieldProps,
      'variant' | 'size' | 'controlsPosition' | 'scrubAreaPosition'
    >[];

    cases.forEach(({ variant, size, controlsPosition, scrubAreaPosition }) => {
      it(`aligns ${size} ${variant}, controls=${controlsPosition}, scrub=${scrubAreaPosition}`, () => {
        render(
          <React.Fragment>
            <NumberField label="Plain" variant={variant} size={size} controlsPosition={false} />
            <NumberField
              label="Adorned"
              variant={variant}
              size={size}
              controlsPosition={controlsPosition}
              scrubAreaPosition={scrubAreaPosition}
            />
          </React.Fragment>,
        );
        const plainInput = screen.getByRole('textbox', { name: 'Plain' });
        const plainRoot = plainInput.closest('.MuiInputBase-root')!.getBoundingClientRect();
        const plainRect = plainInput.getBoundingClientRect();
        const plainStyle = getComputedStyle(plainInput);
        const startInset = plainRect.left - plainRoot.left + parseFloat(plainStyle.paddingLeft);
        const endInset = plainRoot.right - plainRect.right + parseFloat(plainStyle.paddingRight);
        const adornedRoot = screen
          .getByRole('textbox', { name: 'Adorned' })
          .closest('.MuiInputBase-root')!;
        const adornedRect = adornedRoot.getBoundingClientRect();
        let startSlot = scrubAreaPosition === 'start' ? classes.scrubArea : null;
        let endSlot = scrubAreaPosition === 'end' ? classes.scrubArea : null;
        if (controlsPosition === 'split') {
          startSlot = classes.decrementButton;
        }
        if (controlsPosition !== false) {
          endSlot = classes.incrementButton;
        }

        if (startSlot) {
          const icon = adornedRoot.querySelector(`.${startSlot} svg`)!.getBoundingClientRect();
          expect(icon.left - adornedRect.left).to.be.closeTo(startInset, 0.5);
        }
        if (endSlot) {
          const icon = adornedRoot.querySelector(`.${endSlot} svg`)!.getBoundingClientRect();
          expect(adornedRect.right - icon.right).to.be.closeTo(endInset, 0.5);
        }
      });
    });
  });

  describe('controls slot', () => {
    it('resolves refs independently for split controls', () => {
      const refs = {
        start: React.createRef<HTMLDivElement>(),
        end: React.createRef<HTMLDivElement>(),
      };
      render(
        <NumberField
          controlsPosition="split"
          slotProps={{ controls: ({ position }) => ({ ref: refs[position] }) }}
        />,
      );

      expect(refs.start.current).not.to.equal(refs.end.current);
      expect(refs.start.current).to.contain(screen.getByRole('button', { name: 'Decrease' }));
      expect(refs.end.current).to.contain(screen.getByRole('button', { name: 'Increase' }));
    });

    it('preserves styles, ref and live render state for slotProps.controls', async () => {
      const ref = React.createRef<HTMLDivElement>();
      const renderAdornment: BaseNumberField.Group.Props['render'] = (props, state) => (
        <section {...props} data-render-value={state.value} />
      );
      const theme = createTheme({
        components: { MuiNumberField: { styleOverrides: { controls: { paddingBottom: 9 } } } },
      });
      const { user } = render(
        <ThemeProvider theme={theme}>
          <NumberField
            defaultValue={5}
            slotProps={{
              controls: ({ position }) => ({
                title: `${position} adornment`,
                ref,
                sx: { paddingTop: '7px' },
                render: renderAdornment,
              }),
            }}
          />
        </ThemeProvider>,
      );
      const adornment = screen.getByTitle('end adornment');

      expect(adornment.tagName).to.equal('SECTION');
      expect(adornment).to.have.class(classes.controls);
      expect(adornment).to.have.class('MuiInputAdornment-positionEnd');
      expect(ref.current).to.equal(adornment);
      expect(getComputedStyle(adornment).paddingTop).to.equal('7px');
      expect(getComputedStyle(adornment).paddingBottom).to.equal('9px');

      await user.click(screen.getByRole('button', { name: 'Increase' }));
      expect(adornment).to.have.attribute('data-render-value', '6');
    });

    it('lets a replacement slot bypass render while preserving the owned buttons', async () => {
      const renderControls = vi.fn(() => <section />);
      const { user } = render(
        <NumberField
          label="Amount"
          defaultValue={5}
          slots={{ controls: TestAdornment }}
          slotProps={{ controls: { render: renderControls, children: 'Replacement content' } }}
        />,
      );
      const controls = screen.getByTestId('custom');
      const increment = screen.getByRole('button', { name: 'Increase' });

      expect(controls).to.contain(increment);
      expect(screen.queryByText('Replacement content')).to.equal(null);
      expect(renderControls).toHaveBeenCalledTimes(0);

      await user.click(increment);
      expect(screen.getByRole('textbox', { name: 'Amount' })).to.have.value('6');
    });
  });
});
