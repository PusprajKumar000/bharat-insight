'use client';

import { useMemo } from 'react';
import { useDataset } from '@/hooks/useDataset';
import { useTenantStore } from '@/stores/tenantStore';
import { OverviewCards } from '@/components/dashboard/OverviewCards';
import { StateBarChart, YearLineChart, DepartmentDonut, RecentActivity } from '@/components/dashboard/Charts';
import { CardsSkeleton, ChartsSkeleton } from '@/components/ui/Skeleton';

export default function DashboardOverview() {
  const { data: dataset, isLoading } = useDataset();
  const { currentTenant } = useTenantStore();

  const filteredData = useMemo(() => {
    if (!dataset) return [];
    return dataset.filter((d) => d.department === currentTenant.department);
  }, [dataset, currentTenant.department]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <CardsSkeleton />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChartsSkeleton />
          <ChartsSkeleton />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <ChartsSkeleton />
          <ChartsSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <OverviewCards data={filteredData} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <StateBarChart data={filteredData} />
        <YearLineChart data={filteredData} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DepartmentDonut data={dataset || []} />
        <RecentActivity data={filteredData} />
      </div>
    </div>
  );
}
