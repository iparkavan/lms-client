import { ColumnDef, RowData, Table as TanStackTable } from '@tanstack/react-table';
import { boolean } from 'zod';

interface ReusableTableToolbarContext<TData extends RowData> {
  table: TanStackTable<TData>;
  selectedRows: TData[];
  activeFilterCount: number;
  clearFilters: () => void;
}

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  isLoading?: boolean;
  searchPlaceholder?: string;
  loadingMessage?: string;
  emptyMessage?: string;
  showColumnVisibility?: boolean;
  onSelectedRowsChange?: (selectedRows: TData[]) => void;
  renderToolbarActions?: (context: ReusableTableToolbarContext<TData>) => React.ReactNode;
  searchable?: boolean;
  selectable?: boolean;
  pagination?: boolean;
  children?: React.ReactNode;
  tableViewportClassName?: string;
  tableViewportOffset?: number;
  enableRowSelection?: boolean;
}

export interface DataTableToolbarProps<TData> {
  table: TanStackTable<TData>;
  children?: React.ReactNode;
}

export interface DataTablePaginationProps {
  selectedCount: number;
  filteredCount: number;
  pageIndex: number;
  pageCount: number;
  pageSize: number;
  canPreviousPage: boolean;
  canNextPage: boolean;
  onPreviousPage: () => void;
  onNextPage: () => void;
  onPageChange: (pageIndex: number) => void;
  onPageSizeChange: (pageSize: number) => void;
}

export interface DataTableSearchProps<TData> {
  table: TanStackTable<TData>;

  placeholder?: string;
}

export interface DataTableViewOptionsProps<TData> {
  table: TanStackTable<TData>;
}
