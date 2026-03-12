'use client';

import { useEffect } from 'react';
import { Command } from 'cmdk';
import { useUIStore } from '@/stores/uiStore';
import { useTenantStore } from '@/stores/tenantStore';
import { useAuthStore } from '@/stores/authStore';
import { useGridStore } from '@/stores/gridStore';
import { TENANTS, NAV_ITEMS } from '@/lib/constants';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  LayoutDashboard, Table2, Sparkles, Settings, Search, Shield, Eye,
  Download, PanelRight, PanelLeftClose, FilterX, MapPin
} from 'lucide-react';

const navIconMap: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard size={16} />,
  Table2: <Table2 size={16} />,
  Sparkles: <Sparkles size={16} />,
  Settings: <Settings size={16} />,
};

const navShortcuts: Record<string, string> = {
  '/dashboard': '⌘ 1',
  '/dashboard/explorer': '⌘ 2',
  '/dashboard/insights': '⌘ 3',
  '/dashboard/settings': '⌘ 4',
};

const TOP_STATES = [
  'Maharashtra', 'Tamil Nadu', 'Karnataka', 'Uttar Pradesh',
  'Gujarat', 'Rajasthan', 'West Bengal', 'Kerala',
];

export function CommandPalette() {
  const { commandPaletteOpen, setCommandPaletteOpen, setAIPanelOpen, toggleSidebar } = useUIStore();
  const { setTenant } = useTenantStore();
  const { role, setRole } = useAuthStore();
  const { setStateFilter, clearFilters } = useGridStore();
  const router = useRouter();

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setCommandPaletteOpen(!commandPaletteOpen);
      }
    };
    document.addEventListener('keydown', down);
    return () => document.removeEventListener('keydown', down);
  }, [commandPaletteOpen, setCommandPaletteOpen]);

  if (!commandPaletteOpen) return null;

  const close = () => setCommandPaletteOpen(false);

  return (
    <div className="fixed inset-0 z-60">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={close}
      />
      <div className="absolute top-[20%] left-1/2 -translate-x-1/2 w-full max-w-lg px-4">
        <Command className="bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 border-b border-zinc-800">
            <Search size={16} className="text-zinc-500 shrink-0" />
            <Command.Input
              placeholder="Search commands..."
              className="w-full bg-transparent py-3 text-sm text-white placeholder:text-zinc-500 outline-none"
            />
          </div>
          <Command.List className="max-h-80 overflow-y-auto p-2">
            <Command.Empty className="py-6 text-center text-sm text-zinc-500">
              No results found.
            </Command.Empty>

            {/* Navigation */}
            <Command.Group heading="Navigation" className="text-xs text-zinc-500 px-2 py-1.5">
              {NAV_ITEMS.map((item) => (
                <Command.Item
                  key={item.href}
                  value={`navigate ${item.label}`}
                  onSelect={() => { router.push(item.href); close(); }}
                  className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 rounded-lg cursor-pointer hover:bg-zinc-800 data-[selected=true]:bg-zinc-800"
                >
                  {navIconMap[item.icon]}
                  <span className="flex-1">{item.label}</span>
                  <kbd className="text-[10px] text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">{navShortcuts[item.href]}</kbd>
                </Command.Item>
              ))}
            </Command.Group>

            {/* Switch Department */}
            <Command.Group heading="Switch Department" className="text-xs text-zinc-500 px-2 py-1.5">
              {TENANTS.map((tenant) => (
                <Command.Item
                  key={tenant.id}
                  value={`department ${tenant.name} ${tenant.shortName}`}
                  onSelect={() => { setTenant(tenant.id); toast.success(`Switched to ${tenant.shortName}`); close(); }}
                  className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 rounded-lg cursor-pointer hover:bg-zinc-800 data-[selected=true]:bg-zinc-800"
                >
                  <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: tenant.accentHex }} />
                  <span className="flex-1">{tenant.name}</span>
                  <kbd className="text-[10px] text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">⇧{tenant.shortName.charAt(0)}</kbd>
                </Command.Item>
              ))}
            </Command.Group>

            {/* Switch Role */}
            <Command.Group heading="Switch Role" className="text-xs text-zinc-500 px-2 py-1.5">
              <Command.Item
                value="role admin"
                onSelect={() => { setRole('admin'); toast.success('Role changed to Admin'); close(); }}
                className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 rounded-lg cursor-pointer hover:bg-zinc-800 data-[selected=true]:bg-zinc-800"
              >
                <Shield size={16} className="text-red-400" />
                <span className="flex-1">Admin</span>
                {role === 'admin' && <span className="text-[10px] text-emerald-400">Active</span>}
                <kbd className="text-[10px] text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">⌘ A</kbd>
              </Command.Item>
              <Command.Item
                value="role viewer"
                onSelect={() => { setRole('viewer'); toast.success('Role changed to Viewer'); close(); }}
                className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 rounded-lg cursor-pointer hover:bg-zinc-800 data-[selected=true]:bg-zinc-800"
              >
                <Eye size={16} className="text-blue-400" />
                <span className="flex-1">Viewer</span>
                {role === 'viewer' && <span className="text-[10px] text-emerald-400">Active</span>}
                <kbd className="text-[10px] text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">⌘ V</kbd>
              </Command.Item>
            </Command.Group>

            {/* Actions */}
            <Command.Group heading="Actions" className="text-xs text-zinc-500 px-2 py-1.5">
              <Command.Item
                value="export data download csv"
                onSelect={() => { toast.success('Export started'); close(); }}
                className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 rounded-lg cursor-pointer hover:bg-zinc-800 data-[selected=true]:bg-zinc-800"
              >
                <Download size={16} /><span className="flex-1">Export Data</span>
                <kbd className="text-[10px] text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">⌘ E</kbd>
              </Command.Item>
              <Command.Item
                value="open ai panel insights"
                onSelect={() => { setAIPanelOpen(true); close(); }}
                className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 rounded-lg cursor-pointer hover:bg-zinc-800 data-[selected=true]:bg-zinc-800"
              >
                <PanelRight size={16} /><span className="flex-1">Open AI Panel</span>
                <kbd className="text-[10px] text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">⌘ I</kbd>
              </Command.Item>
              <Command.Item
                value="toggle sidebar collapse"
                onSelect={() => { toggleSidebar(); close(); }}
                className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 rounded-lg cursor-pointer hover:bg-zinc-800 data-[selected=true]:bg-zinc-800"
              >
                <PanelLeftClose size={16} /><span className="flex-1">Toggle Sidebar</span>
                <kbd className="text-[10px] text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">⌘ B</kbd>
              </Command.Item>
              <Command.Item
                value="clear filters reset"
                onSelect={() => { clearFilters(); toast.success('Filters cleared'); close(); }}
                className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 rounded-lg cursor-pointer hover:bg-zinc-800 data-[selected=true]:bg-zinc-800"
              >
                <FilterX size={16} /><span className="flex-1">Clear Filters</span>
                <kbd className="text-[10px] text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded border border-zinc-700">⌘ ⇧ X</kbd>
              </Command.Item>
            </Command.Group>

            {/* Quick Filters */}
            <Command.Group heading="Quick Filters" className="text-xs text-zinc-500 px-2 py-1.5">
              {TOP_STATES.map((state) => (
                <Command.Item
                  key={state}
                  value={`filter state ${state}`}
                  onSelect={() => { setStateFilter([state]); toast.success(`Filtered by ${state}`); router.push('/dashboard/explorer'); close(); }}
                  className="flex items-center gap-3 px-3 py-2 text-sm text-zinc-300 rounded-lg cursor-pointer hover:bg-zinc-800 data-[selected=true]:bg-zinc-800"
                >
                  <MapPin size={16} className="text-zinc-500" />
                  <span className="flex-1">Filter by {state}</span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  );
}
