'use client';

import { cn } from '@/lib/utils';

interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <div
      className={cn(
        'rounded-md skeleton-shimmer',
        className
      )}
    />
  );
}

/* ===== APPLICATION-SPECIFIC SKELETONS ===== */

export function CardsSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-5 w-5 rounded-md" />
          </div>
          <Skeleton className="h-8 w-20 mb-1" />
          <Skeleton className="h-3 w-16" />
        </div>
      ))}
    </div>
  );
}

export function ChartsSkeleton() {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <Skeleton className="h-4 w-40 mb-4" />
      <Skeleton className="h-75 w-full rounded-lg" />
    </div>
  );
}

export function TableSkeleton() {
  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="flex gap-0 border-b border-zinc-800 bg-zinc-900 px-3 py-2.5">
        <Skeleton className="h-4 w-8 mr-4" />
        <Skeleton className="h-4 w-12 mr-6" />
        <Skeleton className="h-4 w-28 mr-6" />
        <Skeleton className="h-4 w-24 mr-6" />
        <Skeleton className="h-4 w-24 mr-6" />
        <Skeleton className="h-4 w-20 mr-6" />
        <Skeleton className="h-4 w-12 mr-6" />
        <Skeleton className="h-4 w-20 mr-6" />
        <Skeleton className="h-4 w-16 mr-6" />
        <Skeleton className="h-4 w-20 mr-6" />
        <Skeleton className="h-4 w-20" />
      </div>
      {/* Rows */}
      <div className="p-0">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className={`flex items-center gap-0 px-3 py-2 border-b border-zinc-800/30 ${
              i % 2 === 0 ? 'bg-zinc-950' : 'bg-zinc-900/50'
            }`}
          >
            <Skeleton className="h-4 w-8 mr-4" />
            <Skeleton className="h-4 w-12 mr-6" />
            <Skeleton className={`h-4 mr-6 ${i % 3 === 0 ? 'w-32' : i % 3 === 1 ? 'w-24' : 'w-28'}`} />
            <Skeleton className={`h-4 mr-6 ${i % 2 === 0 ? 'w-20' : 'w-24'}`} />
            <Skeleton className="h-4 w-20 mr-6" />
            <Skeleton className={`h-4 mr-6 ${i % 2 === 0 ? 'w-16' : 'w-20'}`} />
            <Skeleton className="h-4 w-10 mr-6" />
            <Skeleton className="h-4 w-16 mr-6" />
            <Skeleton className="h-5 w-14 rounded-full mr-6" />
            <Skeleton className="h-4 w-16 mr-6" />
            <Skeleton className={`h-4 ${i % 2 === 0 ? 'w-14' : 'w-18'}`} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function AIPanelSkeleton() {
  return (
    <div className="space-y-4 p-4">
      <div className="flex justify-end">
        <Skeleton className="h-10 w-48 rounded-2xl" />
      </div>
      <div className="flex justify-start">
        <Skeleton className="h-20 w-64 rounded-2xl" />
      </div>
      <div className="flex justify-end">
        <Skeleton className="h-10 w-36 rounded-2xl" />
      </div>
    </div>
  );
}

export function SidebarSkeleton() {
  return (
    <div className="space-y-2 px-2 py-4">
      {[1, 2, 3, 4].map((i) => (
        <div key={i} className="flex items-center gap-3 px-3 py-2.5">
          <Skeleton className="h-5 w-5 rounded-md" />
          <Skeleton className={`h-4 ${i === 1 ? 'w-20' : i === 2 ? 'w-28' : i === 3 ? 'w-24' : 'w-16'}`} />
        </div>
      ))}
    </div>
  );
}
