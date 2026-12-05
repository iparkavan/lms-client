// 'use client';

import { Table } from '@tanstack/react-table';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { useCallback } from 'react';

interface Props<TData> {
  table: Table<TData>;
}

export function DataTablePagination<TData>({ table }: Props<TData>) {
  const pageIndex = table.getState().pagination.pageIndex;
  const pageCount = table.getPageCount();

  // Helper hook logic to generate standard pagination window sequences (e.g., 1, 2, ... 5)
  const getVisiblePages = useCallback(() => {
    const visiblePages: (number | string)[] = [];
    if (pageCount <= 5) {
      for (let i = 0; i < pageCount; i++) visiblePages.push(i);
    } else {
      if (pageIndex <= 2) {
        visiblePages.push(0, 1, 2, 'ellipsis', pageCount - 1);
      } else if (pageIndex >= pageCount - 3) {
        visiblePages.push(0, 'ellipsis', pageCount - 3, pageCount - 2, pageCount - 1);
      } else {
        visiblePages.push(0, 'ellipsis', pageIndex, 'ellipsis', pageCount - 1);
      }
    }
    return visiblePages;
  }, [pageIndex, pageCount]);

  return (
    <div className="flex flex-col items-center justify-between gap-4 rounded-lg px-3 sm:flex-row">
      {/* Selection Stats */}

      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8">
        {/* Page Size */}
        <div className="flex items-center gap-2">
          <span className="text-foreground text-xs font-medium sm:text-sm">Rows per page</span>

          <Select
            value={`${table.getState().pagination.pageSize}`}
            onValueChange={(value) => table.setPageSize(Number(value))}
          >
            <SelectTrigger className="border-border bg-background h-8 w-[72px] text-xs">
              <SelectValue />
            </SelectTrigger>

            <SelectContent className="border-border bg-popover">
              {[10, 20, 30, 40, 50].map((size) => (
                <SelectItem key={size} value={`${size}`} className="text-xs">
                  {size}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Pagination */}
        <Pagination className="mx-0 w-auto">
          <PaginationContent className="gap-1">
            <PaginationItem>
              <PaginationPrevious
                onClick={() => table.previousPage()}
                className={`h-8 cursor-pointer text-xs transition-colors ${
                  !table.getCanPreviousPage()
                    ? 'pointer-events-none opacity-40'
                    : 'hover:bg-accent hover:text-accent-foreground'
                }`}
              />
            </PaginationItem>

            {getVisiblePages().map((page, idx) => {
              if (page === 'ellipsis') {
                return (
                  <PaginationItem key={`ellipsis-${idx}`}>
                    <PaginationEllipsis className="text-muted-foreground h-8 w-8" />
                  </PaginationItem>
                );
              }

              return (
                <PaginationItem key={page}>
                  <PaginationLink
                    isActive={pageIndex === page}
                    onClick={() => table.setPageIndex(Number(page))}
                    className="h-8 w-8 cursor-pointer text-xs transition-colors"
                  >
                    {Number(page) + 1}
                  </PaginationLink>
                </PaginationItem>
              );
            })}

            <PaginationItem>
              <PaginationNext
                onClick={() => table.nextPage()}
                className={`h-8 cursor-pointer text-xs transition-colors ${
                  !table.getCanNextPage()
                    ? 'pointer-events-none opacity-40'
                    : 'hover:bg-accent hover:text-accent-foreground'
                }`}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
