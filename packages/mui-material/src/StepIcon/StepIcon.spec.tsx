import StepIcon from '@mui/material/StepIcon';

<StepIcon icon={<div>icon</div>} />;
<StepIcon icon={<div>icon</div>} titleAccess="title" />;

// The root element is an <svg>.
<StepIcon
  icon={1}
  onClick={(event) => {
    const target: SVGSVGElement = event.currentTarget;
  }}
/>;
