import { create } from 'zustand';
import { FilterState } from '@/types';

interface GridState {
  filters: FilterState;
  sortColumn: string | null;
  sortDirection: 'asc' | 'desc' | null;
  selectedRows: Set<number>;
  activeCell: { row: number; col: number } | null;
  setSearch: (search: string) => void;
  setStateFilter: (states: string[]) => void;
  setDepartmentFilter: (departments: string[]) => void;
  setYearFilter: (years: number[]) => void;
  setStatusFilter: (statuses: string[]) => void;
  clearFilters: () => void;
  setSort: (column: string | null, direction: 'asc' | 'desc' | null) => void;
  toggleRowSelection: (id: number) => void;
  selectAllRows: (ids: number[]) => void;
  clearSelection: () => void;
  setActiveCell: (cell: { row: number; col: number } | null) => void;
}

const initialFilters: FilterState = {
  search: '',
  states: [],
  departments: [],
  years: [],
  statuses: [],
};

export const useGridStore = create<GridState>((set) => ({
  filters: initialFilters,
  sortColumn: null,
  sortDirection: null,
  selectedRows: new Set<number>(),
  activeCell: null,
  setSearch: (search) => set((state) => ({ filters: { ...state.filters, search } })),
  setStateFilter: (states) => set((state) => ({ filters: { ...state.filters, states } })),
  setDepartmentFilter: (departments) => set((state) => ({ filters: { ...state.filters, departments } })),
  setYearFilter: (years) => set((state) => ({ filters: { ...state.filters, years } })),
  setStatusFilter: (statuses) => set((state) => ({ filters: { ...state.filters, statuses } })),
  clearFilters: () => set({ filters: initialFilters }),
  setSort: (column, direction) => set({ sortColumn: column, sortDirection: direction }),
  toggleRowSelection: (id) =>
    set((state) => {
      const newSet = new Set(state.selectedRows);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return { selectedRows: newSet };
    }),
  selectAllRows: (ids) => set({ selectedRows: new Set(ids) }),
  clearSelection: () => set({ selectedRows: new Set<number>() }),
  setActiveCell: (cell) => set({ activeCell: cell }),
}));
