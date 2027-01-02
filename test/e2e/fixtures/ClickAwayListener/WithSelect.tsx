import * as React from 'react';
import ClickAwayListener from '@mui/material/ClickAwayListener';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';

export default function WithSelect() {
  const [count, setCount] = React.useState(0);

  return (
    <React.Fragment>
      <ClickAwayListener onClickAway={() => setCount((value) => value + 1)}>
        <Select defaultValue={10}>
          <MenuItem value={10}>Ten</MenuItem>
          <MenuItem value={20}>Twenty</MenuItem>
        </Select>
      </ClickAwayListener>
      <button type="button">Outside</button>
      <output>{count}</output>
    </React.Fragment>
  );
}
