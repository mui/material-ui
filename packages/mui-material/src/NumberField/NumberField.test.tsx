import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { act, createRenderer, screen } from '@mui/internal-test-utils';
import { Field as BaseField } from '@base-ui/react/field';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import type { IconButtonProps } from '@mui/material/IconButton';
import type { FormControlProps } from '@mui/material/FormControl';
import InputAdornment from '@mui/material/InputAdornment';
import type { InputAdornmentProps } from '@mui/material/InputAdornment';
import OutlinedInput from '@mui/material/OutlinedInput';
import type { OutlinedInputProps } from '@mui/material/OutlinedInput';
import NumberField, { numberFieldClasses as classes } from '@mui/material/NumberField';
import type { NumberFieldOwnerState, NumberFieldProps } from '@mui/material/NumberField';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import describeConformance from '../../test/describeConformance';

interface TestSlotProps {
  'data-testid'?: string;
  ownerState?: NumberFieldOwnerState;
  as?: React.ElementType;
}

interface TestNotchedOutlineProps {
  className?: string;
  label?: React.ReactNode;
  notched: boolean;
}

describe('<NumberField />', () => {
  const { render } = createRenderer();

  const TestInput = React.forwardRef<HTMLDivElement, OutlinedInputProps & TestSlotProps>(
    function TestInput(props, ref) {
      return <OutlinedInput {...props} ref={ref} data-testid={props['data-testid'] ?? 'custom'} />;
    },
  );

  const TestHtmlInput = React.forwardRef<
    HTMLInputElement,
    React.ComponentPropsWithoutRef<'input'> & TestSlotProps
  >(function TestHtmlInput(props, ref) {
    const { ownerState, as, ...other } = props;
    return <input {...other} ref={ref} data-testid={props['data-testid'] ?? 'custom'} />;
  });

  const TestFormControl = React.forwardRef<HTMLDivElement, FormControlProps & TestSlotProps>(
    function TestFormControl(props, ref) {
      return <FormControl {...props} ref={ref} data-testid={props['data-testid'] ?? 'custom'} />;
    },
  );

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

  describeConformance(
    <NumberField
      variant="standard"
      label="Amount"
      helperText="Helper text"
      startAdornment="$"
      endAdornment="USD"
    />,
    () => ({
      classes,
      inheritComponent: FormControl,
      render,
      muiName: 'MuiNumberField',
      skip: ['componentProp'],
      refInstanceof: window.HTMLDivElement,
      testVariantProps: { variant: 'outlined' },
      testDeepOverrides: [
        { slotName: 'incrementButton', slotClassName: classes.incrementButton },
        { slotName: 'decrementButton', slotClassName: classes.decrementButton },
        { slotName: 'startAdornment', slotClassName: classes.startAdornment },
        { slotName: 'endAdornment', slotClassName: classes.endAdornment },
      ],
      slots: {
        controls: {
          expectedClassName: classes.controls,
          testWithComponent: TestAdornment,
          testWithElement: 'div',
        },
        root: {
          expectedClassName: classes.root,
          testWithComponent: TestFormControl,
          // Root render tests cover changing the HTML tag while keeping FormControl.
          testWithElement: null,
        },
        input: {
          expectedClassName: classes.input,
          testWithComponent: TestInput,
          testWithElement: null,
        },
        htmlInput: {
          expectedClassName: classes.htmlInput,
          testWithComponent: TestHtmlInput,
          testWithElement: 'input',
        },
        inputLabel: { expectedClassName: classes.inputLabel },
        formHelperText: { expectedClassName: classes.formHelperText },
        incrementButton: {
          expectedClassName: classes.incrementButton,
          testWithComponent: TestIconButton,
          testWithElement: 'button',
        },
        decrementButton: {
          expectedClassName: classes.decrementButton,
          testWithComponent: TestIconButton,
          testWithElement: 'button',
        },
      },
    }),
  );

  // Material props must configure the input and surrounding form controls, while
  // slot callbacks retain the public props and Base UI's resolved behavioral flags.
  describe('Material props and owner state', () => {
    it('applies NumberField theme overrides to the label, helper text and native input', () => {
      const theme = createTheme({
        components: {
          MuiNumberField: {
            styleOverrides: {
              inputLabel: { paddingTop: 7 },
              formHelperText: { marginLeft: 9 },
              root: { [`& .${classes.htmlInput}`]: { paddingTop: 3 } },
            },
          },
        },
      });
      render(
        <ThemeProvider theme={theme}>
          <NumberField label="Amount" helperText="Helper text" />
        </ThemeProvider>,
      );

      expect(
        getComputedStyle(screen.getByText('Amount', { selector: 'label' })).paddingTop,
      ).to.equal('7px');
      expect(getComputedStyle(screen.getByText('Helper text')).marginLeft).to.equal('9px');
      expect(getComputedStyle(screen.getByRole('textbox')).paddingTop).to.equal('3px');
    });

    // Check the rendered Material components and their context-derived classes so
    // forwarding a prop only to the outer FormControl cannot satisfy the tests.
    describe('Material input and form props', () => {
      it('forwards the placeholder to the input element', () => {
        render(<NumberField placeholder="Enter amount" />);

        const input = screen.getByRole('textbox');
        expect(input).to.have.attribute('placeholder', 'Enter amount');
        expect(input.closest(`.${classes.root}`)).not.to.have.attribute('placeholder');
      });

      const variants = [
        { variant: undefined, expectedVariant: 'outlined', inputClass: 'MuiOutlinedInput-root' },
        { variant: 'filled', expectedVariant: 'filled', inputClass: 'MuiFilledInput-root' },
        { variant: 'standard', expectedVariant: 'standard', inputClass: 'MuiInput-root' },
      ] as const satisfies readonly {
        variant: NumberFieldProps['variant'];
        expectedVariant: NonNullable<NumberFieldProps['variant']>;
        inputClass: string;
      }[];

      variants.forEach(({ variant, expectedVariant, inputClass }) => {
        it(`renders the ${expectedVariant} Material input with variant=${variant}`, () => {
          render(<NumberField variant={variant} label="Amount" />);
          const input = screen.getByRole('textbox', { name: 'Amount' });
          const wrapper = input.closest('.MuiInputBase-root');
          expect(wrapper).to.have.class(inputClass);
        });
      });

      it.each([undefined, false, true])(
        'forwards hiddenLabel=%s to the filled input',
        (hiddenLabel) => {
          render(<NumberField variant="filled" hiddenLabel={hiddenLabel} />);
          const input = screen.getByRole('textbox');
          expect(input.closest('.MuiInputBase-hiddenLabel') !== null).to.equal(
            Boolean(hiddenLabel),
          );
        },
      );

      it('forwards size, color, margin, and fullWidth to Material components', () => {
        render(
          <NumberField label="Amount" size="small" color="secondary" margin="normal" fullWidth />,
        );
        const input = screen.getByRole('textbox', { name: 'Amount' });
        const wrapper = input.closest('.MuiInputBase-root')!;
        const root = input.closest(`.${classes.root}`)!;
        expect(root).to.have.class('MuiFormControl-fullWidth');
        expect(root).to.have.class('MuiFormControl-marginNormal');
        expect(wrapper).to.have.class('MuiInputBase-fullWidth');
        expect(wrapper).to.have.class('MuiInputBase-sizeSmall');
        expect(wrapper).to.have.class('MuiInputBase-colorSecondary');
      });

      it.each([
        {
          source: 'FormControl default',
          fieldDefault: undefined,
          size: undefined,
          expected: 'Small',
        },
        {
          source: 'NumberField default',
          fieldDefault: 'medium',
          size: undefined,
          expected: 'Medium',
        },
        { source: 'size prop', fieldDefault: 'small', size: 'medium', expected: 'Medium' },
      ] as const)(
        'uses the $source to size the input and both steppers',
        ({ fieldDefault, size, expected }) => {
          const theme = createTheme({
            components: {
              MuiFormControl: { defaultProps: { size: 'small' } },
              MuiNumberField: { defaultProps: { size: fieldDefault } },
            },
          });
          render(
            <ThemeProvider theme={theme}>
              <NumberField size={size} />
            </ThemeProvider>,
          );

          expect(screen.getByRole('group').classList.contains('MuiInputBase-sizeSmall')).to.equal(
            expected === 'Small',
          );
          for (const name of ['Increase', 'Decrease']) {
            expect(screen.getByRole('button', { name })).to.have.class(
              `MuiIconButton-size${expected}`,
            );
          }
        },
      );

      it('preserves Material error state when Base UI has no validation error', () => {
        render(
          <BaseField.Root invalid={false}>
            <NumberField label="Amount" error />
          </BaseField.Root>,
        );
        const input = screen.getByRole('textbox', { name: 'Amount' });

        expect(input).to.have.attribute('aria-invalid', 'true');
        expect(input.closest('.MuiInputBase-root')).to.have.class('Mui-error');
      });

      it('preserves Base UI validation errors when Material error is false', () => {
        render(
          <BaseField.Root invalid>
            <NumberField label="Amount" error={false} />
          </BaseField.Root>,
        );

        expect(screen.getByRole('textbox', { name: 'Amount' })).to.have.attribute(
          'aria-invalid',
          'true',
        );
      });

      it('shows Base UI validation errors and keeps the helper text linked inside Field.Root', () => {
        render(
          <BaseField.Root invalid>
            <NumberField label="Amount" helperText="Whole euros" />
            <BaseField.Description>Field description</BaseField.Description>
          </BaseField.Root>,
        );
        const input = screen.getByRole('textbox', { name: 'Amount' });
        const helperText = screen.getByText('Whole euros');
        const description = screen.getByText('Field description');

        expect(input.getAttribute('aria-describedby')?.split(' ')).to.have.members([
          helperText.id,
          description.id,
        ]);
        expect(input.closest('.MuiInputBase-root')).to.have.class('Mui-error');
        expect(helperText).to.have.class('Mui-error');
        expect(screen.getByText('Amount', { selector: 'label' })).to.have.class('Mui-error');
      });

      it('keeps the helper text as the only description outside Field.Root', () => {
        render(<NumberField label="Amount" helperText="Whole euros" required />);
        const input = screen.getByRole('textbox', { name: 'Amount' });
        const helperText = screen.getByText('Whole euros');

        expect(input).to.have.attribute('aria-describedby', helperText.id);
        expect(input).to.have.attribute('aria-invalid', 'false');
        expect(helperText).not.to.have.class('Mui-error');
      });
    });

    // Observe the actual notch props through OutlinedInput's public slot so these
    // checks verify NumberField's prop precedence without depending on CSS geometry.
    describe('outlined label and notch', () => {
      const TestNotchedOutline = React.forwardRef<HTMLFieldSetElement, TestNotchedOutlineProps>(
        function TestNotchedOutline({ className, label, notched }, ref) {
          return (
            <fieldset
              ref={ref}
              className={className}
              aria-hidden
              data-testid="outline"
              data-notched={notched}
            >
              <legend>{label}</legend>
            </fieldset>
          );
        },
      );

      [
        { configuration: 'object', shrink: false },
        { configuration: 'callback', shrink: true },
      ].forEach(({ configuration, shrink }) => {
        it(`uses ${configuration} inputLabel.shrink=${shrink} for the outlined notch`, () => {
          render(
            <NumberField
              variant="outlined"
              label="Amount"
              // Make the automatic filled-state notch disagree with the explicit setting.
              defaultValue={shrink ? undefined : 5}
              slotProps={{
                inputLabel: configuration === 'object' ? { shrink } : () => ({ shrink }),
                input: { slots: { notchedOutline: TestNotchedOutline } },
              }}
            />,
          );

          expect(screen.getByText('Amount', { selector: 'label' })).to.have.attribute(
            'data-shrink',
            String(shrink),
          );
          expect(screen.getByTestId('outline')).to.have.attribute('data-notched', String(shrink));
          expect(screen.getByTestId('outline').querySelector('legend')).to.have.text('Amount');
        });
      });

      it('lets an explicit input.notched override inputLabel.shrink', () => {
        render(
          <NumberField
            label="Amount"
            slotProps={{
              inputLabel: { shrink: true },
              input: { notched: false, slots: { notchedOutline: TestNotchedOutline } },
            }}
          />,
        );

        expect(screen.getByTestId('outline')).to.have.attribute('data-notched', 'false');
      });
    });

    // Every slot callback should see normalized field props and resolved flags,
    // while formatted input text must not replace public numeric value props.
    describe('slot callback owner state', () => {
      it('exposes normalized defaults and the generated input ID to every slot callback', () => {
        const callbacks = createSlotCallbacks();
        render(
          <NumberField
            label="Amount"
            helperText="Helper text"
            scrubAreaPosition="start"
            slotProps={callbacks}
          />,
        );
        const input = screen.getByRole('textbox', { name: 'Amount' });

        Object.entries(callbacks).forEach(([slot, callback]) => {
          expect(callback, `slotProps.${slot}`).toHaveBeenCalled();
          expect(callback.mock.lastCall![0], `slotProps.${slot}`).to.include({
            variant: 'outlined',
            size: 'medium',
            color: 'primary',
            controlsPosition: 'end',
            autoFocus: false,
            disabled: false,
            error: false,
            fullWidth: false,
            required: false,
            readOnly: false,
            allowOutOfRange: false,
            allowWheelScrub: false,
            snapOnStep: false,
            scrubbing: false,
            id: input.id,
          });
        });
      });

      [
        { inheritedDisabled: true, required: true, readOnly: false },
        { inheritedDisabled: false, required: false, readOnly: true },
      ].forEach(({ inheritedDisabled, required, readOnly }) => {
        it(`exposes resolved disabled=${inheritedDisabled}, required=${required}, readOnly=${readOnly} to every slot callback`, () => {
          const callbacks = createSlotCallbacks();
          render(
            <BaseField.Root disabled={inheritedDisabled}>
              <NumberField
                label="Amount"
                helperText="Helper text"
                disabled={false}
                required={required}
                readOnly={readOnly}
                scrubAreaPosition="start"
                slotProps={callbacks}
              />
            </BaseField.Root>,
          );

          Object.entries(callbacks).forEach(([slot, callback]) => {
            const isStepper = slot === 'incrementButton' || slot === 'decrementButton';
            expect(callback, `slotProps.${slot}`).toHaveBeenCalled();
            expect(callback.mock.lastCall![0], `slotProps.${slot}`).to.include({
              // A read-only field cannot be stepped, so its steppers are unavailable.
              disabled: isStepper ? inheritedDisabled || readOnly : inheritedDisabled,
              required,
              readOnly,
            });
          });
        });
      });

      it.each([
        { name: 'at the minimum', props: { defaultValue: 0 }, increment: false, decrement: true },
        { name: 'at the maximum', props: { defaultValue: 10 }, increment: true, decrement: false },
        {
          name: 'within the bounds',
          props: { defaultValue: 5 },
          increment: false,
          decrement: false,
        },
        { name: 'empty', props: {}, increment: false, decrement: false },
        {
          name: 'read-only',
          props: { defaultValue: 5, readOnly: true },
          increment: true,
          decrement: true,
        },
        {
          name: 'disabled',
          props: { defaultValue: 5, disabled: true },
          increment: true,
          decrement: true,
        },
      ])(
        'gives stepper slot callbacks the button availability when $name',
        ({ props, increment, decrement }) => {
          const incrementCallback = vi.fn((_ownerState: NumberFieldOwnerState) => ({}));
          const decrementCallback = vi.fn((_ownerState: NumberFieldOwnerState) => ({}));
          const theme = createTheme({
            components: {
              MuiNumberField: {
                styleOverrides: {
                  incrementButton: ({ ownerState }) => ({
                    '--theme-disabled': String(ownerState.disabled),
                  }),
                },
              },
            },
          });
          render(
            <ThemeProvider theme={theme}>
              <NumberField
                label="Amount"
                min={0}
                max={10}
                {...props}
                slotProps={{
                  incrementButton: incrementCallback,
                  decrementButton: decrementCallback,
                }}
              />
            </ThemeProvider>,
          );
          const incrementButton = screen.getByRole<HTMLButtonElement>('button', {
            name: 'Increase',
          });
          const decrementButton = screen.getByRole<HTMLButtonElement>('button', {
            name: 'Decrease',
          });

          expect(incrementCallback.mock.lastCall![0]).to.include({ disabled: increment });
          expect(decrementCallback.mock.lastCall![0]).to.include({ disabled: decrement });
          // The callbacks agree with the rendered buttons and the theme style overrides.
          expect(incrementButton.disabled).to.equal(increment);
          expect(decrementButton.disabled).to.equal(decrement);
          expect(getComputedStyle(incrementButton).getPropertyValue('--theme-disabled')).to.equal(
            String(increment),
          );
        },
      );

      const cases = [
        {
          name: 'numeric value',
          props: { value: 1234.5 },
          expectedValue: 1234.5,
          displayValue: '$1,234.50',
        },
        {
          name: 'uncontrolled default',
          props: { defaultValue: 42 },
          expectedValue: undefined,
          displayValue: '$42.00',
        },
      ] satisfies {
        name: string;
        props: Pick<NumberFieldProps, 'value' | 'defaultValue'>;
        expectedValue: NumberFieldProps['value'];
        displayValue: string;
      }[];

      cases.forEach(({ name, props, expectedValue, displayValue }) => {
        it(`preserves public numeric props alongside formatted text for ${name}`, () => {
          const callbacks = createSlotCallbacks();
          render(
            <NumberField
              label="Amount"
              helperText="Helper text"
              locale="en-US"
              format={{ style: 'currency', currency: 'USD', useGrouping: true }}
              scrubAreaPosition="start"
              {...props}
              slotProps={callbacks}
            />,
          );
          expect(screen.getByRole('textbox', { name: 'Amount' })).to.have.value(displayValue);

          Object.entries(callbacks).forEach(([slot, callback]) => {
            expect(callback, `slotProps.${slot}`).toHaveBeenCalled();
            const ownerState = callback.mock.lastCall![0];
            expect(ownerState.value, `slotProps.${slot}.value`).to.equal(expectedValue);
            expect(ownerState.defaultValue, `slotProps.${slot}.defaultValue`).to.equal(
              'defaultValue' in props ? props.defaultValue : undefined,
            );
          });
        });
      });
    });
  });

  // Keep Base UI's resolved interaction flags aligned with Material's visual state.
  // Slot customization must preserve editing restrictions and native validation.
  describe('behavioral state', () => {
    // Resolved flag updates must reach Material components, including inherited flags.
    describe('prop updates', () => {
      (['NumberField prop', 'Base Field context'] as const).forEach((source) => {
        it(`updates Material disabled state from ${source} after mounting`, async () => {
          function Test() {
            const [disabled, setDisabled] = React.useState(false);
            const field = (
              <NumberField
                label="Amount"
                disabled={source === 'NumberField prop' ? disabled : false}
              />
            );

            return (
              <React.Fragment>
                <button type="button" onClick={() => setDisabled((previous) => !previous)}>
                  Toggle disabled
                </button>
                {source === 'Base Field context' ? (
                  <BaseField.Root disabled={disabled}>{field}</BaseField.Root>
                ) : (
                  field
                )}
              </React.Fragment>
            );
          }

          const { user } = render(<Test />);
          const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Amount' });
          const wrapper = input.closest('.MuiInputBase-root')!;
          const label = screen.getByText('Amount', { selector: 'label' });
          const buttons = screen.getAllByRole<HTMLButtonElement>('button', {
            name: /Increase|Decrease/,
          });
          const toggle = screen.getByRole('button', { name: 'Toggle disabled' });
          const expectDisabledState = (disabled: boolean) => {
            expect(input.disabled).to.equal(disabled);
            expect(wrapper.classList.contains('Mui-disabled')).to.equal(disabled);
            expect(label.classList.contains('Mui-disabled')).to.equal(disabled);
            buttons.forEach((button) => expect(button.disabled).to.equal(disabled));
          };

          expectDisabledState(false);
          await user.click(toggle);
          expectDisabledState(true);
          await user.click(toggle);
          expectDisabledState(false);
        });
      });

      it('updates Material input and button availability when readOnly changes', async () => {
        function Test() {
          const [readOnly, setReadOnly] = React.useState(false);
          return (
            <React.Fragment>
              <button type="button" onClick={() => setReadOnly((previous) => !previous)}>
                Toggle read-only
              </button>
              <NumberField label="Amount" readOnly={readOnly} />
            </React.Fragment>
          );
        }

        const { user } = render(<Test />);
        const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Amount' });
        const wrapper = input.closest('.MuiInputBase-root')!;
        const buttons = screen.getAllByRole<HTMLButtonElement>('button', {
          name: /Increase|Decrease/,
        });
        const toggle = screen.getByRole('button', { name: 'Toggle read-only' });
        const expectReadOnlyState = (readOnly: boolean) => {
          expect(input.readOnly).to.equal(readOnly);
          expect(input.disabled).to.equal(false);
          expect(wrapper.classList.contains('Mui-readOnly')).to.equal(readOnly);
          buttons.forEach((button) => expect(button.disabled).to.equal(readOnly));
        };

        expectReadOnlyState(false);
        await user.click(toggle);
        expectReadOnlyState(true);
        await user.click(toggle);
        expectReadOnlyState(false);
      });
    });
  });

  // Smoke-test delegated behavior through Material's native input and buttons.
  // Base UI owns the parsing, stepping, validation and commit-timing rules.
  describe('Base UI integration', () => {
    it('reports change and commit reasons for button presses, keyboard steps, and text edits', async () => {
      const onValueChange = vi.fn();
      const onValueCommitted = vi.fn();
      const { user } = render(
        <NumberField
          label="Amount"
          defaultValue={5}
          onValueChange={onValueChange}
          onValueCommitted={onValueCommitted}
        />,
      );
      const input = screen.getByRole('textbox', { name: 'Amount' });

      await user.click(screen.getByRole('button', { name: 'Increase' }));
      await user.click(screen.getByRole('button', { name: 'Decrease' }));
      await user.click(input);
      await user.keyboard('{ArrowUp}');
      await user.clear(input);
      await user.tab();
      await user.click(input);
      await user.paste('1');
      await user.keyboard('7');
      await user.tab();

      expect(
        onValueChange.mock.calls.map(([value, details]) => [value, details.reason]),
      ).to.deep.equal([
        [6, 'increment-press'],
        [5, 'decrement-press'],
        [6, 'keyboard'],
        [null, 'input-clear'],
        [1, 'input-paste'],
        [17, 'input-change'],
      ]);
      expect(
        onValueCommitted.mock.calls.map(([value, details]) => [value, details.reason]),
      ).to.deep.equal([
        [6, 'increment-press'],
        [5, 'decrement-press'],
        [6, 'keyboard'],
        [null, 'input-clear'],
        [17, 'input-blur'],
      ]);
    });

    it('forwards stepping and formatting options through the Material input', async () => {
      const onValueChange = vi.fn();
      const { user } = render(
        <NumberField
          label="Amount"
          defaultValue={1.5}
          step={0.5}
          locale="de-DE"
          format={{ minimumFractionDigits: 2, maximumFractionDigits: 2 }}
          onValueChange={onValueChange}
        />,
      );
      const input = screen.getByRole('textbox', { name: 'Amount' });

      expect(input).to.have.value('1,50');
      await user.click(input);
      await user.keyboard('{ArrowUp}');
      expect(input).to.have.value('2,00');

      await user.click(screen.getByRole('button', { name: 'Increase' }));
      expect(input).to.have.value('2,50');
      expect(onValueChange.mock.lastCall![0]).to.equal(2.5);
    });

    it('forwards the modifier steps and step snapping', async () => {
      const { user } = render(
        <React.Fragment>
          <NumberField label="Modifiers" defaultValue={1} smallStep={0.25} largeStep={5} />
          <NumberField label="Snapped" defaultValue={1.3} snapOnStep />
        </React.Fragment>,
      );
      const modifiers = screen.getByRole('textbox', { name: 'Modifiers' });

      await user.click(modifiers);
      await user.keyboard('{Shift>}{ArrowUp}{/Shift}');
      expect(modifiers).to.have.value('6');
      await user.keyboard('{Alt>}{ArrowUp}{/Alt}');
      expect(modifiers).to.have.value('6.25');

      // Without snapping, the step would give 2.3.
      const snapped = screen.getByRole('textbox', { name: 'Snapped' });
      await user.click(snapped);
      await user.keyboard('{ArrowUp}');
      expect(snapped).to.have.value('2');
    });

    it('forwards allowOutOfRange to keep a typed value past the limit', async () => {
      const onValueChange = vi.fn();
      const { user } = render(
        <NumberField label="Amount" max={10} allowOutOfRange onValueChange={onValueChange} />,
      );
      const input = screen.getByRole('textbox', { name: 'Amount' });

      await user.click(input);
      await user.keyboard('15');
      await user.tab();

      expect(input).to.have.value('15');
      expect(onValueChange.mock.lastCall![0]).to.equal(15);
    });

    // Wheel handling attaches a native listener using Base UI's input ref.
    it('connects wheel scrubbing to the visible Material input', async () => {
      const onValueChange = vi.fn();
      const onValueCommitted = vi.fn();
      const { user } = render(
        <NumberField
          label="Amount"
          defaultValue={5}
          step={2}
          allowWheelScrub
          onValueChange={onValueChange}
          onValueCommitted={onValueCommitted}
        />,
      );
      const input = screen.getByRole('textbox', { name: 'Amount' });

      await user.click(input);
      // user-event does not expose wheel gestures.
      act(() => {
        input.dispatchEvent(
          new window.WheelEvent('wheel', {
            bubbles: true,
            cancelable: true,
            deltaY: -1,
          }),
        );
      });

      expect(input).to.have.value('7');
      expect(onValueChange).toHaveBeenCalledExactlyOnceWith(
        7,
        expect.objectContaining({ reason: 'wheel' }),
      );
      expect(onValueCommitted).toHaveBeenCalledExactlyOnceWith(
        7,
        expect.objectContaining({ reason: 'wheel' }),
      );
    });
  });

  // External forms own the visible input for validation and Enter submission, and
  // Base UI's submission input for contributing one raw numeric value.
  describe('form submission', () => {
    it.each([
      { slot: 'input', slotProps: { input: { name: 'price' } } },
      { slot: 'htmlInput', slotProps: { htmlInput: () => ({ name: 'price' }) } },
    ])('submits only the raw value when slotProps.$slot also supplies name', ({ slotProps }) => {
      render(
        <form aria-label="Order">
          <NumberField
            name="price"
            defaultValue={5}
            locale="en-US"
            format={{ style: 'currency', currency: 'EUR' }}
            // @ts-expect-error Exercise slot names supplied by JavaScript callers.
            slotProps={slotProps}
          />
        </form>,
      );

      expect(screen.getByRole('textbox')).to.have.value('€5.00');
      const form = screen.getByRole<HTMLFormElement>('form', { name: 'Order' });
      expect(new FormData(form).getAll('price')).to.deep.equal(['5']);
    });

    it('warns when only an input slot supplies the field name', () => {
      expect(() => {
        render(
          <form aria-label="Order">
            <NumberField
              defaultValue={5}
              // @ts-expect-error Exercise a slot name supplied by a JavaScript caller.
              slotProps={{ htmlInput: { name: 'price' } }}
            />
          </form>,
        );
      }).toWarnDev('MUI: NumberField ignores `name` on its input slots.');

      const form = screen.getByRole<HTMLFormElement>('form', { name: 'Order' });
      expect(Array.from(new FormData(form).entries())).to.deep.equal([]);
    });

    it('submits one raw numeric value to an external form from a formatted field', async () => {
      const submissions: FormData[] = [];
      const { user } = render(
        <React.Fragment>
          <form
            id="number-form"
            onSubmit={(event) => {
              event.preventDefault();
              submissions.push(new FormData(event.currentTarget));
            }}
          >
            <button type="submit">Submit</button>
          </form>
          <NumberField
            label="Amount"
            name="amount"
            form="number-form"
            defaultValue={1234.5}
            locale="en-US"
            format={{ style: 'currency', currency: 'USD', useGrouping: true }}
          />
        </React.Fragment>,
      );

      expect(screen.getByRole('textbox', { name: 'Amount' })).to.have.value('$1,234.50');
      await user.click(screen.getByRole('button', { name: 'Submit' }));

      expect(submissions).to.have.length(1);
      expect(Array.from(submissions[0].entries())).to.deep.equal([['amount', '1234.5']]);
    });

    it('uses visible input validation and Enter submission with an external form', async () => {
      const submissions: FormData[] = [];
      const { user } = render(
        <React.Fragment>
          <form
            id="number-form"
            aria-label="Order"
            onSubmit={(event) => {
              event.preventDefault();
              submissions.push(new FormData(event.currentTarget));
            }}
          >
            <button type="submit">Submit</button>
          </form>
          <NumberField
            label="Amount"
            name="amount"
            form="number-form"
            defaultValue={12}
            slotProps={{ htmlInput: { pattern: '[0-9]' } }}
          />
        </React.Fragment>,
      );
      const form = screen.getByRole<HTMLFormElement>('form', { name: 'Order' });
      const input = screen.getByRole('textbox', { name: 'Amount' });

      // The visible input's pattern must participate in the associated form's validation.
      expect(form.checkValidity()).to.equal(false);
      await user.click(input);
      await user.keyboard('{Enter}');
      expect(submissions).to.have.length(0);

      await user.clear(input);
      await user.keyboard('7');
      expect(form.checkValidity()).to.equal(true);
      await user.keyboard('{Enter}');

      expect(submissions).to.have.length(1);
      expect(Array.from(submissions[0].entries())).to.deep.equal([['amount', '7']]);
    });
  });
});
