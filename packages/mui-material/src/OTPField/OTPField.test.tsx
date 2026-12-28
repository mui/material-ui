import * as React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Field } from '@base-ui/react/field';
import { act, createRenderer, isJsdom, reactMajor, screen, within } from '@mui/internal-test-utils';
import { formControlClasses, useFormControl } from '@mui/material/FormControl';
import { formHelperTextClasses } from '@mui/material/FormHelperText';
import { formLabelClasses } from '@mui/material/FormLabel';
import { inputBaseClasses } from '@mui/material/InputBase';
import { createTheme, StyledEngineProvider, ThemeProvider } from '@mui/material/styles';
import type { OTPFieldOwnerState, OTPFieldProps } from '@mui/material/OTPField';
import OTPField, { otpFieldClasses as classes } from '@mui/material/OTPField';
import OTPFieldInput from '@mui/material/OTPFieldInput';
import OTPFieldSeparator from '@mui/material/OTPFieldSeparator';
import describeConformance from '../../test/describeConformance';

describe('<OTPField />', () => {
  const { render, renderToString } = createRenderer();

  describeConformance(<OTPField label="PIN" helperText="Six digits" length={2} />, () => ({
    classes,
    render,
    muiName: 'MuiOTPField',
    refInstanceof: window.HTMLDivElement,
    testVariantProps: { mask: true },
    skip: ['componentProp'],
    slots: {
      root: { expectedClassName: classes.root, testWithElement: 'div' },
      label: { expectedClassName: classes.label, testWithElement: 'label' },
      group: { expectedClassName: classes.group, testWithElement: 'div' },
      formHelperText: { expectedClassName: classes.formHelperText, testWithElement: 'p' },
    },
  }));

  describe('structure', () => {
    it.each([
      [6, undefined],
      [4, 4],
    ])('renders %i character inputs when length is %s', (count, length) => {
      render(<OTPField label="Verification code" length={length} />);

      const group = screen.getByRole('group', { name: 'Verification code' });
      expect(within(group).getAllByRole('textbox')).to.have.lengthOf(count);
    });

    it('applies the group class to the input group', () => {
      render(<OTPField label="Verification code" classes={{ group: 'custom-group' }} />);

      const group = screen.getByRole('group', { name: 'Verification code' });
      expect(group).to.have.class(classes.group).and.have.class('custom-group');
    });

    it('renders zero as label and helper content', () => {
      render(<OTPField label={0} helperText={0} length={2} />);

      const group = screen.getByRole('group', { name: '0' });
      expect(group).toHaveAccessibleDescription('0');
      expect(within(group).getAllByRole('textbox')[0]).toHaveAccessibleName('0');
    });

    it.each(['', null, undefined, false, true])(
      'omits the label and helper text and falls back to getAriaLabel for %j',
      (content) => {
        const { container } = render(
          <OTPField
            label={content}
            helperText={content}
            length={2}
            getAriaLabel={(position, length) => `Digit ${position} of ${length}`}
          />,
        );

        expect(container.querySelector(`.${classes.label}`)).to.equal(null);
        expect(container.querySelector(`.${classes.formHelperText}`)).to.equal(null);
        const group = screen.getByRole('group');
        expect(group).not.to.have.attribute('aria-labelledby');
        expect(group).not.to.have.attribute('aria-describedby');
        const [first, second] = within(group).getAllByRole('textbox');
        expect(first).toHaveAccessibleName('Digit 1 of 2');
        expect(second).toHaveAccessibleName('Digit 2 of 2');
        expect(first).not.to.have.attribute('aria-describedby');
      },
    );
  });

  describe('composition', () => {
    it('highlights only the first empty box when focus is redirected there', async () => {
      const { user } = render(<OTPField label="Code" length={2} />);
      const [first, second] = screen.getAllByRole('textbox');

      await user.click(second);

      expect(first.parentElement).to.have.class(inputBaseClasses.focused);
      expect(second.parentElement).not.to.have.class(inputBaseClasses.focused);
      expect(screen.getByText('Code')).to.have.class(formLabelClasses.focused);
    });

    it.each([true, false])(
      'applies focused={%s} to the edited character and then the first empty character on blur',
      async (focused) => {
        const { user } = render(
          <OTPField label="Code" length={2} defaultValue="1" focused={focused} />,
        );
        const group = screen.getByRole('group');
        const [first, second] = within(group).getAllByRole('textbox');
        const highlightedBoxes = () =>
          Array.from(group.querySelectorAll(`.${inputBaseClasses.focused}`));

        await user.click(first);
        expect(highlightedBoxes()).to.deep.equal(focused ? [first.parentElement] : []);
        await user.tab();
        expect(highlightedBoxes()).to.deep.equal(focused ? [second.parentElement] : []);
      },
    );

    it.skipIf(isJsdom())(
      'highlights the autofocused character in a partially filled code after hydration',
      () => {
        const { hydrate } = renderToString(
          <OTPField label="Code" defaultValue="1" length={2} autoFocus />,
        );
        const [first, second] = screen.getAllByRole<HTMLInputElement>('textbox');
        act(() => first.focus());
        act(() => {
          hydrate();
        });

        expect(first.parentElement).to.have.class(inputBaseClasses.focused);
        expect(second.parentElement).not.to.have.class(inputBaseClasses.focused);
        act(() => first.blur());
      },
    );

    it('shares the FormControl theme defaults and active character with a custom outline slot', () => {
      function CharacterOutline() {
        const field = useFormControl();
        return field?.focused ? <span data-testid="active-outline" data-size={field.size} /> : null;
      }
      const theme = createTheme({
        components: {
          MuiFormControl: { defaultProps: { focused: true, size: 'small' } },
          MuiOutlinedInput: { defaultProps: { slots: { notchedOutline: CharacterOutline } } },
        },
      });
      render(
        <ThemeProvider theme={theme}>
          <OTPField label="Code" length={2} defaultValue="1" />
        </ThemeProvider>,
      );

      const outline = screen.getByTestId('active-outline');
      const second = screen.getByRole('textbox', { name: 'Character 2 of 2' });
      expect(second.parentElement).to.contain(outline);
      expect(outline).to.have.attribute('data-size', 'small');
    });

    it('passes the resolved input color and OTP focus handler to a themed input slot', async () => {
      const ThemeInput = React.forwardRef<
        HTMLInputElement,
        React.ComponentPropsWithoutRef<'input'> & { ownerState?: { color?: string } }
      >(function ThemeInput({ ownerState, ...props }, ref) {
        return <input {...props} ref={ref} data-color={ownerState?.color} />;
      });
      const theme = createTheme({
        components: {
          MuiOutlinedInput: { defaultProps: { color: 'secondary', slots: { input: ThemeInput } } },
        },
      });
      const handleFocus = vi.fn();
      const { user } = render(
        <ThemeProvider theme={theme}>
          <OTPField length={2} label="Code" color="success">
            <OTPFieldInput />
            <OTPFieldInput onFocus={handleFocus} />
          </OTPField>
        </ThemeProvider>,
      );
      const [first, second] = screen.getAllByRole('textbox');
      expect(second).to.have.attribute('data-color', 'secondary');
      await user.click(second);
      expect(handleFocus).toHaveBeenCalledWith(expect.objectContaining({ target: second }));
      expect(first).toHaveFocus();
    });

    it.each([
      ['outlined', 'MuiOutlinedInput'],
      ['filled', 'MuiFilledInput'],
      ['standard', 'MuiInput'],
    ] as const)(
      'runs the theme input handlers of the %s variant after the OTP handlers',
      async (variant, variantName) => {
        const calls: string[] = [];
        const record = (name: string) => () => {
          calls.push(name);
        };
        const theme = createTheme({
          components: {
            MuiInputBase: {
              defaultProps: {
                slotProps: {
                  input: {
                    onChange: record('theme base change'),
                    className: 'theme-base-input',
                    autoComplete: 'on',
                  },
                },
              },
            },
            [variantName]: {
              defaultProps: {
                slotProps: {
                  input: {
                    onKeyDown: record('theme variant keydown'),
                    onPaste: record('theme variant paste'),
                    inputMode: 'text',
                  },
                },
              },
            },
          },
        });
        const { user } = render(
          <ThemeProvider theme={theme}>
            <OTPField
              label="Code"
              length={3}
              variant={variant}
              onValueChange={(value) => calls.push(`value ${value}`)}
            >
              <OTPFieldInput onKeyDown={record('consumer keydown')} />
              <OTPFieldInput />
              <OTPFieldInput />
            </OTPField>
          </ThemeProvider>,
        );
        const [first] = screen.getAllByRole('textbox');

        await user.click(first);
        await user.keyboard('1');
        await user.paste('23');

        expect(calls).to.deep.equal([
          'consumer keydown',
          'theme variant keydown',
          'value 1',
          'theme base change',
          'value 123',
          'theme variant paste',
        ]);
        expect(first).to.have.class('theme-base-input');
        // Base UI's attributes win over the theme's.
        expect(first).to.have.attribute('autocomplete', 'one-time-code');
        expect(first).to.have.attribute('inputmode', 'numeric');
      },
    );

    it('calls onFocus and onBlur only when focus enters and leaves the field', async () => {
      const handleFocus = vi.fn();
      const handleBlur = vi.fn();
      const { user } = render(
        <React.Fragment>
          <OTPField label="Code" length={3} onFocus={handleFocus} onBlur={handleBlur} />
          <button type="button">Next</button>
        </React.Fragment>,
      );

      await user.click(screen.getAllByRole('textbox')[0]);
      await user.keyboard('12');
      expect(handleFocus).toHaveBeenCalledTimes(1);
      expect(handleBlur).toHaveBeenCalledTimes(0);

      await user.tab();
      expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus();
      expect(handleBlur).toHaveBeenCalledTimes(1);
    });

    it('forwards the value and validation props to Base UI', async () => {
      const onValueChange = vi.fn();
      const onValueComplete = vi.fn();
      const onValueInvalid = vi.fn();
      const { user } = render(
        <OTPField
          label="Code"
          length={2}
          mask
          validationType="alpha"
          normalizeValue={(value) => value.toUpperCase()}
          onValueChange={onValueChange}
          onValueComplete={onValueComplete}
          onValueInvalid={onValueInvalid}
        />,
      );
      const first = screen.getByRole('group', { name: 'Code' }).querySelector('input')!;
      expect(first).to.have.attribute('type', 'password');

      await user.click(first);
      await user.keyboard('1ab');
      expect(onValueInvalid.mock.calls[0][0]).to.equal('1');
      expect(onValueChange.mock.lastCall?.[0]).to.equal('AB');
      expect(onValueComplete).toHaveBeenCalledTimes(1);
      expect(onValueComplete.mock.calls[0][0]).to.equal('AB');
    });

    it('forwards the form, autofill, keyboard, and read-only props to Base UI', async () => {
      const handleSubmit = vi.fn((event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        return new FormData(event.currentTarget).get('code');
      });
      const { user, container } = render(
        <React.Fragment>
          <form id="verify" onSubmit={handleSubmit} />
          <OTPField
            label="Code"
            length={2}
            name="code"
            form="verify"
            autoComplete="off"
            inputMode="text"
            autoSubmit
          />
          <OTPField label="Read-only code" length={2} defaultValue="1" readOnly />
        </React.Fragment>,
      );
      const [first, second] = within(screen.getByRole('group', { name: 'Code' })).getAllByRole(
        'textbox',
      );
      // Base UI defaults to `one-time-code` and the numeric keyboard.
      expect(first).to.have.attribute('autocomplete', 'off');
      expect(second).to.have.attribute('inputmode', 'text');
      expect(container.querySelector('input[name="code"]')).to.have.attribute('form', 'verify');

      await user.click(first);
      await user.keyboard('12');
      expect(handleSubmit.mock.results.map((result) => result.value)).to.deep.equal(['12']);

      const readOnlyInputs = within(
        screen.getByRole('group', { name: 'Read-only code' }),
      ).getAllByRole('textbox');
      for (const input of readOnlyInputs) {
        expect(input).to.have.attribute('readonly');
      }
      await user.click(readOnlyInputs[1]);
      await user.keyboard('5');
      expect(readOnlyInputs[1]).to.have.property('value', '');
    });

    it('uses the entire code to determine whether the label and helper text are filled', async () => {
      const { user } = render(
        <OTPField label="Code" helperText="Two digits" length={2} defaultValue="1" />,
      );
      const label = screen.getByText('Code');
      const helper = screen.getByText('Two digits');

      expect(label).to.have.class(formLabelClasses.filled);
      expect(helper).to.have.class(formHelperTextClasses.filled);

      await user.click(screen.getByRole('textbox', { name: 'Code' }));
      await user.keyboard('{Backspace}');
      expect(label).not.to.have.class(formLabelClasses.filled);
      expect(helper).not.to.have.class(formHelperTextClasses.filled);
    });

    it.skipIf(isJsdom())('shares the available width between boxes around a separator', () => {
      render(
        <div style={{ width: 240 }}>
          <OTPField label="Code" length={2} fullWidth slotProps={{ group: { style: { gap: 0 } } }}>
            <OTPFieldInput />
            <OTPFieldSeparator style={{ width: 24 }} />
            <OTPFieldInput />
          </OTPField>
        </div>,
      );
      for (const input of screen.getAllByRole('textbox')) {
        expect(input.getBoundingClientRect().width).to.equal((240 - 24) / 2);
      }
    });

    it.skipIf(isJsdom())(
      'styles the separator like the field text and dims it when disabled',
      () => {
        const { setProps } = render(
          <OTPField label="Code" length={2}>
            <OTPFieldInput />
            <OTPFieldSeparator />
            <OTPFieldInput />
          </OTPField>,
        );
        const separator = screen.getByText('-');
        const input = screen.getByRole('textbox', { name: 'Code' });

        expect(getComputedStyle(separator).fontFamily).to.equal(getComputedStyle(input).fontFamily);
        expect(getComputedStyle(separator).color).to.equal('rgba(0, 0, 0, 0.6)');

        setProps({ disabled: true });
        expect(getComputedStyle(separator).color).to.equal('rgba(0, 0, 0, 0.38)');
      },
    );

    it.skipIf(isJsdom()).each([false, true])(
      'lets the input theme override the full-width box layout with modularCssLayers=%s',
      (modularCssLayers) => {
        const theme = createTheme({
          modularCssLayers,
          components: {
            MuiOutlinedInput: { styleOverrides: { root: { minWidth: 32, flexGrow: 2 } } },
          },
        });
        render(
          <StyledEngineProvider enableCssLayer={modularCssLayers}>
            <ThemeProvider theme={theme}>
              <OTPField label="Code" length={2} fullWidth />
            </ThemeProvider>
          </StyledEngineProvider>,
        );

        const input = screen.getByRole('textbox', { name: 'Code' });
        const boxStyle = getComputedStyle(input.parentElement!);
        expect(boxStyle.minWidth).to.equal('32px');
        expect(boxStyle.flexGrow).to.equal('2');
      },
    );

    it('passes input theme defaults and the field state to the input theme styles', () => {
      let overrideOwnerState: Record<string, unknown> | undefined;
      const theme = createTheme({
        components: {
          MuiOTPFieldInput: {
            defaultProps: { placeholder: '·' },
            styleOverrides: {
              root: ({ ownerState }) => {
                overrideOwnerState = ownerState;
                return {};
              },
              input: { fontWeight: 700 },
            },
            variants: [
              // @ts-expect-error The theme types gain the field state with ComponentsOwnerStateList (#49275).
              { props: { size: 'small' }, style: { letterSpacing: '2px' } },
            ],
          },
        },
      });
      render(
        <ThemeProvider theme={theme}>
          <OTPField label="Code" length={2} size="small" error />
        </ThemeProvider>,
      );

      for (const input of screen.getAllByRole('textbox')) {
        expect(input).to.have.attribute('placeholder', '·');
        expect(input).toHaveComputedStyle({ fontWeight: '700' });
        expect(input.parentElement).toHaveComputedStyle({ letterSpacing: '2px' });
      }
      expect(overrideOwnerState).to.include({
        placeholder: '·',
        disabled: false,
        error: true,
        fullWidth: false,
        size: 'small',
        variant: 'outlined',
      });
    });

    it('preserves the Material root and label when JavaScript passes component', () => {
      const componentProp = { component: 'aside' };
      render(
        <OTPField
          {...componentProp}
          label="PIN"
          error
          render={<section />}
          slotProps={{
            // @ts-expect-error Simulate a JavaScript slot callback.
            label: () => ({ id: 'pin-label', ...componentProp }),
          }}
        />,
      );

      const group = screen.getByRole('group', { name: 'PIN' });
      expect(group.parentElement?.tagName).to.equal('SECTION');
      const label = screen.getByText('PIN');
      expect(label.tagName).to.equal('LABEL');
      expect(label).to.have.class(formLabelClasses.error);
    });

    it('shares the generated input ID with a custom group slot', () => {
      const Group = React.forwardRef(function Group(
        {
          ownerState,
          ...props
        }: React.ComponentPropsWithoutRef<'div'> & { ownerState: OTPFieldOwnerState },
        ref: React.Ref<HTMLDivElement>,
      ) {
        return <div {...props} ref={ref} id={`${ownerState.id}-group`} />;
      });
      render(<OTPField label="PIN" length={2} slots={{ group: Group }} />);

      const group = screen.getByRole('group', { name: 'PIN' });
      const first = within(group).getByRole('textbox', { name: 'PIN' });
      expect(group).to.have.attribute('id', `${first.id}-group`);
    });

    it('preserves field state, label focus, and descriptions through custom render elements', async () => {
      const rootRef = React.createRef<HTMLDivElement>();
      const inputRef = React.createRef<HTMLInputElement>();
      const { user } = render(
        <OTPField
          id="pin"
          ref={rootRef}
          inputRef={inputRef}
          label="PIN"
          helperText="Two digits"
          length={2}
          error
          render={(props, state) => <section {...props} data-complete={state.complete} />}
          slotProps={{
            group: { render: <fieldset /> },
            label: { render: <label /> },
            formHelperText: {
              render: (props, state) => <small {...props} data-length={state.length} />,
            },
          }}
        />,
      );

      const group = screen.getByRole('group', { name: 'PIN' });
      const label = screen.getByText('PIN');
      const first = within(group).getByRole('textbox', { name: 'PIN' });
      expect(rootRef.current?.tagName).to.equal('SECTION');
      expect(rootRef.current).to.contain(group);
      expect(first).to.equal(inputRef.current);
      expect(first).to.have.attribute('id', 'pin');
      expect(group.tagName).to.equal('FIELDSET');
      expect(label).to.have.class(formLabelClasses.error);
      expect(screen.getByText('Two digits')).to.have.attribute('data-length', '2');
      expect(first).toHaveAccessibleDescription('Two digits');
      await user.click(label);
      expect(first).toHaveFocus();
      await user.keyboard('12');
      expect(rootRef.current).to.have.attribute('data-complete', 'true');
      expect(rootRef.current).not.to.have.attribute('data-value');
    });

    it('preserves group semantics and the composed inputs when replacing the group host', async () => {
      const groupRef = React.createRef<HTMLDivElement>();
      const { user } = render(
        <OTPField
          label="PIN"
          length={2}
          size="small"
          slots={{ group: 'section' }}
          slotProps={{
            group: ({ size }) => ({
              ref: groupRef,
              render: <aside />,
              className: size === 'small' ? 'compact' : undefined,
              style: { gap: '4px' },
            }),
          }}
        >
          <OTPFieldInput />
          <OTPFieldInput />
        </OTPField>,
      );

      const group = screen.getByRole('group', { name: 'PIN' });
      expect(group.tagName).to.equal('SECTION');
      expect(groupRef.current).to.equal(group);
      expect(group).to.have.class('compact');
      expect(group.style.gap).to.equal('4px');
      await user.click(within(group).getByRole('textbox', { name: 'PIN' }));
      await user.paste('07');
      expect(group).to.have.attribute('data-complete');
    });

    it.each<[string, Partial<OTPFieldProps>, string, string]>([
      [
        'slot prop callbacks',
        {
          slotProps: {
            label: ({ id }) => ({ id: `${id}-name` }),
            formHelperText: ({ id }) => ({ id: `${id}-hint` }),
          },
        },
        'pin-name',
        'pin-hint',
      ],
      [
        'replacement slots',
        {
          slots: { label: 'label', formHelperText: 'small' },
          slotProps: { label: { id: 'name' }, formHelperText: { id: 'hint' } },
        },
        'name',
        'hint',
      ],
      [
        'render elements',
        {
          slotProps: {
            label: { render: <label id="name" /> },
            formHelperText: { render: <small id="hint" /> },
          },
        },
        'name',
        'hint',
      ],
    ])(
      'links the group and inputs to the label and helper text IDs from %s',
      (_, props, labelId, helperId) => {
        render(<OTPField id="pin" label="PIN" helperText="Two digits" length={2} {...props} />);

        const group = screen.getByRole('group', { name: 'PIN' });
        const inputs = within(group).getAllByRole('textbox');
        expect(group).to.have.attribute('aria-labelledby', labelId);
        expect(group).toHaveAccessibleDescription('Two digits');
        expect(inputs[0]).toHaveAccessibleName('PIN');
        for (const input of inputs) {
          expect(input).to.have.attribute('aria-describedby', helperId);
          expect(input).toHaveAccessibleDescription('Two digits');
        }
      },
    );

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
        <OTPField
          id="pin"
          label="PIN"
          helperText="One digit"
          length={1}
          slotProps={{
            label: { render: lazy(<label id="pin-label" />) },
            formHelperText: { render: lazy(<small id="pin-hint" />) },
          }}
        >
          <OTPFieldInput render={lazy(<input id="digit" />)} />
        </OTPField>,
      );

      const group = screen.getByRole('group', { name: 'PIN' });
      const input = within(group).getByRole('textbox', { name: 'PIN' });
      expect(group).to.have.attribute('aria-labelledby', 'pin-label');
      expect(input).to.have.attribute('id', 'pin');
      expect(input).toHaveAccessibleDescription('One digit');
    });
  });

  describe('accessibility', () => {
    it.each([
      ['Verification code', 'Verification code'],
      [undefined, 'PIN'],
    ])(
      'names the first character from the field when its aria-label is %s',
      (fieldLabel, groupName) => {
        render(
          <OTPField label="PIN" aria-label={fieldLabel} length={2}>
            <OTPFieldInput aria-label="First digit" />
            <OTPFieldInput />
          </OTPField>,
        );
        const group = screen.getByRole('group', { name: groupName });
        const [first] = within(group).getAllByRole('textbox');
        expect(first).toHaveAccessibleName(groupName);
      },
    );

    it('moves focus in the visual direction of the arrow keys in an RTL theme', async () => {
      const { user } = render(
        <ThemeProvider theme={createTheme({ direction: 'rtl' })}>
          <div dir="rtl">
            <OTPField label="PIN" length={2} defaultValue="12" />
          </div>
        </ThemeProvider>,
      );
      const [first, second] = screen.getAllByRole('textbox');
      await user.click(first);
      await user.keyboard('{ArrowLeft}');
      expect(second).toHaveFocus();
    });

    it('uses the name, description, and direction of the rendered group for its inputs', async () => {
      const { user } = render(
        <React.Fragment>
          <p id="pin-hint">Check your messages.</p>
          <OTPField
            length={2}
            defaultValue="12"
            helperText="Two digits."
            slotProps={{
              group: {
                render: <fieldset aria-label="PIN" aria-describedby="pin-hint" dir="rtl" />,
              },
            }}
          />
        </React.Fragment>,
      );
      const group = screen.getByRole('group', { name: 'PIN' });
      const first = within(group).getByRole('textbox', { name: 'PIN' });
      expect(group).toHaveAccessibleDescription('Two digits. Check your messages.');
      expect(first).toHaveAccessibleDescription('Two digits. Check your messages.');
      await user.click(first);
      await user.keyboard('{ArrowLeft}');
      expect(within(group).getByRole('textbox', { name: 'Character 2 of 2' })).toHaveFocus();
    });

    it.each([
      ['Verification code', 'Verification code'],
      [undefined, 'Digit 1 out of 3'],
    ])(
      'uses getAriaLabel for inputs without their own name when the field aria-label is %s',
      (fieldLabel, firstName) => {
        render(
          <OTPField
            aria-label={fieldLabel}
            length={3}
            getAriaLabel={(position, length) => `Digit ${position} out of ${length}`}
          >
            <OTPFieldInput />
            <OTPFieldInput />
            <OTPFieldInput aria-label="Check digit" />
          </OTPField>,
        );

        const [first, second, third] = within(screen.getByRole('group')).getAllByRole('textbox');
        expect(first).toHaveAccessibleName(firstName);
        expect(second).toHaveAccessibleName('Digit 2 out of 3');
        expect(third).toHaveAccessibleName('Check digit');
      },
    );

    it('uses the external aria-labelledby on the first input in place of the Material label', () => {
      render(
        <React.Fragment>
          <h2 id="code-label">Recovery code</h2>
          <OTPField label="Code" aria-label="PIN" aria-labelledby="code-label" />
        </React.Fragment>,
      );

      const group = screen.getByRole('group', { name: 'Recovery code' });
      const [first] = within(group).getAllByRole('textbox');
      expect(first).toHaveAccessibleName('Recovery code');
    });

    it('describes the group and inputs by the helper text, then the prop, slot, and Field IDs', () => {
      render(
        <Field.Root>
          <span id="code-hint">Sent by SMS.</span>
          <span id="slot-hint">Expires in five minutes.</span>
          <OTPField
            label="PIN"
            length={2}
            aria-describedby="code-hint"
            helperText="Two digits."
            slotProps={{ group: { 'aria-describedby': 'slot-hint' } }}
          />
          <Field.Description>Check your authenticator app.</Field.Description>
        </Field.Root>,
      );

      const description =
        'Two digits. Sent by SMS. Expires in five minutes. Check your authenticator app.';
      const group = screen.getByRole('group', { name: 'PIN' });
      expect(group).toHaveAccessibleDescription(description);
      for (const input of within(group).getAllByRole('textbox')) {
        expect(input).toHaveAccessibleDescription(description);
      }
    });

    it('combines field and per-input descriptions', () => {
      render(
        <React.Fragment>
          <span id="code-hint">Use the most recent code.</span>
          <span id="digit-label">Check digit</span>
          <span id="digit-hint">Printed in bold.</span>
          <OTPField
            label="PIN"
            length={2}
            aria-describedby="code-hint"
            helperText="Enter both digits."
          >
            <OTPFieldInput />
            <OTPFieldInput aria-labelledby="digit-label" aria-describedby="digit-hint" />
          </OTPField>
        </React.Fragment>,
      );

      const fieldHint = 'Enter both digits. Use the most recent code.';
      expect(screen.getByRole('group', { name: 'PIN' })).toHaveAccessibleDescription(fieldHint);
      expect(screen.getByRole('textbox', { name: 'PIN' })).toHaveAccessibleDescription(fieldHint);
      expect(screen.getByRole('textbox', { name: 'Check digit' })).toHaveAccessibleDescription(
        `${fieldHint} Printed in bold.`,
      );
    });
  });

  describe('form control state', () => {
    it('reflects inherited disabled state on the label and suppresses aria-invalid on disabled inputs', () => {
      render(
        <Field.Root disabled>
          <OTPField label="Verification code" error required />
        </Field.Root>,
      );

      const label = screen.getByText('Verification code');
      expect(label)
        .to.have.class(formLabelClasses.disabled)
        .and.have.class(formLabelClasses.required);
      for (const input of screen.getAllByRole('textbox')) {
        expect(input).not.to.have.attribute('aria-invalid');
        expect(input.parentElement).to.have.class(inputBaseClasses.disabled);
      }
    });

    it('reflects inherited invalid state on the Material label', () => {
      render(
        <Field.Root invalid>
          <OTPField label="Verification code" />
        </Field.Root>,
      );

      expect(screen.getByText('Verification code')).to.have.class(formLabelClasses.error);
    });

    it('uses the field error, size, and fullWidth when root slot props conflict', () => {
      render(
        <OTPField
          label="Verification code"
          helperText="Try again"
          error
          size="small"
          // @ts-expect-error JavaScript callers can still supply conflicting field state.
          slotProps={{ root: { error: false, fullWidth: true, size: 'medium' } }}
        />,
      );

      expect(screen.getByRole('group').parentElement).not.to.have.class(
        formControlClasses.fullWidth,
      );
      expect(screen.getByText('Verification code')).to.have.class(formLabelClasses.error);
      expect(screen.getByText('Try again'))
        .to.have.class(formHelperTextClasses.error)
        .and.have.class(formHelperTextClasses.sizeSmall);
      screen.getAllByRole('textbox').forEach((input) => {
        expect(input).to.have.attribute('aria-invalid', 'true');
        expect(input.parentElement).to.have.class(inputBaseClasses.error);
      });
    });
  });
});
