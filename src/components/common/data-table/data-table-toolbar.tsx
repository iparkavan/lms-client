'use client';

import { Table } from '@tanstack/react-table';

import { DataTableSearch } from './data-table-search';
import { DataTableViewOptions } from './data-table-view-options';

interface Props<TData> {
  table: Table<TData>;
  children?: React.ReactNode;
}

export function DataTableToolbar<TData>({ table, children }: Props<TData>) {
  return (
    <div className="flex items-center justify-between gap-4">
      <DataTableSearch table={table} />

      <div className="flex items-center gap-2">
        {children}

        <DataTableViewOptions table={table} />
      </div>
    </div>
  );
}
