'use client';

import { useQuery } from '@tanstack/react-query';
import { DataRecord } from '@/types';

async function fetchDataset(): Promise<DataRecord[]> {
  const res = await fetch('/data/dataset.json');
  if (!res.ok) throw new Error('Failed to load dataset');
  return res.json();
}

export function useDataset() {
  return useQuery<DataRecord[]>({
    queryKey: ['dataset'],
    queryFn: fetchDataset,
    staleTime: Infinity,
    gcTime: Infinity,
  });
}
