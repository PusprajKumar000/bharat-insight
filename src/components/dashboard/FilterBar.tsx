'use client';

import { useState, useRef, useEffect } from 'react';
import { useGridStore } from '@/stores/gridStore';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Search, X, ChevronDown } from 'lucide-react';
import { INDIAN_STATES, DEPARTMENTS, YEARS, STATUSES } from '@/lib/constants';
import toast from 'react-hot-toast';

interface MultiSelectProps {
  label: string;
  options: (string | number)[];
  selected: (string | number)[];
  onChange: (values: (string | number)[]) => void;
}

function MultiSelect({ label, options, selected, onChange }: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const filtered = options.filter((o) =>
    String(o).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 px-3 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-300 hover:border-zinc-700 transition-colors cursor-pointer min-w-30"
      >
        <span className="truncate">
          {selected.length > 0 ? `${label} (${selected.length})` : label}
        </span>
        <ChevronDown size={14} className="text-zinc-500 shrink-0" />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 w-64 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl z-50 overflow-hidden">
          <div className="p-2 border-b border-zinc-800">
            <input
              type="text"
              placeholder={`Search ${label}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
            />
          </div>
          <div className="max-h-48 overflow-y-auto p-1">
            {filtered.map((option) => (
              <label
                key={String(option)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-800 rounded-lg cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={selected.includes(option)}
                  onChange={() => {
                    if (selected.includes(option)) {
                      onChange(selected.filter((s) => s !== option));
                    } else {
                      onChange([...selected, option]);
                    }
                  }}
                  className="rounded border-zinc-700 bg-zinc-800 text-purple-500"
                />
                {String(option)}
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface FilterBarProps {
  filteredCount: number;
  totalCount: number;
}

export function FilterBar({ filteredCount, totalCount }: FilterBarProps) {
  const {
    filters,
    setSearch,
    setStateFilter,
    setDepartmentFilter,
    setYearFilter,
    setStatusFilter,
    clearFilters,
  } = useGridStore();

  const hasFilters =
    filters.search ||
    filters.states.length > 0 ||
    filters.departments.length > 0 ||
    filters.years.length > 0 ||
    filters.statuses.length > 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-50 max-w-xs">
          <Input
            placeholder="Fuzzy search across all columns..."
            value={filters.search}
            onChange={(e) => setSearch(e.target.value)}
            icon={<Search size={16} />}
          />
        </div>
        <MultiSelect
          label="State"
          options={INDIAN_STATES}
          selected={filters.states}
          onChange={(v) => setStateFilter(v as string[])}
        />
        <MultiSelect
          label="Department"
          options={DEPARTMENTS}
          selected={filters.departments}
          onChange={(v) => setDepartmentFilter(v as string[])}
        />
        <MultiSelect
          label="Year"
          options={YEARS}
          selected={filters.years}
          onChange={(v) => setYearFilter(v as number[])}
        />
        <MultiSelect
          label="Status"
          options={STATUSES as unknown as string[]}
          selected={filters.statuses}
          onChange={(v) => setStatusFilter(v as string[])}
        />
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={() => { clearFilters(); toast.success('Filters cleared'); }}>
            <X size={14} /> Clear All
          </Button>
        )}
      </div>

      {/* Active filter chips */}
      {hasFilters && (
        <div className="flex flex-wrap items-center gap-2">
          {filters.states.map((s) => (
            <span key={s} className="px-2 py-0.5 bg-zinc-800 border border-zinc-700 rounded-full text-xs text-zinc-300 flex items-center gap-1">
              {s}
              <button className="cursor-pointer" onClick={() => setStateFilter(filters.states.filter((x) => x !== s))}><X size={10} /></button>
            </span>
          ))}
          {filters.departments.map((d) => (
            <span key={d} className="px-2 py-0.5 bg-zinc-800 border border-zinc-700 rounded-full text-xs text-zinc-300 flex items-center gap-1">
              {d}
              <button className="cursor-pointer" onClick={() => setDepartmentFilter(filters.departments.filter((x) => x !== d))}><X size={10} /></button>
            </span>
          ))}
          {filters.years.map((y) => (
            <span key={y} className="px-2 py-0.5 bg-zinc-800 border border-zinc-700 rounded-full text-xs text-zinc-300 flex items-center gap-1">
              {y}
              <button className="cursor-pointer" onClick={() => setYearFilter(filters.years.filter((x) => x !== y))}><X size={10} /></button>
            </span>
          ))}
          {filters.statuses.map((s) => (
            <span key={s} className="px-2 py-0.5 bg-zinc-800 border border-zinc-700 rounded-full text-xs text-zinc-300 flex items-center gap-1">
              {s}
              <button className="cursor-pointer" onClick={() => setStatusFilter(filters.statuses.filter((x) => x !== s))}><X size={10} /></button>
            </span>
          ))}
        </div>
      )}

      <div className="text-xs text-zinc-500">
        Showing {filteredCount.toLocaleString('en-IN')} of {totalCount.toLocaleString('en-IN')} records
      </div>
    </div>
  );
}
