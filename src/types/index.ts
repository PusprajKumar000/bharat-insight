export interface DataRecord {
  id: number;
  state: string;
  district: string;
  department: string;
  category: string;
  year: number;
  value: number;
  status: 'Active' | 'Completed' | 'Pending' | 'Cancelled';
  budget_allocated: number;
  beneficiaries: number;
}

export interface TenantConfig {
  id: string;
  name: string;
  shortName: string;
  accent: string;
  accentHex: string;
  icon: string;
  department: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  role: 'admin' | 'viewer';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export interface AIContext {
  department: string;
  totalRecords: number;
  activeFilters: string;
  columns: string;
  topStates: { state: string; value: number }[];
  yearRange: string;
  totalValue: number;
  avgValue: number;
  sampleData: DataRecord[];
}

export interface FilterState {
  search: string;
  states: string[];
  departments: string[];
  years: number[];
  statuses: string[];
}
