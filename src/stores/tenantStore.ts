import { create } from 'zustand';
import { TenantConfig } from '@/types';
import { TENANTS } from '@/lib/constants';

interface TenantState {
  currentTenant: TenantConfig;
  tenants: TenantConfig[];
  setTenant: (tenantId: string) => void;
}

export const useTenantStore = create<TenantState>((set) => ({
  currentTenant: TENANTS[0],
  tenants: TENANTS,
  setTenant: (tenantId: string) => {
    const tenant = TENANTS.find((t) => t.id === tenantId);
    if (tenant) {
      set({ currentTenant: tenant });
      document.documentElement.style.setProperty('--accent-color', tenant.accentHex);
    }
  },
}));
