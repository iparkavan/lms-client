'use client';

import { Table } from '@tanstack/react-table';

import { Input } from '@/components/ui/input';

interface DataTableSearchProps<TData> {
  table: Table<TData>;
  placeholder?: string;
}

export function DataTableSearch<TData>({
  table,
  placeholder = 'Search...',
}: DataTableSearchProps<TData>) {
  return (
    <Input
      placeholder={placeholder}
      value={(table.getState().globalFilter as string) ?? ''}
      onChange={(event) => table.setGlobalFilter(event.target.value)}
      className="h-9 w-62.5"
    />
  );
}
