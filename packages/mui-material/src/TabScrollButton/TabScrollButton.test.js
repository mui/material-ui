import { describe, it, expect } from 'vitest';
import { createRenderer } from '@mui/internal-test-utils';
import TabScrollButton, { tabScrollButtonClasses as classes } from '@mui/material/TabScrollButton';
import { createSvgIcon } from '@mui/material/utils';
import describeConformance from '../../test/describeConformance';
import { queryAllByIcon } from '../../test/icons';
import KeyboardArrowLeft from '../internal/svg-icons/KeyboardArrowLeft';
import KeyboardArrowRight from '../internal/svg-icons/KeyboardArrowRight';

const ArrowBackIcon = createSvgIcon(<path d="M3 3h9v18H3z" />, 'ArrowBack');
const ArrowForwardIcon = createSvgIcon(<path d="M12 3h9v18h-9z" />, 'ArrowForward');

describe('<TabScrollButton />', () => {
  const defaultProps = {
    direction: 'left',
    orientation: 'horizontal',
  };
  const { render } = createRenderer();

  describeConformance(<TabScrollButton {...defaultProps} />, () => ({
    classes,
    inheritComponent: 'div',
    render,
    muiName: 'MuiTabScrollButton',
    testVariantProps: { orientation: 'vertical' },
    refInstanceof: window.HTMLDivElement,
    skip: ['componentProp'],
  }));

  it('should render as a button with the root class', () => {
    const { container } = render(<TabScrollButton {...defaultProps} />);
    const button = container.firstChild;
    expect(button).to.have.class(classes.root);
  });

  describe('prop: disabled', () => {
    it('should render with a opacity of 0', () => {
      const { container } = render(<TabScrollButton {...defaultProps} disabled />);
      const button = container.firstChild;
      expect(button).to.have.class(classes.disabled);
    });
  });

  describe('prop: direction', () => {
    it('should render with the left icon', () => {
      render(<TabScrollButton {...defaultProps} {...defaultProps} direction="left" disabled />);

      expect(queryAllByIcon(document.body, KeyboardArrowLeft)).to.have.length(1);
    });

    it('should render with the right icon', () => {
      render(<TabScrollButton {...defaultProps} {...defaultProps} direction="right" disabled />);

      expect(queryAllByIcon(document.body, KeyboardArrowRight)).to.have.length(1);
    });
  });

  it('should render with the custom start icon', () => {
    render(
      <TabScrollButton
        {...defaultProps}
        direction="left"
        disabled
        slots={{
          StartScrollButtonIcon: ArrowBackIcon,
        }}
      />,
    );

    expect(queryAllByIcon(document.body, ArrowBackIcon)).to.have.length(1);
  });

  it('should render with the custom end icon', () => {
    render(
      <TabScrollButton
        {...defaultProps}
        direction="right"
        disabled
        slots={{
          EndScrollButtonIcon: ArrowForwardIcon,
        }}
      />,
    );

    expect(queryAllByIcon(document.body, ArrowForwardIcon)).to.have.length(1);
  });
});
