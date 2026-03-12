'use client';

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, CartesianGrid, Legend,
} from 'recharts';
import { useTenantStore } from '@/stores/tenantStore';
import { DataRecord } from '@/types';
import { formatCurrency } from '@/lib/utils';
import { Skeleton } from '@/components/ui/Skeleton';

interface ChartsProps {
  data: DataRecord[];
}

const DEPT_COLORS = ['#10b981', '#f59e0b', '#3b82f6', '#a855f7', '#f97316'];

export function StateBarChart({ data }: ChartsProps) {
  const { currentTenant } = useTenantStore();

  const stateData = Object.entries(
    data.reduce((acc, d) => {
      acc[d.state] = (acc[d.state] || 0) + d.value;
      return acc;
    }, {} as Record<string, number>)
  )
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([state, value]) => ({ state: state.length > 12 ? state.slice(0, 12) + '…' : state, value }));

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <h3 className="text-sm font-medium text-zinc-400 mb-4">Top 10 States by Value</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={stateData} margin={{ left: 10, right: 10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
          <XAxis dataKey="state" tick={{ fill: '#71717a', fontSize: 10 }} angle={-30} textAnchor="end" height={60} />
          <YAxis tick={{ fill: '#71717a', fontSize: 10 }} tickFormatter={(v) => formatCurrency(v)} />
          <Tooltip
            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }}
            formatter={(value) => [formatCurrency(Number(value)), 'Value']}
          />
          <Bar dataKey="value" fill={currentTenant.accentHex} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function YearLineChart({ data }: ChartsProps) {
  const { currentTenant } = useTenantStore();

  const yearData = Object.entries(
    data.reduce((acc, d) => {
      acc[d.year] = (acc[d.year] || 0) + d.value;
      return acc;
    }, {} as Record<number, number>)
  )
    .sort((a, b) => Number(a[0]) - Number(b[0]))
    .map(([year, value]) => ({ year, value }));

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <h3 className="text-sm font-medium text-zinc-400 mb-4">Year-over-Year Trends</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={yearData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
          <XAxis dataKey="year" tick={{ fill: '#71717a', fontSize: 11 }} />
          <YAxis tick={{ fill: '#71717a', fontSize: 10 }} tickFormatter={(v) => formatCurrency(v)} />
          <Tooltip
            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }}
            formatter={(value) => [formatCurrency(Number(value)), 'Total Value']}
          />
          <Line type="monotone" dataKey="value" stroke={currentTenant.accentHex} strokeWidth={2} dot={{ fill: currentTenant.accentHex }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DepartmentDonut({ data }: ChartsProps) {
  const deptData = Object.entries(
    data.reduce((acc, d) => {
      acc[d.department] = (acc[d.department] || 0) + d.value;
      return acc;
    }, {} as Record<string, number>)
  ).map(([name, value]) => ({ name, value }));

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <h3 className="text-sm font-medium text-zinc-400 mb-4">Department Distribution</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={deptData}
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={110}
            paddingAngle={3}
            dataKey="value"
          >
            {deptData.map((_, i) => (
              <Cell key={i} fill={DEPT_COLORS[i % DEPT_COLORS.length]} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px', color: '#fff' }}
            formatter={(value) => [formatCurrency(Number(value)), '']}
          />
          <Legend
            formatter={(value) => <span className="text-xs text-zinc-400">{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function RecentActivity({ data }: ChartsProps) {
  const recent = data.slice(-10).reverse();

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <h3 className="text-sm font-medium text-zinc-400 mb-4">Recent Records</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-800">
              <th className="text-left py-2 px-2 text-zinc-500 font-medium">ID</th>
              <th className="text-left py-2 px-2 text-zinc-500 font-medium">State</th>
              <th className="text-left py-2 px-2 text-zinc-500 font-medium">Dept</th>
              <th className="text-left py-2 px-2 text-zinc-500 font-medium">Value</th>
              <th className="text-left py-2 px-2 text-zinc-500 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((row) => (
              <tr key={row.id} className="border-b border-zinc-800/50 hover:bg-zinc-800/30">
                <td className="py-2 px-2 text-zinc-300">#{row.id}</td>
                <td className="py-2 px-2 text-zinc-300 truncate max-w-30">{row.state}</td>
                <td className="py-2 px-2 text-zinc-400">{row.department}</td>
                <td className="py-2 px-2 text-zinc-300">{formatCurrency(row.value)}</td>
                <td className="py-2 px-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs border ${
                    row.status === 'Active' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' :
                    row.status === 'Completed' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                    row.status === 'Pending' ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30' :
                    'bg-red-500/20 text-red-400 border-red-500/30'
                  }`}>
                    {row.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
      <Skeleton className="h-4 w-40 mb-4" />
      <Skeleton className="h-75 w-full" />
    </div>
  );
}
