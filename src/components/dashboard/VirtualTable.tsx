'use client';

import { useMemo, useRef, useCallback, useState, useEffect } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  createColumnHelper,
  flexRender,
  SortingState,
  ColumnResizeMode,
} from '@tanstack/react-table';
import { useVirtualizer } from '@tanstack/react-virtual';
import { DataRecord } from '@/types';
import { useGridStore } from '@/stores/gridStore';
import { useAuthStore } from '@/stores/authStore';
import { useTenantStore } from '@/stores/tenantStore';
import { formatIndianNumber, getStatusColor, downloadCSV } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { ChevronUp, ChevronDown, Download, Trash2, Pencil, Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const STATES = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'];
const DEPARTMENTS = ['Health','Education','Agriculture','Infrastructure','Finance','Welfare','Energy','Water'];
const CATEGORIES = ['Urban','Rural','Semi-Urban'];
const STATUSES: DataRecord['status'][] = ['Active','Completed','Pending','Cancelled'];

const BLANK_FORM = (): Omit<DataRecord,'id'> => ({
  state: STATES[0],
  district: '',
  department: DEPARTMENTS[0],
  category: CATEGORIES[0],
  year: new Date().getFullYear(),
  value: 0,
  status: 'Active',
  budget_allocated: 0,
  beneficiaries: 0,
});

const columnHelper = createColumnHelper<DataRecord>();

interface VirtualTableProps {
  data: DataRecord[];
  isLoading: boolean;
}

export function VirtualTable({ data, isLoading }: VirtualTableProps) {
  const { selectedRows, toggleRowSelection, selectAllRows, clearSelection } = useGridStore();
  const { role } = useAuthStore();
  const { currentTenant } = useTenantStore();
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnResizeMode] = useState<ColumnResizeMode>('onChange');

  // Local CRUD overrides (survive filter changes from parent)
  const [addedRecords, setAddedRecords] = useState<DataRecord[]>([]);
  const [editedMap, setEditedMap] = useState<Map<number, DataRecord>>(new Map());
  const [deletedIds, setDeletedIds] = useState<Set<number>>(new Set());

  // Modal states
  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState<Omit<DataRecord,'id'>>(BLANK_FORM());
  const [editRecord, setEditRecord] = useState<DataRecord | null>(null);
  const [editForm, setEditForm] = useState<DataRecord | null>(null);
  const [deleteRecord, setDeleteRecord] = useState<DataRecord | null>(null);
  const [deleteBulkOpen, setDeleteBulkOpen] = useState(false);

  const parentRef = useRef<HTMLDivElement>(null);

  // Merge prop data with local overrides
  const effectiveData = useMemo(() => {
    const base = data
      .filter((r) => !deletedIds.has(r.id))
      .map((r) => editedMap.get(r.id) ?? r);
    // added records that haven't been deleted
    const extras = addedRecords.filter((r) => !deletedIds.has(r.id));
    return [...base, ...extras];
  }, [data, addedRecords, editedMap, deletedIds]);

  // Handlers
  const handleAddSave = useCallback(() => {
    if (!addForm.district.trim()) {
      toast.error('District is required');
      return;
    }
    const newId = Date.now(); // unique local id
    const record: DataRecord = { id: newId, ...addForm, value: Number(addForm.value), budget_allocated: Number(addForm.budget_allocated), beneficiaries: Number(addForm.beneficiaries) };
    setAddedRecords((prev) => [record, ...prev]);
    setAddOpen(false);
    setAddForm(BLANK_FORM());
    toast.success('Record added successfully');
  }, [addForm]);

  const handleEditSave = useCallback(() => {
    if (!editForm) return;
    setEditedMap((prev) => {
      const next = new Map(prev);
      next.set(editForm.id, { ...editForm, value: Number(editForm.value), budget_allocated: Number(editForm.budget_allocated), beneficiaries: Number(editForm.beneficiaries) });
      return next;
    });
    setEditRecord(null);
    setEditForm(null);
    toast.success('Record updated successfully');
  }, [editForm]);

  const handleDeleteOne = useCallback(() => {
    if (!deleteRecord) return;
    setDeletedIds((prev) => new Set([...prev, deleteRecord.id]));
    clearSelection();
    setDeleteRecord(null);
    toast.success(`Record #${deleteRecord.id} deleted`);
  }, [deleteRecord, clearSelection]);

  const handleDeleteBulk = useCallback(() => {
    setDeletedIds((prev) => new Set([...prev, ...selectedRows]));
    const count = selectedRows.size;
    clearSelection();
    setDeleteBulkOpen(false);
    toast.success(`Deleted ${count} records`);
  }, [selectedRows, clearSelection]);

  const columns = useMemo(() => {
    const cols = [
      columnHelper.display({
        id: 'select',
        size: 40,
        header: () => (
          <input
            type="checkbox"
            checked={selectedRows.size === effectiveData.length && effectiveData.length > 0}
            onChange={() => {
              if (selectedRows.size === effectiveData.length) clearSelection();
              else selectAllRows(effectiveData.map((d) => d.id));
            }}
            className="rounded border-zinc-700 bg-zinc-800 cursor-pointer"
          />
        ),
        cell: ({ row }) => (
          <input
            type="checkbox"
            checked={selectedRows.has(row.original.id)}
            onChange={() => toggleRowSelection(row.original.id)}
            className="rounded border-zinc-700 bg-zinc-800 cursor-pointer"
          />
        ),
      }),
      columnHelper.accessor('id', {
        header: 'ID',
        size: 70,
        cell: (info) => <span className="text-zinc-500">#{info.getValue()}</span>,
      }),
      columnHelper.accessor('state', {
        header: 'State',
        size: 150,
        cell: (info) => <span className="truncate">{info.getValue()}</span>,
      }),
      columnHelper.accessor('district', {
        header: 'District',
        size: 140,
        cell: (info) => <span className="truncate text-zinc-400">{info.getValue()}</span>,
      }),
      columnHelper.accessor('department', {
        header: 'Department',
        size: 130,
        cell: (info) => <span className="text-zinc-400">{info.getValue()}</span>,
      }),
      columnHelper.accessor('category', {
        header: 'Category',
        size: 120,
        cell: (info) => <span className="text-zinc-400">{info.getValue()}</span>,
      }),
      columnHelper.accessor('year', {
        header: 'Year',
        size: 70,
      }),
      columnHelper.accessor('value', {
        header: 'Value',
        size: 110,
        cell: (info) => <span className="font-mono">₹{formatIndianNumber(info.getValue())}</span>,
      }),
      columnHelper.accessor('status', {
        header: 'Status',
        size: 100,
        cell: (info) => {
          const status = info.getValue();
          const colorClass = getStatusColor(status);
          return (
            <span className={`px-2 py-0.5 rounded-full text-xs border ${colorClass}`}>
              {status}
            </span>
          );
        },
      }),
      columnHelper.accessor('budget_allocated', {
        header: 'Budget',
        size: 110,
        cell: (info) => <span className="font-mono text-zinc-400">₹{formatIndianNumber(info.getValue())}</span>,
      }),
      columnHelper.accessor('beneficiaries', {
        header: 'Beneficiaries',
        size: 110,
        cell: (info) => <span className="text-zinc-400">{formatIndianNumber(info.getValue())}</span>,
      }),
    ];

    if (role === 'admin') {
      cols.push(
        columnHelper.display({
          id: 'actions',
          header: 'Actions',
          size: 90,
          cell: ({ row }) => (
            <div className="flex items-center gap-1">
              <button
                onClick={() => { setEditRecord(row.original); setEditForm({ ...row.original }); }}
                className="p-1 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded transition-colors cursor-pointer"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={() => setDeleteRecord(row.original)}
                className="p-1 text-zinc-500 hover:text-red-400 hover:bg-zinc-800 rounded transition-colors cursor-pointer"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ),
        })
      );
    }

    return cols;
  }, [role, selectedRows, effectiveData, clearSelection, selectAllRows, toggleRowSelection]);

  const table = useReactTable({
    data: effectiveData,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    columnResizeMode,
  });

  const { rows } = table.getRowModel();

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,
    overscan: 10,
  });

  const handleExport = useCallback(() => {
    const selectedData = selectedRows.size > 0
      ? effectiveData.filter((d) => selectedRows.has(d.id))
      : effectiveData;
    downloadCSV(selectedData as unknown as Record<string, unknown>[], 'bharat-insight-export.csv');
    toast.success(`Exported ${selectedData.length.toLocaleString()} records`);
  }, [effectiveData, selectedRows]);

  if (isLoading) {
    return <TableSkeleton />;
  }

  return (
    <>
      {/* Action bar */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {role === 'admin' && (
            <Button variant="gradient" size="sm" onClick={() => { setAddForm(BLANK_FORM()); setAddOpen(true); }}>
              <Plus size={14} /> Add Record
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download size={14} /> Export CSV
          </Button>
        </div>
        {selectedRows.size > 0 && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-zinc-400">{selectedRows.size} rows selected</span>
            {role === 'admin' && (
              <Button variant="danger" size="sm" onClick={() => setDeleteBulkOpen(true)}>
                <Trash2 size={14} /> Delete Selected
              </Button>
            )}
            <Button variant="ghost" size="sm" onClick={clearSelection}>
              Clear
            </Button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
        <div
          ref={parentRef}
          className="overflow-auto"
          style={{ height: 'calc(100vh - 340px)' }}
        >
          <div style={{ minWidth: table.getTotalSize() }}>
            {/* Header */}
            <div className="sticky top-0 z-10 bg-zinc-900 border-b border-zinc-800">
              {table.getHeaderGroups().map((headerGroup) => (
                <div key={headerGroup.id} className="flex">
                  {headerGroup.headers.map((header) => (
                    <div
                      key={header.id}
                      className="relative flex items-center px-3 py-2.5 text-xs font-medium text-zinc-400 select-none"
                      style={{ width: header.getSize() }}
                    >
                      {header.isPlaceholder ? null : (
                        <div
                          className={header.column.getCanSort() ? 'cursor-pointer flex items-center gap-1 hover:text-white' : ''}
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getIsSorted() === 'asc' && <ChevronUp size={12} />}
                          {header.column.getIsSorted() === 'desc' && <ChevronDown size={12} />}
                        </div>
                      )}
                      {/* Resize handle */}
                      <div
                        onMouseDown={header.getResizeHandler()}
                        onTouchStart={header.getResizeHandler()}
                        className="absolute right-0 top-0 h-full w-1 cursor-col-resize hover:bg-purple-500/50"
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>

            {/* Body */}
            <div
              style={{
                height: `${rowVirtualizer.getTotalSize()}px`,
                position: 'relative',
              }}
            >
              {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                const row = rows[virtualRow.index];
                const isSelected = selectedRows.has(row.original.id);
                return (
                  <div
                    key={row.id}
                    className={`flex absolute w-full border-b border-zinc-800/30 transition-colors ${
                      isSelected
                        ? 'bg-blue-950/30 border-l-2 border-l-blue-500/40'
                        : virtualRow.index % 2 === 0
                          ? 'bg-zinc-950'
                          : 'bg-zinc-900/50'
                    } hover:bg-zinc-800/50`}
                    style={{
                      height: `${virtualRow.size}px`,
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <div
                        key={cell.id}
                        className="flex items-center px-3 text-sm text-zinc-300 overflow-hidden"
                        style={{ width: cell.column.getSize() }}
                      >
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Add Record Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add New Record">
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">State *</label>
              <select value={addForm.state} onChange={(e) => setAddForm((p) => ({ ...p, state: e.target.value }))} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500">
                {STATES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">District *</label>
              <Input placeholder="e.g. Pune" value={addForm.district} onChange={(e) => setAddForm((p) => ({ ...p, district: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Department</label>
              <select value={addForm.department} onChange={(e) => setAddForm((p) => ({ ...p, department: e.target.value }))} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500">
                {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Category</label>
              <select value={addForm.category} onChange={(e) => setAddForm((p) => ({ ...p, category: e.target.value }))} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500">
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Year</label>
              <Input type="number" value={addForm.year} onChange={(e) => setAddForm((p) => ({ ...p, year: Number(e.target.value) }))} />
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Status</label>
              <select value={addForm.status} onChange={(e) => setAddForm((p) => ({ ...p, status: e.target.value as DataRecord['status'] }))} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500">
                {STATUSES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Value (₹)</label>
              <Input type="number" value={addForm.value} onChange={(e) => setAddForm((p) => ({ ...p, value: Number(e.target.value) }))} />
            </div>
            <div>
              <label className="text-xs text-zinc-500 mb-1 block">Budget Allocated (₹)</label>
              <Input type="number" value={addForm.budget_allocated} onChange={(e) => setAddForm((p) => ({ ...p, budget_allocated: Number(e.target.value) }))} />
            </div>
            <div className="col-span-2">
              <label className="text-xs text-zinc-500 mb-1 block">Beneficiaries</label>
              <Input type="number" value={addForm.beneficiaries} onChange={(e) => setAddForm((p) => ({ ...p, beneficiaries: Number(e.target.value) }))} />
            </div>
          </div>
          <div className="flex gap-2 pt-1">
            <Button variant="ghost" className="flex-1" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="gradient" className="flex-1" onClick={handleAddSave}>Add Record</Button>
          </div>
        </div>
      </Modal>

      {/* Edit Record Modal */}
      <Modal open={!!editRecord} onClose={() => { setEditRecord(null); setEditForm(null); }} title="Edit Record">
        {editForm && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">State</label>
                <select value={editForm.state} onChange={(e) => setEditForm((p) => p ? { ...p, state: e.target.value } : p)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500">
                  {STATES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">District</label>
                <Input value={editForm.district} onChange={(e) => setEditForm((p) => p ? { ...p, district: e.target.value } : p)} />
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Department</label>
                <select value={editForm.department} onChange={(e) => setEditForm((p) => p ? { ...p, department: e.target.value } : p)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500">
                  {DEPARTMENTS.map((d) => <option key={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Status</label>
                <select value={editForm.status} onChange={(e) => setEditForm((p) => p ? { ...p, status: e.target.value as DataRecord['status'] } : p)} className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-purple-500">
                  {STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Value (₹)</label>
                <Input type="number" value={editForm.value} onChange={(e) => setEditForm((p) => p ? { ...p, value: Number(e.target.value) } : p)} />
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Budget Allocated (₹)</label>
                <Input type="number" value={editForm.budget_allocated} onChange={(e) => setEditForm((p) => p ? { ...p, budget_allocated: Number(e.target.value) } : p)} />
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Year</label>
                <Input type="number" value={editForm.year} onChange={(e) => setEditForm((p) => p ? { ...p, year: Number(e.target.value) } : p)} />
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Beneficiaries</label>
                <Input type="number" value={editForm.beneficiaries} onChange={(e) => setEditForm((p) => p ? { ...p, beneficiaries: Number(e.target.value) } : p)} />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <Button variant="ghost" className="flex-1" onClick={() => { setEditRecord(null); setEditForm(null); }}>Cancel</Button>
              <Button variant="gradient" className="flex-1" onClick={handleEditSave}>Save Changes</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete One Confirmation */}
      <Modal open={!!deleteRecord} onClose={() => setDeleteRecord(null)} title="Confirm Delete">
        {deleteRecord && (
          <div className="space-y-4">
            <p className="text-sm text-zinc-400">
              Are you sure you want to delete record <span className="text-white font-medium">#{deleteRecord.id}</span> from <span className="text-white font-medium">{deleteRecord.state}</span>?
            </p>
            <div className="flex gap-2">
              <Button variant="ghost" className="flex-1" onClick={() => setDeleteRecord(null)}>Cancel</Button>
              <Button variant="danger" className="flex-1" onClick={handleDeleteOne}>Delete</Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Bulk Delete Confirmation */}
      <Modal open={deleteBulkOpen} onClose={() => setDeleteBulkOpen(false)} title="Confirm Bulk Delete">
        <div className="space-y-4">
          <p className="text-sm text-zinc-400">
            Are you sure you want to delete <span className="text-white font-medium">{selectedRows.size} selected records</span>? This cannot be undone.
          </p>
          <div className="flex gap-2">
            <Button variant="ghost" className="flex-1" onClick={() => setDeleteBulkOpen(false)}>Cancel</Button>
            <Button variant="danger" className="flex-1" onClick={handleDeleteBulk}>Delete All</Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
