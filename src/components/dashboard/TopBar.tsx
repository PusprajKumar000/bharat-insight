'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useUIStore } from '@/stores/uiStore';
import { useAuthStore } from '@/stores/authStore';
import { useTenantStore } from '@/stores/tenantStore';
import { RoleBadge } from './RoleBadge';
import { Button } from '@/components/ui/Button';
import { Search, Bell, Sparkles, ChevronRight, User, Settings, LogOut, Menu } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export function TopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { setCommandPaletteOpen, toggleAIPanel } = useUIStore();
  const { user, role, logout } = useAuthStore();
  const { currentTenant } = useTenantStore();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const getBreadcrumb = () => {
    const parts = pathname.split('/').filter(Boolean);
    return parts.map((p) => p.charAt(0).toUpperCase() + p.slice(1));
  };

  const breadcrumb = getBreadcrumb();

  return (
    <header className="h-16 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl flex items-center justify-between px-4 md:px-6 shrink-0">
      <div className="flex items-center gap-3">
        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg cursor-pointer"
          onClick={() => window.dispatchEvent(new Event('toggle-mobile-sidebar'))}
        >
          <Menu size={20} />
        </button>

        {/* Breadcrumb */}
        <div className="hidden sm:flex items-center gap-2 text-sm">
          {breadcrumb.map((item, i) => (
            <span key={i} className="flex items-center gap-2">
              {i > 0 && <ChevronRight size={14} className="text-zinc-600" />}
              <span className={i === breadcrumb.length - 1 ? 'text-white' : 'text-zinc-500'}>
                {item}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 md:gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setCommandPaletteOpen(true)}
          className="hidden sm:flex text-zinc-500"
        >
          <Search size={16} />
          <span className="text-xs hidden lg:inline">Search...</span>
          <kbd className="ml-2 px-1.5 py-0.5 text-[10px] bg-zinc-800 rounded border border-zinc-700 hidden lg:inline">⌘K</kbd>
        </Button>

        {/* Mobile search icon */}
        <button
          className="sm:hidden p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg cursor-pointer"
          onClick={() => setCommandPaletteOpen(true)}
        >
          <Search size={18} />
        </button>

        <Button variant="ghost" size="sm" onClick={toggleAIPanel}>
          <Sparkles size={16} style={{ color: currentTenant.accentHex }} />
          <span className="hidden md:inline text-xs">AI</span>
        </Button>

        <button className="p-2 text-zinc-500 hover:text-white hover:bg-zinc-800 rounded-lg transition-colors relative cursor-pointer">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* User Menu */}
        <div ref={menuRef} className="relative">
          <button
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <div className="w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center">
              <User size={14} className="text-zinc-400" />
            </div>
            <span className="hidden md:block text-sm text-zinc-300">{user?.name}</span>
            <RoleBadge role={role} />
          </button>

          {userMenuOpen && (
            <div className="absolute right-0 top-full mt-1 w-48 bg-zinc-900 border border-zinc-800 rounded-xl shadow-2xl overflow-hidden z-50">
              <button
                onClick={() => { router.push('/dashboard/settings'); setUserMenuOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-zinc-300 hover:bg-zinc-800 cursor-pointer"
              >
                <Settings size={14} /> Settings
              </button>
              <button
                onClick={() => { logout(); router.push('/login'); }}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-400 hover:bg-zinc-800 cursor-pointer"
              >
                <LogOut size={14} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
