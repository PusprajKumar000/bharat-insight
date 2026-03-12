'use client';

import { Badge } from '@/components/ui/Badge';

export function RoleBadge({ role }: { role: 'admin' | 'viewer' }) {
  return (
    <Badge variant={role === 'admin' ? 'danger' : 'info'}>
      {role === 'admin' ? 'Admin' : 'Viewer'}
    </Badge>
  );
}
