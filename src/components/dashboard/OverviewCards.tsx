'use client';

import { useEffect, useState } from 'react';
import { Database, MapPin, Building2, Calendar } from 'lucide-react';
import { useTenantStore } from '@/stores/tenantStore';
import { DataRecord } from '@/types';

interface OverviewCardsProps {
  data: DataRecord[];
}

function CountUpNumber({ end }: { end: number }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = Math.max(1, Math.floor(end / 60));
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        setCount(end);
        clearInterval(timer);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(timer);
  }, [end]);
  return <>{count.toLocaleString('en-IN')}</>;
}

export function OverviewCards({ data }: OverviewCardsProps) {
  const { currentTenant } = useTenantStore();

  const totalRecords = data.length;
  const activeStates = new Set(data.map((d) => d.state)).size;
  const departments = new Set(data.map((d) => d.department)).size;
  const latestYear = Math.max(...data.map((d) => d.year));

  const cards = [
    { label: 'Total Records', value: totalRecords, icon: <Database size={20} />, sub: 'All data points' },
    { label: 'Active States', value: activeStates, icon: <MapPin size={20} />, sub: 'States & UTs' },
    { label: 'Departments', value: departments, icon: <Building2 size={20} />, sub: 'Government bodies' },
    { label: 'Latest Year', value: latestYear, icon: <Calendar size={20} />, sub: 'Most recent data', noAnimate: true },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-zinc-900 border border-zinc-800 rounded-xl p-5 hover:border-zinc-700 transition-colors"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-zinc-400">{card.label}</span>
            <div style={{ color: currentTenant.accentHex }}>{card.icon}</div>
          </div>
          <div className="text-2xl font-bold text-white mb-1">
            {card.noAnimate ? card.value : <CountUpNumber end={card.value} />}
          </div>
          <div className="text-xs text-zinc-500">{card.sub}</div>
        </div>
      ))}
    </div>
  );
}
