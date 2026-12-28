import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { createRenderer, reactMajor, screen } from '@mui/internal-test-utils';
import NumberField, { numberFieldClasses as classes } from '@mui/material/NumberField';
import type { NumberFieldProps } from '@mui/material/NumberField';
import FilledInput from '@mui/material/FilledInput';

describe('<NumberField /> labels and helper text', () => {
  const { render } = createRenderer();

  // These Material-only slots share the field's root state. Rendering another
  // element must retain their FormControl context and accessible input links.
  describe('label and helper text render', () => {
    it('preserves Material styles, refs and accessible links with render elements', () => {
      const labelRef = React.createRef<HTMLLabelElement>();
      const helperRef = React.createRef<HTMLParagraphElement>();
      render(
        <NumberField
          label="Amount"
          helperText="Enter an amount"
          error
          slotProps={{
            inputLabel: { render: <label data-testid="render-label" />, ref: labelRef },
            formHelperText: { render: <p data-testid="render-helper" />, ref: helperRef },
          }}
        />,
      );
      const label = screen.getByTestId('render-label');
      const helper = screen.getByTestId('render-helper');
      const input = screen.getByRole('textbox', { name: 'Amount' });

      expect(label).to.have.class('MuiInputLabel-root');
      expect(label).to.have.class('Mui-error');
      expect(helper).to.have.class('MuiFormHelperText-root');
      expect(helper).to.have.class('Mui-error');
      expect(labelRef.current).to.equal(label);
      expect(helperRef.current).to.equal(helper);
      expect(input).to.have.attribute('aria-describedby', helper.id);
    });

    it('passes live root state to both render callbacks', async () => {
      const { user } = render(
        <NumberField
          label="Amount"
          helperText="Enter an amount"
          defaultValue={5}
          slotProps={{
            inputLabel: {
              render: (props, state) => <label {...props} data-render-value={state.value} />,
            },
            formHelperText: {
              render: (props, state) => <p {...props} data-render-value={state.value} />,
            },
          }}
        />,
      );
      const label = screen.getByText('Amount', { selector: 'label' });
      const helper = screen.getByText('Enter an amount');

      expect(label).to.have.attribute('data-render-value', '5');
      expect(helper).to.have.attribute('data-render-value', '5');

      await user.click(screen.getByRole('textbox', { name: 'Amount' }));
      await user.keyboard('{ArrowUp}');

      expect(label).to.have.attribute('data-render-value', '6');
      expect(helper).to.have.attribute('data-render-value', '6');
    });

    it.each(['element', 'callback'] as const)(
      'does not add Base UI state attributes to Material-owned slots with a %s render',
      (configuration) => {
        const renderAs = (Tag: 'label' | 'p' | 'div') =>
          configuration === 'element'
            ? { render: <Tag /> }
            : {
                render: (props: React.HTMLAttributes<HTMLElement>) => <Tag {...props} />,
              };
        const { container } = render(
          <NumberField
            disabled
            label="Amount"
            helperText="Enter an amount"
            defaultValue={5}
            slotProps={{
              inputLabel: renderAs('label'),
              formHelperText: renderAs('p'),
              controls: renderAs('div'),
            }}
          />,
        );
        const input = screen.getByRole('textbox', { name: 'Amount' });

        [
          screen.getByText('Amount', { selector: 'label' }),
          screen.getByText('Enter an amount'),
          container.querySelector(`.${classes.controls}`)!,
        ].forEach((element) => {
          expect(element).not.to.have.attribute('data-disabled');
        });
        // The parts Base UI owns keep their attributes.
        expect(input).to.have.attribute('data-disabled');
      },
    );

    it('uses the replacement label and helper text for the accessible name and description', () => {
      function CustomLabel({ children, htmlFor }: React.ComponentProps<'label'>) {
        return (
          <label htmlFor={htmlFor} data-testid="replacement-label">
            {children}
          </label>
        );
      }
      const renderLabel = vi.fn(() => <label />);
      const renderHelper = vi.fn(() => <p />);
      render(
        <NumberField
          label="Amount"
          helperText="Enter an amount"
          slots={{ inputLabel: CustomLabel, formHelperText: 'aside' }}
          slotProps={{
            inputLabel: { render: renderLabel },
            formHelperText: { render: renderHelper },
          }}
        />,
      );

      const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Amount' });
      expect(input.labels?.[0]).to.equal(screen.getByTestId('replacement-label'));
      expect(screen.getByRole('complementary')).to.have.text('Enter an amount');
      expect(input).toHaveAccessibleDescription('Enter an amount');
      expect(renderLabel).not.toHaveBeenCalled();
      expect(renderHelper).not.toHaveBeenCalled();
    });
  });

  // NumberField owns the label/helper relationships and the visible input's focus
  // entry points. Cover that wiring without repeating state styling or SSR checks.
  describe('labels, helper text and focus', () => {
    it.each<{
      name: string;
      props: Partial<NumberFieldProps>;
      inputId: string;
      helperId?: string;
    }>([
      {
        name: 'the field ID',
        // An explicit undefined slot ID keeps the generated helper text ID.
        props: { id: 'amount', slotProps: { formHelperText: { id: undefined } } },
        inputId: 'amount',
      },
      {
        name: 'the native input slot ID over the field ID',
        props: { id: 'amount', slotProps: { htmlInput: { id: 'slot-id' } } },
        inputId: 'slot-id',
      },
      {
        name: 'the IDs on render elements over the slot IDs',
        props: {
          id: 'amount',
          slotProps: {
            htmlInput: { id: 'slot-input', render: <input id="quantity" /> },
            formHelperText: { id: 'slot-help', render: <p id="quantity-help" /> },
          },
        },
        inputId: 'quantity',
        helperId: 'quantity-help',
      },
      {
        name: 'a helper text ID from object slot props',
        props: { id: 'amount', slotProps: { formHelperText: { id: 'amount-help' } } },
        inputId: 'amount',
        helperId: 'amount-help',
      },
      {
        name: 'a helper text ID from callback slot props',
        props: {
          id: 'amount',
          slotProps: { formHelperText: (ownerState) => ({ id: `${ownerState.id}-help` }) },
        },
        inputId: 'amount',
        helperId: 'amount-help',
      },
    ])(
      'links the input, label, helper text and steppers using $name',
      async ({ props, inputId, helperId }) => {
        const { user } = render(
          <NumberField label="Amount" helperText="Maximum 10" defaultValue={5} {...props} />,
        );
        const input = screen.getByRole('textbox', { name: 'Amount' });
        const helper = screen.getByText('Maximum 10');

        expect(input).to.have.attribute('id', inputId);
        if (helperId) {
          expect(helper).to.have.attribute('id', helperId);
        }
        expect(input).to.have.attribute('aria-describedby', helper.id);
        expect(input).toHaveAccessibleDescription('Maximum 10');
        for (const button of screen.getAllByRole('button')) {
          expect(button).to.have.attribute('aria-controls', inputId);
        }
        await user.click(screen.getByText('Amount', { selector: 'label' }));
        expect(document.activeElement).to.equal(input);
      },
    );

    it.each([
      ['input', 'with', 'Maximum 10'],
      ['input', 'without', undefined],
      ['htmlInput', 'with', 'Maximum 10'],
      ['htmlInput', 'without', undefined],
    ] as const)('adds %s slot aria-describedby IDs %s helper text', (slot, _, helperText) => {
      render(
        <React.Fragment>
          <NumberField
            label="Quantity"
            helperText={helperText}
            slotProps={{ [slot]: { 'aria-describedby': 'quantity-note' } }}
          />
          <p id="quantity-note">Sold in packs</p>
        </React.Fragment>,
      );

      const input = screen.getByRole('textbox', { name: 'Quantity' });
      const ids = input.getAttribute('aria-describedby')?.split(' ');
      expect(ids).to.include('quantity-note');
      expect(ids).to.have.length(helperText ? 2 : 1);
      expect(input).toHaveAccessibleDescription(
        helperText ? `${helperText} Sold in packs` : 'Sold in packs',
      );
    });

    it('sends the top-level ARIA props to the native input', () => {
      render(
        <React.Fragment>
          <NumberField
            aria-label="Quantity"
            aria-describedby="quantity-note"
            helperText="Whole items"
            data-testid="root"
          />
          <NumberField label="Amount" aria-labelledby="price-name" />
          <span id="price-name">Price</span>
          <p id="quantity-note">Sold in packs</p>
        </React.Fragment>,
      );

      const quantity = screen.getByRole('textbox', { name: 'Quantity' });
      expect(quantity).toHaveAccessibleDescription('Whole items Sold in packs');
      const root = screen.getByTestId('root');
      expect(root).not.to.have.attribute('aria-label');
      expect(root).not.to.have.attribute('aria-describedby');
      // aria-labelledby takes precedence over the visible label.
      expect(screen.getByRole('textbox', { name: 'Price' })).to.have.attribute(
        'aria-labelledby',
        'price-name',
      );
    });

    it('lets slotProps.htmlInput override the top-level aria-label and aria-labelledby', () => {
      render(
        <React.Fragment>
          <NumberField aria-label="Top" slotProps={{ htmlInput: { 'aria-label': 'Slot' } }} />
          <NumberField
            aria-labelledby="top-name"
            slotProps={{ htmlInput: { 'aria-labelledby': 'slot-name' } }}
          />
          <span id="top-name">Top name</span>
          <span id="slot-name">Slot name</span>
        </React.Fragment>,
      );

      expect(screen.getByRole('textbox', { name: 'Slot' })).not.to.equal(null);
      expect(screen.getByRole('textbox', { name: 'Slot name' })).not.to.equal(null);
    });

    it.each<{ source: string; name: string; props: NumberFieldProps }>([
      { source: 'the label', name: 'Quantity', props: { label: 'Quantity' } },
      {
        source: 'aria-label over the label',
        name: 'Total',
        props: { label: 'Quantity', 'aria-label': 'Total' },
      },
      {
        source: 'aria-labelledby over aria-label',
        name: 'Price name',
        props: { label: 'Quantity', 'aria-label': 'Total', 'aria-labelledby': 'price-name' },
      },
      {
        source: 'the label with a custom id',
        name: 'Quantity',
        props: { label: 'Quantity', slotProps: { inputLabel: { id: 'custom-label' } } },
      },
      {
        // A replacement input renders inside its own Group.
        source: 'the label with a replacement input',
        name: 'Quantity',
        props: { label: 'Quantity', slots: { input: FilledInput } },
      },
    ])('names the input group from $source', ({ name, props }) => {
      render(
        <React.Fragment>
          <NumberField {...props} />
          <span id="price-name">Price name</span>
        </React.Fragment>,
      );

      expect(screen.getByRole('group', { name })).not.to.equal(null);
    });

    it('lets the input root slot props rename the group', () => {
      render(
        <NumberField
          label="Quantity"
          slotProps={{
            input: { slotProps: { root: { 'aria-label': 'Root', 'aria-labelledby': undefined } } },
          }}
        />,
      );

      expect(screen.getByRole('group', { name: 'Root' })).not.to.equal(null);
    });

    // A Server Component can pass a `render` element in a lazy wrapper.
    it.skipIf(reactMajor < 19)('links the IDs on lazy render elements', () => {
      function lazy(element: React.ReactElement) {
        return {
          $$typeof: Symbol.for('react.lazy'),
          _payload: element,
          _init: (payload: React.ReactElement) => payload,
        } as unknown as React.ReactElement;
      }
      render(
        <NumberField
          label="Quantity"
          helperText="Maximum 10"
          slotProps={{
            htmlInput: { render: lazy(<input id="quantity" />) },
            formHelperText: { render: lazy(<p id="quantity-help" />) },
          }}
        />,
      );

      const input = screen.getByRole('textbox', { name: 'Quantity' });
      expect(input).to.have.attribute('id', 'quantity');
      expect(input).to.have.attribute('aria-describedby', 'quantity-help');
      for (const button of screen.getAllByRole('button')) {
        expect(button).to.have.attribute('aria-controls', 'quantity');
      }
    });

    it('renders zero as label and helper content', () => {
      render(<NumberField label={0} helperText={0} />);

      expect(screen.getByRole('textbox', { name: '0' })).toHaveAccessibleDescription('0');
    });

    it.each(['', null, undefined, false, true])(
      'omits the helper text and its input association for helperText=%j',
      (helperText) => {
        const { container } = render(
          <NumberField
            label="Amount"
            helperText={helperText}
            slotProps={{ formHelperText: { id: 'help' } }}
          />,
        );

        expect(container.querySelector(`.${classes.formHelperText}`)).to.equal(null);
        expect(screen.getByRole('textbox', { name: 'Amount' })).not.to.have.attribute(
          'aria-describedby',
        );
      },
    );

    it.each(['', null, undefined, false, true])(
      'omits the label and the outline notch for label=%j',
      (label) => {
        const { container } = render(
          <NumberField
            label={label}
            required
            defaultValue={5}
            slotProps={{ htmlInput: { 'aria-label': 'Amount' } }}
          />,
        );

        expect(container.querySelector('label')).to.equal(null);
        // The notch keeps its no-label form, without a gap in the border or a required marker.
        expect(container.querySelector('legend > span')).to.have.class('notranslate');
        expect(container.querySelector('legend')?.textContent).not.to.include('*');
      },
    );

    it('adds and removes label and helper content without leaving dangling associations', async () => {
      function Test() {
        const [showContent, setShowContent] = React.useState(false);

        return (
          <React.Fragment>
            <button type="button" onClick={() => setShowContent((previous) => !previous)}>
              Toggle label and helper
            </button>
            <NumberField
              label={showContent ? 'Amount' : ''}
              helperText={showContent ? <em>Enter the quantity</em> : ''}
              slotProps={{ htmlInput: { 'aria-label': showContent ? undefined : 'Amount' } }}
            />
          </React.Fragment>
        );
      }

      const { user } = render(<Test />);
      const input = screen.getByRole('textbox', { name: 'Amount' });
      const root = input.closest(`.${classes.root}`)!;
      const toggle = screen.getByRole('button', { name: 'Toggle label and helper' });
      const expectNoContent = () => {
        expect(root.querySelector('label')).to.equal(null);
        expect(root.querySelector('.MuiFormHelperText-root')).to.equal(null);
        expect(input).not.to.have.attribute('aria-describedby');
      };

      expectNoContent();
      await user.click(toggle);

      expect(screen.getByRole('textbox', { name: 'Amount' })).to.equal(input);
      expect(input).not.to.have.attribute('aria-label');
      expect(screen.getByText('Amount', { selector: 'label' })).to.have.attribute('for', input.id);
      expect(input).toHaveAccessibleDescription('Enter the quantity');

      await user.click(toggle);

      expect(screen.getByRole('textbox', { name: 'Amount' })).to.equal(input);
      expectNoContent();
      expect(input).toHaveAccessibleDescription('');
    });

    it('autofocuses the visible input', () => {
      render(<NumberField label="Amount" autoFocus />);
      const input = screen.getByRole('textbox', { name: 'Amount' });
      expect(document.activeElement).to.equal(input);
    });

    it('provides one tab stop and allows consumer inputRef focus', async () => {
      const inputRef = React.createRef<HTMLInputElement>();
      const { user } = render(
        <React.Fragment>
          <button type="button" onClick={() => inputRef.current?.focus()}>
            Focus amount
          </button>
          <NumberField label="Amount" inputRef={inputRef} />
          <button type="button">After</button>
        </React.Fragment>,
      );
      const input = screen.getByRole('textbox', { name: 'Amount' });
      const focusButton = screen.getByRole('button', { name: 'Focus amount' });

      await user.tab();
      expect(document.activeElement).to.equal(focusButton);
      await user.tab();
      expect(document.activeElement).to.equal(input);
      await user.tab();
      expect(document.activeElement).to.equal(screen.getByRole('button', { name: 'After' }));
      await user.tab({ shift: true });
      expect(document.activeElement).to.equal(input);

      await user.click(focusButton);
      expect(document.activeElement).to.equal(input);
    });
  });
});
