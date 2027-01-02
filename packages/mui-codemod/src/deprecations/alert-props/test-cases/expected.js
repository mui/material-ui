import Alert from '@mui/material/Alert';

<Alert
  slots={{
    closeButton: ComponentsButton
  }}
  slotProps={{ closeButton: componentsButtonProps }}
/>;
<Alert
  slots={{
    closeIcon: SlotsIcon,
    closeButton: ComponentsButton
  }}
  slotProps={{
    closeIcon: slotsIconProps,
    closeButton: componentsButtonProps
  }} />;
<Alert
  slots={{ closeIcon: SlotsIcon, closeButton: SlotsButton }}
  slotProps={{ closeIcon: slotsIconProps, closeButton: {
    ...componentsButtonProps,
    ...slotsButtonProps
  } }} />;
<Alert
  slots={{ closeIcon: SlotsIcon, closeButton: SlotsButton }}
  slotProps={{ closeButton: {
    ...componentsButtonProps,
    ...slotsButtonProps
  }, closeIcon: {
    ...componentsIconProps,
    ...slotsIconProps
  } }} />;
// `components` stays if its keys are unknown, they need another case in `slots`
<Alert components={components} slotProps={componentsProps} />;
<Alert components={{ CloseButton: ComponentsButton, ...components }} />;
<Alert
  slots={{
    closeButton: ComponentsButton,
    ...slots
  }} />;
<Alert
  slots={{
    closeButton: ComponentsButton,
    ...slots
  }} />;
<Alert
  slotProps={{
    closeButton: componentsButtonProps,
    ...slotProps
  }} />;
<Alert
  slotProps={{
    ...componentsProps,
    closeButton: slotsButtonProps
  }} />;
<Alert
  slotProps={{
    ...componentsProps,

    closeButton: {
      ...componentsButtonProps,
      ...slotsButtonProps
    }
  }} />;
<Alert
  slotProps={{ closeButton: {
    ...componentsButtonProps,
    ...slotsButtonProps
  } }}
  slots={{
    closeButton: ComponentsButton
  }} />;
<Alert
  slotProps={{
    ...componentsProps,

    'closeButton': {
      ...componentsButtonProps,
      ...slotsButtonProps
    }
  }} />;
