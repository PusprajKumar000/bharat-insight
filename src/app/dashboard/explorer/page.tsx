'use client';

import { useMemo } from 'react';
import Fuse from 'fuse.js';
import { useDataset } from '@/hooks/useDataset';
import { useGridStore } from '@/stores/gridStore';
import { useTenantStore } from '@/stores/tenantStore';
import { FilterBar } from '@/components/dashboard/FilterBar';
import { VirtualTable } from '@/components/dashboard/VirtualTable';

export default function ExplorerPage() {
  const { data: dataset, isLoading } = useDataset();
  const { filters } = useGridStore();
  const { currentTenant } = useTenantStore();

  const filteredData = useMemo(() => {
    if (!dataset) return [];

    let result = dataset;

    // Filter by current tenant department
    if (currentTenant.department) {
      result = result.filter((d) => d.department === currentTenant.department);
    }

    // Multi-select filters
    if (filters.states.length > 0) {
      result = result.filter((d) => filters.states.includes(d.state));
    }
    if (filters.departments.length > 0) {
      result = result.filter((d) => filters.departments.includes(d.department));
    }
    if (filters.years.length > 0) {
      result = result.filter((d) => filters.years.includes(d.year));
    }
    if (filters.statuses.length > 0) {
      result = result.filter((d) => filters.statuses.includes(d.status));
    }

    // Fuzzy search
    if (filters.search.trim()) {
      const fuse = new Fuse(result, {
        keys: ['state', 'district', 'department', 'category', 'status'],
        threshold: 0.3,
      });
      result = fuse.search(filters.search).map((r) => r.item);
    }

    return result;
  }, [dataset, filters, currentTenant.department]);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl font-bold text-white mb-1">Data Explorer</h1>
        <p className="text-sm text-zinc-500">
          Explore and analyze {currentTenant.shortName} department data
        </p>
      </div>

      <FilterBar
        filteredCount={filteredData.length}
        totalCount={dataset?.length ?? 0}
      />

      <VirtualTable data={filteredData} isLoading={isLoading} />
    </div>
  );
}
