import Alert from '@mui/material/Alert';

<Alert
  components={{ CloseButton: ComponentsButton }}
  componentsProps={{ closeButton: componentsButtonProps }}
/>;
<Alert
  slots={{ closeIcon: SlotsIcon }}
  components={{ CloseButton: ComponentsButton }}
  slotProps={{ closeIcon: slotsIconProps }}
  componentsProps={{ closeButton: componentsButtonProps }}
/>;
<Alert
  slots={{ closeIcon: SlotsIcon, closeButton: SlotsButton }}
  components={{ CloseButton: ComponentsButton }}
  slotProps={{ closeIcon: slotsIconProps, closeButton: slotsButtonProps }}
  componentsProps={{ closeButton: componentsButtonProps }}
/>;
<Alert
  slots={{ closeIcon: SlotsIcon, closeButton: SlotsButton }}
  components={{ CloseButton: ComponentsButton }}
  slotProps={{ closeIcon: slotsIconProps, closeButton: slotsButtonProps }}
  componentsProps={{ closeButton: componentsButtonProps, closeIcon: componentsIconProps }}
/>;
// `components` stays if its keys are unknown, they need another case in `slots`
<Alert components={components} componentsProps={componentsProps} />;
<Alert components={{ CloseButton: ComponentsButton, ...components }} />;
<Alert components={{ CloseButton: ComponentsButton }} slots={slots} />;
<Alert components={{ CloseButton: ComponentsButton }} slots={{ ...slots }} />;
<Alert componentsProps={{ closeButton: componentsButtonProps }} slotProps={slotProps} />;
<Alert componentsProps={componentsProps} slotProps={{ closeButton: slotsButtonProps }} />;
<Alert
  componentsProps={{ closeButton: componentsButtonProps, ...componentsProps }}
  slotProps={{ closeButton: slotsButtonProps }}
/>;
<Alert
  components={{ 'CloseButton': ComponentsButton }}
  componentsProps={{ 'closeButton': componentsButtonProps }}
  slotProps={{ closeButton: slotsButtonProps }}
/>;
<Alert
  componentsProps={{ closeButton: componentsButtonProps, ...componentsProps }}
  slotProps={{ 'closeButton': slotsButtonProps }}
/>;
