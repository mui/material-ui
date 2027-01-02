import * as React from 'react';
import { expectType } from '@mui/types';
import Pagination from '@mui/material/Pagination';
import PaginationItem from '@mui/material/PaginationItem';
import usePagination from '@mui/material/usePagination';

function PaginationTest() {
  const { items } = usePagination({ count: 3 });
  const current = items[0]['aria-current'];
  expectType<'page' | undefined, typeof current>(current);

  return (
    <Pagination
      renderItem={(item) => {
        const { 'aria-label': label, 'aria-current': ariaCurrent } = item;
        expectType<string, typeof label>(label);
        expectType<'page' | undefined, typeof ariaCurrent>(ariaCurrent);
        return <PaginationItem {...item} />;
      }}
    />
  );
}
