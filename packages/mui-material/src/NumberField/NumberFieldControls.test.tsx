import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { createRenderer, isJsdom, screen } from '@mui/internal-test-utils';
import { Field as BaseField } from '@base-ui/react/field';
import type { NumberField as BaseNumberField } from '@base-ui/react/number-field';
import InputAdornment from '@mui/material/InputAdornment';
import type { InputAdornmentProps } from '@mui/material/InputAdornment';
import NumberField, { numberFieldClasses as classes } from '@mui/material/NumberField';
import type { NumberFieldOwnerState } from '@mui/material/NumberField';
import { createTheme, ThemeProvider } from '@mui/material/styles';

interface TestSlotProps {
  'data-testid'?: string;
  ownerState?: NumberFieldOwnerState;
  as?: React.ElementType;
}

describe('<NumberField /> controls', () => {
  const { render } = createRenderer();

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
