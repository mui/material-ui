import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import FilledInput from '@mui/material/FilledInput';
import FormControl from '@mui/material/FormControl';
import type { FormControlProps } from '@mui/material/FormControl';
import { formLabelClasses } from '@mui/material/FormLabel';
import OutlinedInput from '@mui/material/OutlinedInput';
import type { OutlinedInputProps } from '@mui/material/OutlinedInput';
import NumberField from '@mui/material/NumberField';
import type { NumberFieldOwnerState } from '@mui/material/NumberField';
import { createTheme, ThemeProvider } from '@mui/material/styles';

interface TestSlotProps {
  'data-testid'?: string;
  ownerState?: NumberFieldOwnerState;
  as?: React.ElementType;
}

describe('<NumberField /> slots', () => {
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

  // Test the Material adapter's styles/context, state wiring and precedence.
  // Base UI owns render-element prop merging and ref lifecycle behavior.
  describe('root render', () => {
    it('preserves Material styles, FormControl context and the forwarded ref', () => {
      const rootRef = React.createRef<HTMLDivElement>();
      const theme = createTheme({
        components: {
          MuiNumberField: { styleOverrides: { root: { paddingTop: 7 } } },
          MuiFormControl: { styleOverrides: { root: { paddingBottom: 9 } } },
        },
      });
      render(
        <ThemeProvider theme={theme}>
          <NumberField
            label="Amount"
            error
            ref={rootRef}
            data-testid="render-root"
            render={<section />}
          />
        </ThemeProvider>,
      );
      const root = screen.getByTestId('render-root');
      const input = screen.getByRole('textbox', { name: 'Amount' });

      expect(root.tagName).to.equal('SECTION');
      expect(getComputedStyle(root).paddingTop).to.equal('7px');
      expect(getComputedStyle(root).paddingBottom).to.equal('9px');
      expect(input.closest('.MuiInputBase-root')).to.have.class('Mui-error');
      expect(rootRef.current).to.equal(root);
    });

    it('preserves the Material root and label when JavaScript passes component', () => {
      // The spreads pass `component` as a JavaScript caller can.
      const componentProp = { component: 'aside' };
      const { container } = render(
        <NumberField
          {...componentProp}
          label="Amount"
          error
          data-testid="render-root"
          render={<section />}
          slotProps={{
            inputLabel: () => ({ id: 'amount-label', ...componentProp }),
          }}
        />,
      );

      expect(screen.getByTestId('render-root').tagName).to.equal('SECTION');
      const label = container.querySelector('#amount-label');
      expect(label?.tagName).to.equal('LABEL');
      expect(label).to.have.class(formLabelClasses.error);
    });

    it('passes live Base UI state without adding value attributes to the root', async () => {
      const { user } = render(
        <NumberField
          label="Amount"
          defaultValue={5}
          render={(props, state) => (
            <section {...props} data-testid="render-callback" data-current-value={state.value} />
          )}
        />,
      );
      const root = screen.getByTestId('render-callback');
      const input = screen.getByRole('textbox', { name: 'Amount' });

      expect(root).to.have.attribute('data-current-value', '5');
      ['data-value', 'data-inputvalue'].forEach((name) => {
        expect(root).not.to.have.attribute(name);
      });

      await user.click(input);
      await user.keyboard('{ArrowUp}');
      expect(root).to.have.attribute('data-current-value', '6');
    });

    it('lets slots.root replace the render bridge', () => {
      const renderRoot = vi.fn((props: React.HTMLAttributes<HTMLDivElement>) => (
        <section {...props} />
      ));
      render(
        <NumberField
          label="Amount"
          render={renderRoot}
          data-testid="replacement-root"
          slots={{ root: TestFormControl }}
        />,
      );
      const root = screen.getByTestId('replacement-root');

      expect(root.tagName).to.equal('DIV');
      expect(renderRoot).toHaveBeenCalledTimes(0);
    });

    it('keeps the field state in sync when root slot props try to change it', () => {
      // TypeScript blocks these keys, but JavaScript users can still pass them.
      const rootProps = {
        'data-testid': 'root',
        color: 'secondary',
        error: true,
        fullWidth: true,
        size: 'small',
        variant: 'filled',
      } as {};
      render(
        <NumberField label="Quantity" helperText="Whole items" slotProps={{ root: rootProps }} />,
      );

      expect(screen.getByTestId('root')).not.to.have.class('MuiFormControl-fullWidth');
      const label = screen.getByText('Quantity', { selector: 'label' });
      expect(label).not.to.have.class('MuiInputLabel-sizeSmall');
      expect(label).not.to.have.class('MuiInputLabel-filled');
      expect(label).not.to.have.class(formLabelClasses.error);
      // color is not part of the field state, so the slot props can still set it.
      expect(label).to.have.class(formLabelClasses.colorSecondary);
      const inputRoot = screen.getByRole('group');
      expect(inputRoot).to.have.class('MuiOutlinedInput-root');
      expect(inputRoot).not.to.have.class('MuiInputBase-sizeSmall');
      expect(inputRoot).not.to.have.class('Mui-error');
      expect(screen.getByText('Whole items')).not.to.have.class('Mui-error');
    });
  });

  // Resolve Material and native consumer configurations before composing Base UI
  // behavior, so later InputBase spreads preserve the chosen handlers and refs.
  describe('input slot props', () => {
    it('preserves the formatted single-line input with conflicting slot props', async () => {
      const conflictingProps = { value: '99', defaultValue: '42', type: 'number' };
      const slotProps = {
        input: { ...conflictingProps, multiline: true, rows: 3, minRows: 2, maxRows: 4 },
        htmlInput: () => conflictingProps,
      };
      const { user } = render(
        <NumberField
          defaultValue={1000}
          locale="en-US"
          format={{ useGrouping: true }}
          // @ts-expect-error Exercise unsupported props passed from JavaScript.
          slotProps={slotProps}
        />,
      );
      const input = screen.getByRole<HTMLInputElement>('textbox');
      expect(input.tagName).to.equal('INPUT');
      expect(input.type).to.equal('text');
      expect(input).not.to.have.attribute('rows');
      expect(input).to.have.value('1,000');

      await user.type(input, '{ArrowUp}');
      expect(input).to.have.value('1,001');
    });

    // Replacing the Material wrapper or native input must retain the refs and event
    // wiring that connect Base UI editing with Material focus and styling.
    describe('input customization', () => {
      // Each variant supplies a different styled native input. Rendering another
      // element must keep that layer rather than replace it with an unstyled input.
      (['outlined', 'filled', 'standard'] as const).forEach((variant) => {
        it(`preserves ${variant} input styles through both render adapters`, () => {
          render(
            <React.Fragment>
              <NumberField label="Reference" variant={variant} />
              <NumberField
                label="Amount"
                variant={variant}
                slotProps={{
                  input: { render: <section /> },
                  htmlInput: { render: <input /> },
                }}
              />
            </React.Fragment>,
          );
          const reference = screen.getByRole('textbox', { name: 'Reference' });
          const input = screen.getByRole('textbox', { name: 'Amount' });

          expect(input.closest('.MuiInputBase-root')!.tagName).to.equal('SECTION');
          expect(getComputedStyle(input).padding).to.equal(getComputedStyle(reference).padding);
        });
      });

      it('connects render callbacks to live state and refs even with a themed input root', async () => {
        const wrapperRef = React.createRef<HTMLDivElement>();
        const inputRef = React.createRef<HTMLInputElement>();
        const theme = createTheme({
          components: {
            MuiNumberField: { styleOverrides: { input: { paddingRight: 9 } } },
            MuiOutlinedInput: { defaultProps: { slots: { root: 'article' } } },
          },
        });
        const { user } = render(
          <ThemeProvider theme={theme}>
            <NumberField
              label="Amount"
              defaultValue={5}
              inputRef={inputRef}
              slotProps={{
                input: {
                  ref: wrapperRef,
                  render: (props, state) => <section {...props} data-render-value={state.value} />,
                },
                htmlInput: {
                  render: (props, state) => <input {...props} data-render-value={state.value} />,
                },
              }}
            />
          </ThemeProvider>,
        );
        const input = screen.getByRole('textbox', { name: 'Amount' });
        const wrapper = screen.getByRole('group');

        expect(wrapper.tagName).to.equal('SECTION');
        expect(wrapperRef.current).to.equal(wrapper);
        expect(inputRef.current).to.equal(input);
        expect(getComputedStyle(wrapper).position).to.equal('relative');
        expect(getComputedStyle(wrapper).paddingRight).to.equal('9px');

        await user.clear(input);
        await user.keyboard('7');
        await user.click(screen.getByRole('button', { name: 'Increase' }));

        expect(input).to.have.value('8');
        expect(document.activeElement).to.equal(input);
        expect(wrapper).to.have.attribute('data-render-value', '8');
        expect(input).to.have.attribute('data-render-value', '8');
      });

      it('preserves click-to-focus and handlers on the shared input root', async () => {
        const onClick = vi.fn();
        const onKeyDown = vi.fn((event: React.KeyboardEvent<HTMLDivElement>) => {
          expect(event.currentTarget).to.equal(screen.getByRole('group'));
        });
        const { user } = render(
          <NumberField
            label="Amount"
            slotProps={{ input: { onClick, slotProps: { root: { onKeyDown } } } }}
          />,
        );

        await user.click(screen.getByRole('group'));

        expect(screen.getByRole('textbox', { name: 'Amount' })).toHaveFocus();
        expect(onClick).toHaveBeenCalledTimes(1);
        await user.keyboard('{F2}');
        expect(onKeyDown).toHaveBeenCalledTimes(1);
      });

      const MaterialInputRoot = React.forwardRef<
        HTMLElement,
        React.ComponentPropsWithoutRef<'section'> & {
          ownerState?: { endAdornment?: React.ReactNode };
        }
      >(function MaterialInputRoot({ ownerState, ...other }, ref) {
        return (
          <section {...other} ref={ref} data-adorned-end={Boolean(ownerState?.endAdornment)} />
        );
      });

      (['slotProps', 'theme'] as const).forEach((source) => {
        it(`preserves a custom Material input root configured through ${source}`, () => {
          const theme = createTheme({
            components:
              source === 'theme'
                ? { MuiOutlinedInput: { defaultProps: { slots: { root: MaterialInputRoot } } } }
                : {},
          });
          render(
            <ThemeProvider theme={theme}>
              <NumberField
                label="Amount"
                slotProps={{
                  input: {
                    ...(source === 'slotProps' && {
                      slots: { root: MaterialInputRoot },
                      render: <article />,
                    }),
                    slotProps: { root: { id: 'amount-root' } },
                  },
                }}
              />
            </ThemeProvider>,
          );
          const group = screen.getByRole('group');

          expect(group.tagName).to.equal('SECTION');
          expect(group).to.have.attribute('id', 'amount-root');
          expect(group).to.have.attribute('data-adorned-end', 'true');
          expect(group).to.equal(screen.getByRole('textbox').closest('.MuiInputBase-root'));
        });
      });

      it('uses the themed root of a replacement input and skips the input render callbacks', () => {
        const renderInput = vi.fn(() => <section />);
        const renderHtmlInput = vi.fn(() => <input />);
        const theme = createTheme({
          components: {
            MuiOutlinedInput: { defaultProps: { slots: { root: 'article' } } },
            MuiFilledInput: { defaultProps: { slots: { root: MaterialInputRoot } } },
          },
        });
        render(
          <ThemeProvider theme={theme}>
            <NumberField
              slots={{ input: FilledInput, htmlInput: TestHtmlInput }}
              required
              slotProps={{
                input: { render: renderInput },
                htmlInput: { render: renderHtmlInput },
              }}
            />
          </ThemeProvider>,
        );

        const group = screen.getByRole('group');
        const input = screen.getByRole('textbox');
        expect(group.tagName).to.equal('SECTION');
        expect(group).to.have.attribute('data-adorned-end', 'true');
        expect(group).not.to.have.attribute('required');
        expect(input).to.have.property('required', true);
        expect(input).to.equal(screen.getByTestId('custom'));
        expect(group).to.contain(input);
        expect(renderInput).toHaveBeenCalledTimes(0);
        expect(renderHtmlInput).toHaveBeenCalledTimes(0);
      });

      it('preserves editing, handlers and refs with custom Material and native inputs', async () => {
        const wrapperRef = React.createRef<HTMLDivElement>();
        const inputRef = React.createRef<HTMLInputElement>();
        const nativeRef = React.createRef<HTMLInputElement>();
        const onValueChange = vi.fn();
        const onChange = vi.fn();
        const keyEvents: [string, HTMLInputElement][] = [];
        const recordKey = (event: React.KeyboardEvent<HTMLInputElement>) => {
          keyEvents.push([event.type, event.currentTarget]);
        };
        const wrapperProps = { ref: wrapperRef, 'data-testid': 'material-input' };
        const nativeProps = {
          ref: nativeRef,
          onKeyDown: recordKey,
          onKeyUp: recordKey,
          onChange,
          'data-testid': 'native-input',
        };
        const { user } = render(
          <React.Fragment>
            <NumberField
              label="Amount"
              defaultValue={5}
              inputRef={inputRef}
              onValueChange={onValueChange}
              slots={{ input: TestInput, htmlInput: TestHtmlInput }}
              slotProps={{
                input: wrapperProps,
                htmlInput: nativeProps,
              }}
            />
            <button type="button">Outside</button>
          </React.Fragment>,
        );
        const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Amount' });

        const wrapper = screen.getByTestId('material-input');
        expect(screen.getByTestId('native-input')).to.equal(input);
        expect(wrapper).to.contain(input);
        expect(wrapperRef.current).to.equal(wrapper);
        expect(inputRef.current).to.equal(input);
        expect(nativeRef.current).to.equal(input);

        await user.click(input);
        await user.keyboard('{ArrowUp}');
        expect(input).to.have.value('6');
        expect(keyEvents).to.deep.equal([
          ['keydown', input],
          ['keyup', input],
        ]);
        await user.clear(input);
        await user.keyboard('8');
        expect(input).to.have.value('8');
        expect(onChange).toHaveBeenCalledTimes(2);
        expect(onValueChange.mock.calls.map(([value]) => value)).to.deep.equal([6, null, 8]);

        // A control press uses Base UI's internal input ref to restore focus.
        await user.click(screen.getByRole('button', { name: 'Outside' }));
        expect(input).not.to.equal(document.activeElement);
        await user.click(screen.getByRole('button', { name: 'Increase' }));
        expect(input).to.equal(document.activeElement);
        expect(input).to.have.value('9');
        expect(inputRef.current).to.equal(input);
        expect(nativeRef.current).to.equal(input);
        expect(onValueChange.mock.calls.map(([value]) => value)).to.deep.equal([6, null, 8, 9]);
      });
    });

    describe('native input props', () => {
      it('ignores native props and keyboard handlers on the Material wrapper and preserves its root props', async () => {
        const ignoredRef = React.createRef<HTMLInputElement>();
        const nativeRef = React.createRef<HTMLInputElement>();
        const ignoredKeyHandler = vi.fn();
        const wrapperProps = {
          onKeyDown: ignoredKeyHandler,
          onKeyUp: ignoredKeyHandler,
          inputProps: { placeholder: 'Ignored placeholder', ref: ignoredRef },
          slotProps: {
            input: { title: 'Ignored title', ref: ignoredRef },
            root: { title: 'Material input' },
          },
        };
        const { user } = render(
          <NumberField
            defaultValue={5}
            slotProps={{
              // @ts-expect-error Exercise unsupported props passed from JavaScript.
              input: () => wrapperProps,
              htmlInput: { ref: nativeRef, 'aria-label': 'Amount' },
            }}
          />,
        );
        const input = screen.getByRole('textbox', { name: 'Amount' });

        expect(input).not.to.have.attribute('placeholder');
        expect(input).not.to.have.attribute('title');
        expect(nativeRef.current).to.equal(input);
        expect(ignoredRef.current).to.equal(null);
        expect(screen.getByTitle('Material input')).to.contain(input);

        await user.type(input, '{ArrowUp}');
        expect(input).to.have.value('6');
        expect(ignoredKeyHandler).toHaveBeenCalledTimes(0);
      });

      it('lets the Material input override the public placeholder', () => {
        render(
          <NumberField
            placeholder="Public placeholder"
            slotProps={{ input: { placeholder: 'Material placeholder' } }}
          />,
        );

        expect(screen.getByRole('textbox')).to.have.attribute(
          'placeholder',
          'Material placeholder',
        );
      });

      it('keeps stepping when native keyboard handlers are explicitly undefined', async () => {
        const { user } = render(
          <NumberField
            defaultValue={5}
            slotProps={{ htmlInput: { onKeyDown: undefined, onKeyUp: undefined } }}
          />,
        );
        const input = screen.getByRole('textbox');
        await user.type(input, '{ArrowUp}');
        expect(input).to.have.value('6');
      });

      it('lets the native keydown handler cancel stepping', async () => {
        const onValueChange = vi.fn();
        const { user } = render(
          <NumberField
            defaultValue={5}
            onValueChange={onValueChange}
            slotProps={{
              htmlInput: {
                onKeyDown: (event) => {
                  if (event.key === 'ArrowUp') {
                    event.preventBaseUIHandler();
                  }
                },
              },
            }}
          />,
        );

        const input = screen.getByRole('textbox');
        await user.type(input, '{ArrowUp}');

        expect(input).to.have.value('5');
        expect(onValueChange).toHaveBeenCalledTimes(0);

        await user.keyboard('{ArrowDown}');
        expect(input).to.have.value('4');
      });

      it('lets the native paste handler cancel Base UI paste handling', async () => {
        const onValueChange = vi.fn();
        const { user } = render(
          <NumberField
            defaultValue={5}
            onValueChange={onValueChange}
            slotProps={{
              htmlInput: {
                onPaste: (event) => {
                  event.preventBaseUIHandler();
                },
              },
            }}
          />,
        );

        await user.click(screen.getByRole('textbox'));
        await user.paste('1');

        // The paste falls through to the native edit.
        expect(onValueChange.mock.calls.map(([, details]) => details.reason)).to.deep.equal([
          'input-change',
        ]);
      });
    });
  });
});
