"use client";

import { flexRender, Table as TanStackTable } from "@tanstack/react-table";

import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import { DataTablePagination } from "./data-table-pagination";
import { DataTableProps } from "@/types/data-table-types";
import { useCallback, useEffect, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { List, X } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DataTableLoading } from "./data-table-loading";
import { DataTableEmpty } from "./data-table-empty";
import { cn } from "@/lib/utils";
import { useDataTable } from "@/hooks/use-data-table";

export function DataTable<TData, TValue>({
  columns,
  data = [],
  isLoading = false,
  children,
  pagination,
  searchPlaceholder = "Global Search...",
  loadingMessage = "Loading Data...",
  // emptyMessage = 'No results found.',
  showColumnVisibility = false,
  onSelectedRowsChange,
  renderToolbarActions,
  tableViewportClassName,
  tableViewportOffset,
  enableRowSelection = false,
}: DataTableProps<TData, TValue>) {
  const {
    table,
    setColumnFilters,
    setGlobalFilter,
    rowSelection,
    columnFilters,
    globalFilter,
  } = useDataTable({
    columns,
    data,
  });

  const selectedRows = useMemo(
    () => table.getFilteredSelectedRowModel().rows.map((row) => row.original),
    [table, rowSelection, columnFilters, globalFilter, data],
  );

  useEffect(() => {
    onSelectedRowsChange?.(selectedRows);
  }, [onSelectedRowsChange, selectedRows]);

  const clearFilters = useCallback(() => {
    setColumnFilters([]);
    setGlobalFilter("");
  }, [setColumnFilters]);

  const activeFilterCount = columnFilters?.length;
  const visibleColumnCount = Math.max(1, table.getVisibleLeafColumns().length);

  return (
    <div className="border-border bg-card rounded-xl border p-2 shadow-sm">
      <div className="w-full space-y-3 p-1">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <Input
            placeholder={searchPlaceholder}
            value={globalFilter}
            onChange={(event) => setGlobalFilter(event.target.value)}
            className="h-9 max-w-xs text-xs"
          />

          <div className="ml-auto flex flex-wrap items-center gap-2">
            {activeFilterCount > 0 && (
              <Button
                variant="destructive"
                size="sm"
                onClick={clearFilters}
                className="h-9 gap-1 text-xs"
              >
                <X className="h-3.5 w-3.5" />
                Clear Filters ({activeFilterCount})
              </Button>
            )}

            {renderToolbarActions?.({
              table,
              selectedRows,
              activeFilterCount,
              clearFilters,
            })}

            {showColumnVisibility && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="ml-auto h-9">
                    <List className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent
                  align="end"
                  className="max-h-56 overflow-y-auto"
                >
                  {table
                    .getAllColumns()
                    .filter((column) => column.getCanHide())
                    .map((column) => (
                      <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={column.getIsVisible()}
                        onCheckedChange={(value) =>
                          column.toggleVisibility(!!value)
                        }
                        className="capitalize"
                      >
                        {column.id}
                      </DropdownMenuCheckboxItem>
                    ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </div>

        <div className="border-border bg-card rounded-lg border">
          <div
            className={cn(`overflow-auto`)}
            style={{
              maxHeight: `calc(100vh - ${tableViewportOffset ?? 0}px)`,
            }}
          >
            <Table style={{ minWidth: table.getTotalSize() }}>
              <TableHeader className="bg-card sticky top-0 z-30">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow
                    key={headerGroup.id}
                    className="border-border hover:bg-transparent"
                  >
                    {headerGroup.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        style={{ width: header.getSize() }}
                        className={cn(
                          "bg-card sticky top-0 py-3 text-xs font-semibold",
                          header.column.columnDef.meta?.sticky === "right" &&
                            "bg-card right-0 z-30 border-l",
                          header.column.columnDef.meta?.sticky === "left" &&
                            "bg-card left-0 z-30 border-r",
                        )}
                      >
                        {header.isPlaceholder
                          ? null
                          : flexRender(
                              header.column.columnDef.header,
                              header.getContext(),
                            )}

                        {header.column.getCanResize() && (
                          <div
                            onMouseDown={header.getResizeHandler()}
                            onTouchStart={header.getResizeHandler()}
                            className={`absolute top-0 right-0 h-full w-1 cursor-col-resize touch-none select-none ${
                              header.column.getIsResizing()
                                ? "bg-primary"
                                : "bg-border hover:bg-primary"
                            }`}
                          />
                        )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
              </TableHeader>

              <TableBody>
                {isLoading ? (
                  <DataTableLoading columns={columns.length} />
                ) : table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow
                      key={row.id}
                      data-state={row.getIsSelected() && "selected"}
                      className="border-border hover:bg-muted/50 data-[state=selected]:bg-primary/10"
                    >
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          style={{
                            width: cell.column.getSize(),
                            ...(cell.column.columnDef.meta?.sticky ===
                              "left" && {
                              left: `${cell.column.getStart("left")}px`,
                            }),
                            ...(cell.column.columnDef.meta?.sticky ===
                              "right" && {
                              right: `${cell.column.getAfter("right")}px`,
                            }),
                          }}
                          className={cn(
                            "truncate py-2 text-xs",
                            cell.column.columnDef.meta?.sticky === "left" &&
                              "bg-muted border-border sticky z-20 border-r",
                            cell.column.columnDef.meta?.sticky === "right" &&
                              "bg-muted border-border sticky z-20 border-l",
                          )}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <DataTableEmpty columns={columns.length} />
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="flex items-center justify-between px-4">
          <div>
            {enableRowSelection && (
              <div className="text-muted-foreground text-xs sm:text-sm">
                {table.getFilteredSelectedRowModel().rows.length} of{" "}
                {table.getFilteredRowModel().rows.length} row(s) selected
              </div>
            )}
          </div>

          {pagination && <DataTablePagination table={table} />}
        </div>
      </div>
    </div>
  );
}
