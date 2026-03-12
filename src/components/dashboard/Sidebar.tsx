'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTenantStore } from '@/stores/tenantStore';
import { useAuthStore } from '@/stores/authStore';
import { useUIStore } from '@/stores/uiStore';
import { NAV_ITEMS } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { OrgSwitcher } from './OrgSwitcher';
import { RoleBadge } from './RoleBadge';
import {
  LayoutDashboard, Table2, Sparkles, Settings,
  ChevronsLeft, ChevronsRight, User, X
} from 'lucide-react';
import { useEffect, useState } from 'react';

const iconMap: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard size={20} />,
  Table2: <Table2 size={20} />,
  Sparkles: <Sparkles size={20} />,
  Settings: <Settings size={20} />,
};

export function Sidebar() {
  const pathname = usePathname();
  const { currentTenant } = useTenantStore();
  const { user, role } = useAuthStore();
  const { sidebarCollapsed, setSidebarCollapsed, toggleSidebar } = useUIStore();
  const [isMobile, setIsMobile] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const check = () => {
      const mobile = window.innerWidth < 768;
      setIsMobile(mobile);
      if (mobile) setSidebarCollapsed(true);
      if (!mobile) setMobileOpen(false);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [setSidebarCollapsed]);

  // On mobile: sidebar is an overlay drawer triggered by hamburger in TopBar
  // This listens for a custom event from TopBar
  useEffect(() => {
    const handler = () => setMobileOpen((prev) => !prev);
    window.addEventListener('toggle-mobile-sidebar', handler);
    return () => window.removeEventListener('toggle-mobile-sidebar', handler);
  }, []);

  const sidebarContent = (
    <>
      {/* Logo */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-zinc-800 shrink-0">
        {(!sidebarCollapsed || isMobile) ? (
          <span className="text-lg font-bold bg-linear-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent truncate">
            Bharat-Insight
          </span>
        ) : (
          <span className="text-lg font-bold bg-linear-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent mx-auto">
            B
          </span>
        )}
        {isMobile && mobileOpen && (
          <button onClick={() => setMobileOpen(false)} className="p-1 text-zinc-400 hover:text-white cursor-pointer">
            <X size={20} />
          </button>
        )}
      </div>

      {/* Nav Items */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => isMobile && setMobileOpen(false)}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all',
                isActive
                  ? 'text-white font-medium'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800/50',
                sidebarCollapsed && !isMobile && 'justify-center px-2'
              )}
              style={isActive ? { backgroundColor: `${currentTenant.accentHex}20`, color: currentTenant.accentHex } : {}}
            >
              {iconMap[item.icon]}
              {(!sidebarCollapsed || isMobile) && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Org Switcher */}
      <div className="px-2 py-2 border-t border-zinc-800">
        <OrgSwitcher collapsed={sidebarCollapsed && !isMobile} />
      </div>

      {/* User info */}
      <div className="px-3 py-3 border-t border-zinc-800 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center shrink-0">
          <User size={16} className="text-zinc-400" />
        </div>
        {(!sidebarCollapsed || isMobile) && (
          <div className="flex-1 min-w-0">
            <div className="text-sm text-white truncate">{user?.name || 'User'}</div>
            <RoleBadge role={role} />
          </div>
        )}
      </div>

      {/* Collapse toggle - desktop only */}
      {!isMobile && (
        <button
          onClick={toggleSidebar}
          className="h-10 flex items-center justify-center border-t border-zinc-800 text-zinc-500 hover:text-white hover:bg-zinc-800/50 transition-colors cursor-pointer"
        >
          {sidebarCollapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
        </button>
      )}
    </>
  );

  // Mobile: overlay drawer
  if (isMobile) {
    return (
      <>
        {mobileOpen && (
          <div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden" onClick={() => setMobileOpen(false)} />
        )}
        <aside
          className={cn(
            'fixed left-0 top-0 h-screen bg-zinc-950 border-r border-zinc-800 flex flex-col z-50 transition-transform duration-300 w-64',
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          )}
        >
          {sidebarContent}
        </aside>
      </>
    );
  }

  // Desktop/Tablet: fixed sidebar
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-screen bg-zinc-950 border-r border-zinc-800 flex flex-col z-40 transition-all duration-300',
        sidebarCollapsed ? 'w-16' : 'w-60'
      )}
    >
      {sidebarContent}
    </aside>
  );
}
