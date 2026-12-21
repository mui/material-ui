import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { createRenderer, reactMajor, screen } from '@mui/internal-test-utils';
import NumberField, { numberFieldClasses as classes } from '@mui/material/NumberField';
import type { NumberFieldOwnerState, NumberFieldProps } from '@mui/material/NumberField';

describe('<NumberField /> server rendering', () => {
  const { renderToString } = createRenderer();

  // FormControl needs the initial filled/adorned state in server markup so labels
  // render correctly before effects run and stay stable during hydration.
  // These tests set `id` so React 17, which has no `React.useId`, still links the label in server markup.
  // Generated IDs are covered separately.
  describe('server rendering', () => {
    function expectStableHydration(
      hydrate: () => void,
      { displayValue, shrink }: { displayValue: string; shrink: boolean },
    ) {
      const input = screen.getByRole('textbox', { name: 'Amount' });
      const label = screen.getByText('Amount', { selector: 'label' });

      // Check server markup before client effects can initialize FormControl.
      expect(input).to.have.value(displayValue);
      expect(label).to.have.attribute('data-shrink', String(shrink));

      hydrate();

      expect(screen.getByRole('textbox', { name: 'Amount' })).to.equal(input);
      expect(screen.getByText('Amount', { selector: 'label' })).to.equal(label);
      expect(input).to.have.value(displayValue);
      expect(label).to.have.attribute('data-shrink', String(shrink));
    }

    it('preserves initial FormControl label state with render through hydration', () => {
      const { hydrate } = renderToString(
        <NumberField id="amount" label="Amount" defaultValue={5} render={<section />} />,
      );
      expectStableHydration(hydrate, { displayValue: '5', shrink: true });
    });

    // Initial values, including zero and empty values, must determine label shrink
    // before hydration, without relying on client-side FormControl updates.
    describe('initial value', () => {
      const cases = [
        { name: 'value=0', props: { value: 0 }, displayValue: '0', shrink: true },
        {
          name: 'defaultValue=42',
          props: { defaultValue: 42 },
          displayValue: '42',
          shrink: true,
        },
        {
          name: 'defaultValue=undefined',
          props: { defaultValue: undefined },
          displayValue: '',
          shrink: false,
        },
      ] satisfies {
        name: string;
        props: Pick<NumberFieldProps, 'value' | 'defaultValue'>;
        displayValue: string;
        shrink: boolean;
      }[];

      cases.forEach(({ name, props, displayValue, shrink }) => {
        it(`initializes label shrink before hydration with ${name}`, () => {
          const { hydrate } = renderToString(<NumberField id="amount" label="Amount" {...props} />);

          expectStableHydration(hydrate, { displayValue, shrink });
        });
      });
    });

    // Formatting must already appear in server markup, and the same formatted value
    // must initialize FormControl's filled state when the client hydrates it.
    describe('formatted initial values', () => {
      it('preserves formatted initial text through hydration', () => {
        const { hydrate } = renderToString(
          <NumberField
            id="amount"
            label="Amount"
            defaultValue={1234.5}
            locale="de-DE"
            format={{ useGrouping: true, minimumFractionDigits: 2, maximumFractionDigits: 2 }}
          />,
        );

        expectStableHydration(hydrate, { displayValue: '1.234,50', shrink: true });
      });
    });

    // NumberField's composed start adornments must initialize label shrink on the server.
    describe('adornments', () => {
      it.each([
        { props: { scrubAreaPosition: 'start' }, shrink: true },
        { props: { scrubAreaPosition: 'end' }, shrink: false },
        { props: { controlsPosition: 'split' }, shrink: true },
        { props: { controlsPosition: 'stacked' }, shrink: false },
        { props: { startAdornment: '' }, shrink: false },
      ] as const)(
        'preserves label shrink=$shrink through hydration with $props',
        ({ props, shrink }) => {
          const { hydrate } = renderToString(<NumberField id="amount" label="Amount" {...props} />);
          expectStableHydration(hydrate, { displayValue: '', shrink });
        },
      );

      it('resolves slot callbacks once alongside a server-rendered start adornment', () => {
        const getInputProps = vi.fn((ownerState: NumberFieldOwnerState) => ({
          className: ownerState.disabled ? 'disabled-input' : undefined,
        }));
        const getInputLabelProps = vi.fn((ownerState: NumberFieldOwnerState) => ({
          className: ownerState.disabled ? 'disabled-label' : undefined,
        }));
        const getHelperTextProps = vi.fn(() => ({ id: 'amount-help' }));
        const { hydrate } = renderToString(
          <NumberField
            id="amount"
            label="Amount"
            helperText="Enter the quantity"
            startAdornment={0}
            disabled
            slotProps={{
              input: getInputProps,
              inputLabel: getInputLabelProps,
              formHelperText: getHelperTextProps,
            }}
          />,
        );
        // Assert server evaluation counts before hydration can trigger additional renders.
        expect(getInputProps).toHaveBeenCalledTimes(1);
        expect(getInputLabelProps).toHaveBeenCalledTimes(1);
        expect(getHelperTextProps).toHaveBeenCalledTimes(1);
        const adornmentNode = screen.getByText('0');
        const input = screen.getByRole('textbox', { name: 'Amount' });
        expect(input.closest('.disabled-input')).to.contain(adornmentNode);
        expect(screen.getByText('Amount', { selector: 'label' })).to.have.class('disabled-label');
        expect(input).toHaveAccessibleDescription('Enter the quantity');

        expectStableHydration(hydrate, { displayValue: '', shrink: true });
        expect(screen.getByText('0')).to.equal(adornmentNode);
      });

      it('does not shrink an empty server-rendered label with a falsy start and an end adornment', () => {
        const { hydrate } = renderToString(
          <NumberField id="amount" label="Amount" startAdornment={false} endAdornment="kg" />,
        );
        const adornmentNode = screen.getByText('kg');
        const group = screen.getByRole('group');
        expect(group.querySelector(`.${classes.startAdornment}`)).to.equal(null);
        expect(group.querySelector(`.${classes.endAdornment}`)).to.contain(adornmentNode);

        expectStableHydration(hydrate, { displayValue: '', shrink: false });
        expect(screen.getByText('kg')).to.equal(adornmentNode);
      });
    });

    // Generated IDs must retain their label/helper associations through hydration
    // without depending on React's ID format.
    describe('generated IDs and associations', () => {
      // React 17 has no `React.useId`, so the server cannot render the client IDs.
      it.skipIf(reactMajor < 18)('preserves input, label and helper IDs through hydration', () => {
        const { hydrate } = renderToString(<NumberField label="Amount" helperText="Helper text" />);
        const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Amount' });
        const label = screen.getByText('Amount', { selector: 'label' });
        const helper = screen.getByText('Helper text');
        const inputId = input.id;
        const labelId = label.id;
        const helperId = helper.id;
        expect(inputId).not.to.equal('');
        expect(labelId).not.to.equal('');
        expect(helperId).not.to.equal('');

        const expectAssociations = () => {
          expect(screen.getByRole('textbox', { name: 'Amount' })).to.equal(input);
          expect(screen.getByText('Amount', { selector: 'label' })).to.equal(label);
          expect(screen.getByText('Helper text')).to.equal(helper);
          expect(input).to.have.attribute('id', inputId);
          expect(label).to.have.attribute('id', labelId);
          expect(helper).to.have.attribute('id', helperId);
          expect(label).to.have.attribute('for', inputId);
          expect(input).to.have.attribute('aria-describedby', helperId);
          expect(input).toHaveAccessibleDescription('Helper text');
        };

        expectAssociations();
        hydrate();
        expectAssociations();
      });
    });
  });
});
