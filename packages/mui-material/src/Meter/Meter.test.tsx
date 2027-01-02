import * as React from 'react';
import { describe, it, expect, vi } from 'vitest';
import {
  createRenderer,
  fireEvent,
  isJsdom,
  reactMajor,
  screen,
  within,
} from '@mui/internal-test-utils';
import Meter, { meterClasses as classes } from '@mui/material/Meter';
import type { MeterOwnerState, MeterProps, MeterSlots } from '@mui/material/Meter';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import describeConformance from '../../test/describeConformance';

const slotNames = ['root', 'label', 'value', 'track', 'indicator'] as const;

describe('<Meter />', () => {
  const { render, renderToString } = createRenderer();

  const getSlot = (name: keyof MeterSlots) =>
    document.querySelector<HTMLElement>(`.${classes[name]}`)!;

  describeConformance(<Meter value={40} label="Storage" showValue />, () => ({
    classes,
    render,
    muiName: 'MuiMeter',
    refInstanceof: window.HTMLDivElement,
    testVariantProps: { color: 'secondary' },
    skip: ['componentProp'],
    slots: {
      root: { expectedClassName: classes.root },
      label: { expectedClassName: classes.label },
      value: { expectedClassName: classes.value },
      track: { expectedClassName: classes.track },
      indicator: { expectedClassName: classes.indicator },
    },
  }));

  describe('accessibility', () => {
    const CustomLabel = React.forwardRef<
      HTMLElement,
      React.ComponentPropsWithoutRef<'strong'> & { ownerState?: MeterOwnerState }
    >(function CustomLabel({ ownerState, ...other }, ref) {
      return <strong {...other} ref={ref} />;
    });

    it.each<{ source: string; name: string; props: Omit<MeterProps, 'value'> }>([
      {
        source: 'the label when ARIA props are undefined',
        name: 'Storage',
        props: { label: 'Storage', 'aria-label': undefined, 'aria-labelledby': undefined },
      },
      {
        source: 'aria-label over the label',
        name: 'Disk',
        props: { label: 'Storage', 'aria-label': 'Disk' },
      },
      {
        source: 'the label when aria-label is empty',
        name: 'Storage',
        props: { label: 'Storage', 'aria-label': '' },
      },
      {
        source: 'aria-labelledby over the label',
        name: 'External name',
        props: { label: 'Storage', 'aria-labelledby': 'external-name' },
      },
      {
        source: 'the label with an id from slotProps',
        name: 'Storage',
        props: { label: 'Storage', slotProps: { label: () => ({ id: 'custom' }) } },
      },
      {
        source: 'the label with an id from render',
        name: 'Storage',
        props: {
          label: 'Storage',
          slotProps: { label: { id: 'overridden', render: <strong id="custom" /> } },
        },
      },
      {
        // The replacement doesn't use the render element, so its ID must not be used either.
        source: 'a replacement label over render',
        name: 'Storage',
        props: {
          label: 'Storage',
          slots: { label: CustomLabel },
          slotProps: { label: { id: 'custom', render: <strong id="unused" /> } },
        },
      },
    ])('names the meter from $source', ({ name, props }) => {
      render(
        <React.Fragment>
          <Meter value={40} {...props} />
          <span id="external-name">External name</span>
        </React.Fragment>,
      );
      expect(screen.getByRole('meter', { name })).toBeVisible();
    });

    it('omits the label element and its association when the label is empty', () => {
      render(<Meter value={40} label="" />);
      expect(screen.getByRole('meter')).not.to.have.attribute('aria-labelledby');
      expect(getSlot('label')).to.equal(null);
    });

    // React 17 has no `React.useId`, so the server cannot render the ID that links the label.
    it.skipIf(reactMajor < 18)(
      'names the meter from the label in the server HTML and after hydration',
      () => {
        const { hydrate } = renderToString(<Meter value={40} label="Storage" />);
        const meter = screen.getByRole('meter', { name: 'Storage' });

        hydrate();

        expect(screen.getByRole('meter', { name: 'Storage' })).to.equal(meter);
      },
    );

    // NVDA skips the name of a meter in reading mode, so Base UI adds a visually hidden "x" to the
    // root. Meter renders the root itself and must keep that text.
    // https://github.com/mui/base-ui/issues/4184
    it("keeps Base UI's visually hidden text, which makes NVDA announce the name", () => {
      render(<Meter value={40} label="Storage" />);
      const hiddenText = within(screen.getByRole('meter')).getByText('x');
      expect(hiddenText).to.have.attribute('role', 'presentation');
    });

    it.each<{ source: string; text: string; props: Omit<MeterProps, 'value'> }>([
      {
        // An undefined prop must not remove the text that Base UI sets.
        source: 'the formatted value by default',
        text: '40%',
        props: { 'aria-valuetext': undefined },
      },
      {
        source: 'getAriaValueText',
        text: '40% (40)',
        props: { getAriaValueText: (formattedValue, value) => `${formattedValue} (${value})` },
      },
      {
        source: 'aria-valuetext over getAriaValueText',
        text: 'Low',
        props: { 'aria-valuetext': 'Low', getAriaValueText: () => 'Unused' },
      },
    ])('sets the announced value from $source', ({ text, props }) => {
      render(<Meter value={40} locale="en-US" {...props} />);
      expect(screen.getByRole('meter')).to.have.attribute('aria-valuetext', text);
    });
  });

  describe('value', () => {
    it('forwards min, max, format, and locale to Base UI', () => {
      render(
        <Meter
          value={1250}
          min={1000}
          max={2000}
          format={{ minimumFractionDigits: 2 }}
          locale="de-DE"
          showValue
        />,
      );
      const meter = screen.getByRole('meter');
      expect(meter).to.have.attribute('aria-valuemin', '1000');
      expect(meter).to.have.attribute('aria-valuemax', '2000');
      expect(meter).to.have.attribute('aria-valuenow', '1250');
      expect(getSlot('value')).to.have.text('1.250,00');
      expect(getSlot('indicator').style.width).to.equal('25%');
    });

    it('does not show the value without showValue, even when renderValue is set', () => {
      render(<Meter value={40} renderValue={() => 'Unused'} />);
      expect(screen.getByRole('meter')).toBeVisible();
      expect(getSlot('value')).to.equal(null);
    });

    it('shows the content that renderValue returns for the formatted value and the number', () => {
      render(
        <Meter
          value={40}
          locale="en-US"
          showValue
          renderValue={(formattedValue, value) => `${formattedValue} (${value})`}
        />,
      );
      expect(getSlot('value')).to.have.text('40% (40)');
    });
  });

  describe('slots', () => {
    it('passes the props with their default values to slotProps callbacks', () => {
      const track = vi.fn((ownerState: MeterOwnerState) => ({ title: ownerState.color }));
      render(<Meter value={40} slotProps={{ track }} />);
      expect(track.mock.lastCall![0]).to.include({
        color: 'primary',
        max: 100,
        min: 0,
        showValue: false,
        value: 40,
      });
    });

    it('preserves the classes, the ref, and the accessible name with custom render elements', () => {
      const ref = React.createRef<HTMLDivElement>();
      render(
        <Meter
          ref={ref}
          value={40}
          label="Storage"
          showValue
          render={<section />}
          slotProps={{
            label: { render: <strong /> },
            value: { render: (props) => <em {...props} /> },
            track: { render: <p /> },
            indicator: { render: <i /> },
          }}
        />,
      );
      expect(slotNames.map((name) => getSlot(name).tagName)).to.deep.equal([
        'SECTION',
        'STRONG',
        'EM',
        'P',
        'I',
      ]);
      expect(ref.current).to.equal(screen.getByRole('meter', { name: 'Storage' }));
    });

    it('renders slots instead of render elements and passes them no internal props', () => {
      const receivedProps = new Map<string, object>();
      const createSlot = (name: string) =>
        React.forwardRef<
          HTMLDivElement,
          React.ComponentPropsWithoutRef<'div'> & { ownerState?: MeterOwnerState }
        >(function CustomSlot(props, ref) {
          receivedProps.set(name, props);
          const { ownerState, ...other } = props;
          return <div {...other} ref={ref} data-testid={name} />;
        });
      const slots = Object.fromEntries(slotNames.map((name) => [name, createSlot(name)]));

      render(
        <Meter
          value={40}
          label="Storage"
          showValue
          render={<section />}
          slots={slots}
          slotProps={{
            label: { render: <strong /> },
            value: { render: <em /> },
            track: { render: <p /> },
            indicator: { render: <i /> },
          }}
        />,
      );

      slotNames.forEach((name) => {
        expect(screen.getByTestId(name)).to.equal(getSlot(name));
        expect(receivedProps.get(name)).not.to.have.any.keys(
          'as',
          'component',
          'internalRender',
          'internalRenderState',
          'render',
        );
      });
    });

    it('calls the event handlers passed to the component and to slotProps', () => {
      const onRootClick = vi.fn();
      const onTrackClick = vi.fn();
      render(
        <Meter value={40} onClick={onRootClick} slotProps={{ track: { onClick: onTrackClick } }} />,
      );

      fireEvent.click(getSlot('track'));

      expect(onTrackClick).toHaveBeenCalledTimes(1);
      // The click bubbles from the track to the root.
      expect(onRootClick).toHaveBeenCalledTimes(1);
    });

    it('keeps the default elements and content when JavaScript passes component or children', () => {
      // The types reject these props, but a JavaScript caller can still pass them.
      const UntypedMeter = Meter as React.ElementType;
      expect(() => {
        render(
          <UntypedMeter
            value={40}
            label="Storage"
            component="section"
            slotProps={{
              root: { component: 'section' },
              label: () => ({ component: 'section' }),
              track: { component: 'section' },
            }}
          >
            Custom
          </UntypedMeter>,
        );
      }).toErrorDev([
        "MUI: Meter doesn't support the `component` prop.",
        "MUI: Meter doesn't support the `slotProps.label.component` prop.",
        "MUI: Meter doesn't support the `slotProps.root.component` prop.",
        "MUI: Meter doesn't support the `slotProps.track.component` prop.",
      ]);
      // The label, then the visually hidden text from Base UI.
      expect(getSlot('root')).to.have.text('Storagex');
      expect(
        (['root', 'label', 'track'] as const).map((name) => getSlot(name).tagName),
      ).to.deep.equal(['DIV', 'SPAN', 'DIV']);
      expect(document.querySelector('[component]')).to.equal(null);
    });
  });

  // The visual regression tests cover the look, but they turn transitions off.
  it.skipIf(isJsdom())('disables the indicator transition when reduced motion is always', () => {
    render(
      <ThemeProvider theme={createTheme({ motion: { reducedMotion: 'always' } })}>
        <Meter value={40} />
      </ThemeProvider>,
    );
    expect(getComputedStyle(getSlot('indicator')).transitionProperty).to.equal('none');
  });
});
