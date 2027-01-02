import * as React from 'react';
import { describe, it, expect } from 'vitest';
import { createRenderer, isJsdom, screen } from '@mui/internal-test-utils';
import NumberField, { numberFieldClasses as classes } from '@mui/material/NumberField';
import type { NumberFieldProps } from '@mui/material/NumberField';

describe('<NumberField /> controls placement', () => {
  const { render } = createRenderer();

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
});
