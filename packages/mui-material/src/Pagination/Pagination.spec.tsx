import * as React from 'react';
import { expectType } from '@mui/types';
import type { PaginationProps, PaginationRenderItemParams } from '@mui/material/Pagination';
import Pagination from '@mui/material/Pagination';
import PaginationItem from '@mui/material/PaginationItem';
import type { UsePaginationItem } from '@mui/material/usePagination';
import usePagination from '@mui/material/usePagination';

function renderWithoutAriaLabel(
  renderItem: NonNullable<PaginationProps['renderItem']>,
  item: UsePaginationItem,
) {
  const params: PaginationRenderItemParams = {
    ...item,
    color: 'primary',
    shape: 'rounded',
    size: 'medium',
    variant: 'text',
  };
  return renderItem(params);
}

function PaginationTest() {
  const { items } = usePagination({ count: 3 });
  const current = items[0]['aria-current'];
  expectType<'page' | undefined, typeof current>(current);

  return (
    <Pagination
      renderItem={(item) => {
        const { 'aria-label': label, 'aria-current': ariaCurrent } = item;
        expectType<string | undefined, typeof label>(label);
        expectType<'page' | undefined, typeof ariaCurrent>(ariaCurrent);
        return <PaginationItem {...item} />;
      }}
    />
  );
}
