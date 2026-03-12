'use client';

import { useState, useRef, useEffect } from 'react';
import { useTenantStore } from '@/stores/tenantStore';
import { cn } from '@/lib/utils';
import { ChevronDown, Check, Heart, Wheat, GraduationCap, IndianRupee, Home } from 'lucide-react';
import toast from 'react-hot-toast';

const iconMap: Record<string, React.ReactNode> = {
  Heart: <Heart size={16} />,
  Wheat: <Wheat size={16} />,
  GraduationCap: <GraduationCap size={16} />,
  IndianRupee: <IndianRupee size={16} />,
  Home: <Home size={16} />,
};

export function OrgSwitcher({ collapsed }: { collapsed: boolean }) {
  const [open, setOpen] = useState(false);
  const { currentTenant, tenants, setTenant } = useTenantStore();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-zinc-800/50 transition-colors cursor-pointer',
          collapsed && 'justify-center px-2'
        )}
      >
        <div
          className="w-3 h-3 rounded-full shrink-0"
          style={{ backgroundColor: currentTenant.accentHex }}
        />
        {!collapsed && (
          <>
            <span className="text-zinc-300 truncate flex-1 text-left">{currentTenant.shortName}</span>
            <ChevronDown size={14} className="text-zinc-500" />
          </>
        )}
      </button>

      {open && (
        <div className="absolute bottom-full left-0 mb-1 w-64 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50">
          <div className="px-3 py-2 text-xs text-zinc-500 border-b border-zinc-800">
            Switch Department
          </div>
          {tenants.map((tenant) => (
            <button
              key={tenant.id}
              onClick={() => {
                setTenant(tenant.id);
                toast.success(`Switched to ${tenant.shortName}`);
                setOpen(false);
              }}
              className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <span style={{ color: tenant.accentHex }}>{iconMap[tenant.icon]}</span>
              <span className="flex-1 text-left truncate">{tenant.name}</span>
              {currentTenant.id === tenant.id && (
                <Check size={14} style={{ color: tenant.accentHex }} />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
