'use client';

import { Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { FilterState } from '@/types/type';
import { useEffect, useState } from 'react';

interface ColumnFilterProps {
  columnId: string;
  type: 'select' | 'date' | 'datetime';
  options?: { value: string; label: string }[];
  value: FilterState | undefined;
  onChange: (val: FilterState | undefined) => void;
}

export function ColumnFilter({ columnId, type, options = [], value, onChange }: ColumnFilterProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const [draft, setDraft] = useState<FilterState>(
    () =>
      value || {
        selected: [],
        mode: 'range',
        operator: 'eq',
        singleDate: '',
        from: '',
        to: '',
      }
  );

  useEffect(() => {
    if (value) setDraft(value);
  }, [value]);

  const handleApply = () => {
    onChange(draft);
    setOpen(false);
  };

  const handleClear = () => {
    const empty: FilterState =
      type === 'select'
        ? { selected: [] }
        : { mode: 'range', operator: 'eq', singleDate: '', from: '', to: '' };
    setDraft(empty);
    onChange(undefined);
    setOpen(false);
  };

  const isActive =
    !!value &&
    ((type === 'select' && (value.selected?.length ?? 0) > 0) ||
      (type === 'date' &&
        (value.mode === 'compare' ? !!value.singleDate : !!value.from || !!value.to)) ||
      (type === 'datetime' && (!!value.from || !!value.to)));

  const filteredOptions = options.filter((o) =>
    o.label.toLowerCase().includes(search.toLowerCase())
  );
  const allSelected =
    filteredOptions.length > 0 && filteredOptions.every((o) => draft.selected?.includes(o.value));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={`ml-1 h-6 w-6 p-0 ${isActive ? 'text-primary' : 'text-gray-400'}`}
        >
          <Filter className="h-3 w-3" fill={isActive ? 'currentColor' : 'none'} />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-60 p-3" align="start">
        {type === 'select' && (
          <div className="space-y-2">
            <div className="relative">
              <Input
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-8 pr-7 text-xs"
              />
              {search && (
                <X
                  className="absolute top-2.5 right-2 h-3 w-3 cursor-pointer text-gray-400"
                  onClick={() => setSearch('')}
                />
              )}
            </div>
            <div className="border-border flex items-center space-x-2 border-b py-1">
              <Checkbox
                id="all"
                checked={allSelected}
                onCheckedChange={(checked) => {
                  const currentVals = filteredOptions.map((o) => o.value);
                  setDraft((prev) => ({
                    selected: checked
                      ? Array.from(new Set([...(prev.selected || []), ...currentVals]))
                      : (prev.selected || []).filter((v) => !currentVals.includes(v)),
                  }));
                }}
              />
              <label htmlFor="all" className="cursor-pointer text-xs font-semibold">
                Select All
              </label>
            </div>
            <div className="max-h-40 space-y-1 overflow-y-auto">
              {filteredOptions.map((opt) => (
                <div key={opt.value} className="flex items-center space-x-2 py-0.5">
                  <Checkbox
                    id={opt.value}
                    checked={draft.selected?.includes(opt.value)}
                    onCheckedChange={() => {
                      setDraft((prev) => {
                        const selected = prev.selected?.includes(opt.value)
                          ? prev.selected.filter((v) => v !== opt.value)
                          : [...(prev.selected || []), opt.value];
                        return { ...prev, selected };
                      });
                    }}
                  />
                  <label htmlFor={opt.value} className="cursor-pointer truncate text-xs">
                    {opt.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}

        {(type === 'date' || type === 'datetime') && (
          <div className="space-y-3 text-xs">
            {type === 'date' && (
              <div className="grid grid-cols-2 gap-1 rounded border bg-gray-50 p-1">
                <button
                  onClick={() => setDraft((p) => ({ ...p, mode: 'range' }))}
                  className={`rounded py-1 text-center ${draft.mode === 'range' ? 'bg-blue-600 text-white' : 'text-gray-600'}`}
                >
                  Range
                </button>
                <button
                  onClick={() => setDraft((p) => ({ ...p, mode: 'compare' }))}
                  className={`rounded py-1 text-center ${draft.mode === 'compare' ? 'bg-blue-600 text-white' : 'text-gray-600'}`}
                >
                  Compare
                </button>
              </div>
            )}

            {draft.mode === 'range' || type === 'datetime' ? (
              <div className="space-y-2">
                <div>
                  <label className="mb-1 block text-gray-500">From</label>
                  <Input
                    type={type === 'datetime' ? 'datetime-local' : 'date'}
                    value={draft.from || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, from: e.target.value }))}
                    className="h-8 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-gray-500">To</label>
                  <Input
                    type={type === 'datetime' ? 'datetime-local' : 'date'}
                    value={draft.to || ''}
                    onChange={(e) => setDraft((p) => ({ ...p, to: e.target.value }))}
                    className="h-8 text-xs"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex gap-1">
                  {(['lt', 'eq', 'gt'] as const).map((op) => (
                    <button
                      key={op}
                      onClick={() => setDraft((p) => ({ ...p, operator: op }))}
                      className={`flex-1 rounded border py-1 text-center font-bold ${draft.operator === op ? 'border-blue-600 bg-blue-50 text-blue-600' : 'bg-white text-gray-600'}`}
                    >
                      {op === 'lt' ? '<' : op === 'eq' ? '=' : '>'}
                    </button>
                  ))}
                </div>
                <Input
                  type="date"
                  value={draft.singleDate || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, singleDate: e.target.value }))}
                  className="h-8 text-xs"
                />
              </div>
            )}
          </div>
        )}

        <div className="border-border mt-2 flex items-center justify-end gap-2 border-t pt-2">
          <Button size="sm" variant="outline" onClick={handleClear}>
            Clear
          </Button>
          <Button size="sm" onClick={handleApply}>
            Filter
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
