import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { createRenderer, screen } from '@mui/internal-test-utils';
import NumberField, { numberFieldClasses as classes } from '@mui/material/NumberField';
import { createTheme, ThemeProvider } from '@mui/material/styles';

describe('<NumberField /> input events', () => {
  const { render } = createRenderer();

  // Keep wrapper events and native input callbacks on their intended elements
  // while preserving Material form state and Base UI value commits.
  describe('input events', () => {
    // The native input, Material wrapper and field root must receive their own
    // handlers rather than duplicating forwarded props on the wrong element.
    describe('wrapper and native events', () => {
      it('preserves handler targets and order from the native input to the field root', async () => {
        const calls: {
          handler: string;
          currentTarget: HTMLElement;
          target: EventTarget;
        }[] = [];
        const record = (handler: string) => (event: React.MouseEvent<HTMLElement>) => {
          calls.push({ handler, currentTarget: event.currentTarget, target: event.target });
        };
        const { user } = render(
          <NumberField
            onClick={record('root')}
            slotProps={{
              input: {
                onClick: record('wrapper'),
                slotProps: { root: { title: 'Material input' } },
              },
              htmlInput: { onClick: record('native') },
            }}
          />,
        );
        const input = screen.getByRole<HTMLInputElement>('textbox');
        const wrapper = screen.getByTitle('Material input');
        const root = input.closest<HTMLElement>(`.${classes.root}`)!;

        await user.click(input);

        expect(calls).to.deep.equal([
          { handler: 'native', currentTarget: input, target: input },
          { handler: 'wrapper', currentTarget: wrapper, target: input },
          { handler: 'root', currentTarget: root, target: input },
        ]);
      });
    });

    // Compose public, Material, and native callbacks in the expected order without
    // losing FormControl focus/filled state or Base UI editing and commit behavior.
    describe('focus, blur and change handlers', () => {
      it('lets Material input focus and blur handlers override the public handlers', async () => {
        const publicHandler = vi.fn();
        const targets: HTMLElement[] = [];
        const slotHandler = (event: React.FocusEvent<HTMLElement>) => {
          targets.push(event.currentTarget);
        };
        const { user } = render(
          <NumberField
            onFocus={publicHandler}
            onBlur={publicHandler}
            slotProps={{ input: { onFocus: slotHandler, onBlur: slotHandler } }}
          />,
        );
        const input = screen.getByRole('textbox');

        await user.click(input);
        await user.tab();

        expect(targets).to.deep.equal([input, input]);
        expect(publicHandler).toHaveBeenCalledTimes(0);
      });

      it('composes native callbacks while preserving Material callback order and state', async () => {
        const calls: string[] = [];
        const targets: HTMLElement[] = [];
        const record = (name: string) => (event: React.SyntheticEvent<HTMLElement>) => {
          calls.push(name);
          targets.push(event.currentTarget);
        };
        const onValueCommitted = vi.fn();
        const { user } = render(
          <NumberField
            label="Amount"
            onFocus={record('public focus')}
            onBlur={record('public blur')}
            onValueCommitted={onValueCommitted}
            slotProps={{
              htmlInput: {
                onFocus: record('native focus'),
                onBlur: record('native blur'),
                onChange: record('native change'),
              },
              input: { onChange: record('Material change') },
            }}
          />,
        );
        const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Amount' });
        const label = screen.getByText('Amount', { selector: 'label' });

        await user.click(input);
        expect(label).to.have.class('Mui-focused');
        await user.keyboard('4');
        await user.tab();

        expect(input).to.have.value('4');
        expect(label).not.to.have.class('Mui-focused');
        expect(label).to.have.attribute('data-shrink', 'true');
        expect(calls).to.deep.equal([
          'public focus',
          'native focus',
          'native change',
          'Material change',
          'public blur',
          'native blur',
        ]);
        expect(targets).to.deep.equal(Array(6).fill(input));
        expect(onValueCommitted).toHaveBeenCalledTimes(1);
        expect(onValueCommitted.mock.calls[0][0]).to.equal(4);
      });

      it('preserves editing and commits when native callbacks are explicitly undefined', async () => {
        const materialChange = vi.fn();
        const onValueChange = vi.fn();
        const onValueCommitted = vi.fn();
        const { user } = render(
          <NumberField
            onValueChange={onValueChange}
            onValueCommitted={onValueCommitted}
            slotProps={{
              htmlInput: { onFocus: undefined, onBlur: undefined, onChange: undefined },
              input: { onChange: materialChange },
            }}
          />,
        );
        const input = screen.getByRole<HTMLInputElement>('textbox');

        await user.click(input);
        await user.keyboard('4');
        await user.tab();

        expect(input).to.have.value('4');
        expect(onValueChange).toHaveBeenCalledTimes(1);
        expect(onValueChange.mock.calls[0][0]).to.equal(4);
        expect(materialChange).toHaveBeenCalledTimes(1);
        expect(onValueCommitted).toHaveBeenCalledTimes(1);
        expect(onValueCommitted.mock.calls[0][0]).to.equal(4);
      });

      it.each([
        ['outlined', 'MuiOutlinedInput'],
        ['filled', 'MuiFilledInput'],
        ['standard', 'MuiInput'],
      ] as const)(
        'keeps editing and stepping with themed %s input handlers',
        async (variant, variantName) => {
          const calls: string[] = [];
          const record = (name: string) => () => {
            calls.push(name);
          };
          const onValueChange = vi.fn();
          const theme = createTheme({
            components: {
              MuiInputBase: {
                defaultProps: {
                  slotProps: {
                    input: {
                      onChange: record('base change'),
                      className: 'theme-base-input',
                      autoComplete: 'on',
                    },
                  },
                },
              },
              [variantName]: {
                defaultProps: {
                  slotProps: {
                    input: { onKeyDown: record('variant keydown'), inputMode: 'text' },
                  },
                },
              },
            },
          });
          const { user } = render(
            <ThemeProvider theme={theme}>
              <NumberField label="Amount" variant={variant} onValueChange={onValueChange} />
            </ThemeProvider>,
          );
          const input = screen.getByRole<HTMLInputElement>('textbox', { name: 'Amount' });

          await user.click(input);
          await user.keyboard('4');
          expect(input).to.have.value('4');
          await user.keyboard('{ArrowUp}');
          expect(input).to.have.value('5');

          expect(onValueChange.mock.calls.map(([value]) => value)).to.deep.equal([4, 5]);
          expect(calls).to.deep.equal(['variant keydown', 'base change', 'variant keydown']);
          expect(input).to.have.class('theme-base-input');
          // Base UI's own attributes win over the themed ones.
          expect(input).to.have.attribute('autocomplete', 'off');
          expect(input).to.have.attribute('inputmode', 'numeric');
        },
      );
    });
  });

  // Base UI supplies the value; NumberField must keep Material's filled state
  // aligned with its text, including zero and an empty controlled value.
  describe('Material filled state', () => {
    it('updates label shrink when the controlled value changes', async () => {
      function Test() {
        const [value, setValue] = React.useState<number | null>(5);
        return (
          <React.Fragment>
            <button type="button" onClick={() => setValue(0)}>
              Set zero
            </button>
            <button type="button" onClick={() => setValue(null)}>
              Set empty
            </button>
            <button type="button" onClick={() => setValue(8)}>
              Set number
            </button>
            <NumberField label="Amount" value={value} />
          </React.Fragment>
        );
      }

      const { user } = render(<Test />);
      const input = screen.getByRole('textbox', { name: 'Amount' });
      const label = screen.getByText('Amount', { selector: 'label' });
      const expectValue = (value: string, shrink: boolean) => {
        expect(input).to.have.value(value);
        expect(label).to.have.attribute('data-shrink', String(shrink));
      };

      expectValue('5', true);
      await user.click(screen.getByRole('button', { name: 'Set zero' }));
      expectValue('0', true);
      await user.click(screen.getByRole('button', { name: 'Set empty' }));
      expectValue('', false);
      await user.click(screen.getByRole('button', { name: 'Set number' }));
      expectValue('8', true);
    });

    it('clears Material filled state when zero is removed', async () => {
      const { user } = render(<NumberField label="Amount" defaultValue={0} />);
      const input = screen.getByRole('textbox', { name: 'Amount' });
      const label = screen.getByText('Amount', { selector: 'label' });

      expect(label).to.have.attribute('data-shrink', 'true');
      await user.clear(input);
      await user.tab();

      expect(input).to.have.value('');
      expect(label).to.have.attribute('data-shrink', 'false');
    });
  });
});
