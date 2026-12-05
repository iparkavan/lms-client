'use client';

import { Skeleton } from '@/components/ui/skeleton';

import { TableCell, TableRow } from '@/components/ui/table';

interface Props {
  columns: number;
}

export function DataTableLoading({ columns }: Props) {
  return (
    <>
      {Array.from({ length: 8 }).map((_, index) => (
        <TableRow key={index}>
          {Array.from({
            length: columns,
          }).map((_, i) => (
            <TableCell key={i}>
              <Skeleton className="h-5 w-full" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}
