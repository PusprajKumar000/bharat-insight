'use client';

import { useState } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useTenantStore } from '@/stores/tenantStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Tooltip } from '@/components/ui/Tooltip';
import { Settings, Shield, Palette, Bell, Database, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

const ADMIN_PASSWORD = 'Admin@123';

export default function SettingsPage() {
  const { user, role, setRole } = useAuthStore();
  const { currentTenant } = useTenantStore();
  const [showAdminPrompt, setShowAdminPrompt] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [adminLoading, setAdminLoading] = useState(false);

  const handleAdminClick = () => {
    if (role === 'admin') {
      // Already admin, just switch
      setRole('viewer');
      toast.success('Role changed to Viewer');
    } else {
      // Prompt for password
      setShowAdminPrompt(true);
    }
  };

  const handleAdminPasswordSubmit = () => {
    setAdminLoading(true);
    if (adminPassword === ADMIN_PASSWORD) {
      setRole('admin');
      toast.success('Role changed to Admin');
      setShowAdminPrompt(false);
      setAdminPassword('');
    } else {
      toast.error('Invalid admin password');
    }
    setAdminLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings size={20} />
          Settings
        </h1>
        <p className="text-sm text-zinc-500 mt-1">Manage your account and preferences</p>
      </div>

      {/* Profile Section */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Shield size={16} /> Profile & Role
        </h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-zinc-300">{user?.name || 'Demo User'}</div>
              <div className="text-xs text-zinc-500">{user?.email || 'demo@bharat-insight.in'}</div>
            </div>
            <Badge variant={role === 'admin' ? 'danger' : 'info'}>
              {role === 'admin' ? 'Admin' : 'Viewer'}
            </Badge>
          </div>

          <div className="border-t border-zinc-800 pt-4">
            <label className="text-xs text-zinc-500 mb-2 block">Role</label>
            <div className="flex items-center gap-3">
              <button
                onClick={handleAdminClick}
                className={`px-4 py-2 rounded-lg text-sm transition-all cursor-pointer ${
                  role === 'admin'
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-zinc-700'
                }`}
              >
                Admin
              </button>
              <button
                onClick={() => { setRole('viewer'); toast.success('Role changed to Viewer'); }}
                className={`px-4 py-2 rounded-lg text-sm transition-all cursor-pointer ${
                  role === 'viewer'
                    ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                    : 'bg-zinc-800 text-zinc-400 border border-zinc-700 hover:bg-zinc-700'
                }`}
              >
                Viewer
              </button>
            </div>
            {role === 'admin' && (
              <p className="text-xs text-green-600/70 mt-2">
                ✓ Admin mode enabled
              </p>
            )}

            {/* Admin Password Prompt */}
            {showAdminPrompt && role !== 'admin' && (
              <div className="mt-4 p-4 bg-purple-900/20 border border-purple-500/30 rounded-lg">
                <p className="text-xs text-purple-300 mb-3">Enter admin password to access Admin mode</p>
                <div className="relative mb-3">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Admin password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    icon={null}
                    onKeyDown={(e) => e.key === 'Enter' && handleAdminPasswordSubmit()}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="gradient"
                    onClick={handleAdminPasswordSubmit}
                    disabled={adminLoading || !adminPassword}
                  >
                    {adminLoading ? 'Verifying...' : 'Verify'}
                  </Button>
                  <button
                    onClick={() => { setShowAdminPrompt(false); setAdminPassword(''); }}
                    className="px-3 py-1 text-xs rounded-lg bg-zinc-800 text-zinc-400 hover:bg-zinc-700 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Theme Section */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Palette size={16} /> Appearance
        </h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-300">Theme</span>
            <span className="text-sm text-zinc-500">Dark (Default)</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-zinc-300">Current Accent</span>
            <div className="flex items-center gap-2">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: currentTenant.accentHex }}
              />
              <span className="text-sm text-zinc-500">{currentTenant.shortName}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications - visible to all */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
        <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
          <Bell size={16} /> Notifications
        </h2>
        <div className="space-y-3">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-zinc-300">Email notifications</span>
            <div className="w-10 h-5 bg-zinc-700 rounded-full relative">
              <div className="absolute left-0.5 top-0.5 w-4 h-4 bg-zinc-400 rounded-full transition-transform" />
            </div>
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-zinc-300">AI insights alerts</span>
            <div className="w-10 h-5 bg-purple-600 rounded-full relative">
              <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full transition-transform" />
            </div>
          </label>
        </div>
      </div>

      {/* Data Management - admin only */}
      {role === 'admin' ? (
        <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-white mb-4 flex items-center gap-2">
            <Database size={16} /> Data Management
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-zinc-300">Export Full Dataset</div>
                <div className="text-xs text-zinc-500">Download all records as CSV</div>
              </div>
              <Button variant="outline" size="sm">Export</Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-zinc-300">Clear Cache</div>
                <div className="text-xs text-zinc-500">Reset local data cache</div>
              </div>
              <Button variant="outline" size="sm">Clear</Button>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-red-400">Danger Zone</div>
                <div className="text-xs text-zinc-500">Reset all settings to defaults</div>
              </div>
              <Button variant="danger" size="sm">Reset</Button>
            </div>
          </div>
        </div>
      ) : (
        <Tooltip content="You don't have permission to perform this action">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6 opacity-50 cursor-not-allowed">
            <h2 className="text-sm font-semibold text-zinc-500 mb-2 flex items-center gap-2">
              <Database size={16} /> Data Management
            </h2>
            <p className="text-xs text-zinc-600">Admin access required</p>
          </div>
        </Tooltip>
      )}
    </div>
  );
}
