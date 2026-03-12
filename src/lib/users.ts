export interface AppUser {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'viewer';
}

// Predefined users (hardcoded, always available)
export const PRESET_USERS: AppUser[] = [];

/** Returns all users: preset + any registered via signup (stored in localStorage) */
export function getAllUsers(): AppUser[] {
  if (typeof window === 'undefined') return PRESET_USERS;
  try {
    const stored = localStorage.getItem('bharat_registered_users');
    const dynamic: AppUser[] = stored ? JSON.parse(stored) : [];
    return [...PRESET_USERS, ...dynamic];
  } catch {
    return PRESET_USERS;
  }
}

/** Find a user by email + password. Returns null if no match. */
export function findUser(email: string, password: string): AppUser | null {
  return getAllUsers().find((u) => u.email === email && u.password === password) ?? null;
}

/** Check if email is already registered */
export function emailExists(email: string): boolean {
  return getAllUsers().some((u) => u.email === email);
}

/** Register a new viewer user into localStorage */
export function registerUser(email: string, password: string, name: string): AppUser {
  const newUser: AppUser = {
    id: `user-${Date.now()}`,
    email,
    password,
    name,
    role: 'viewer',
  };
  const stored = localStorage.getItem('bharat_registered_users');
  const dynamic: AppUser[] = stored ? JSON.parse(stored) : [];
  dynamic.push(newUser);
  localStorage.setItem('bharat_registered_users', JSON.stringify(dynamic));
  return newUser;
}

/**
 * Reset password for a registered (non-preset) user.
 * Returns true on success, false if user not found or is a preset user.
 */
export function resetPassword(email: string, newPassword: string): boolean {
  // Preset/admin users cannot be reset via this flow
  if (PRESET_USERS.some((u) => u.email === email)) return false;
  const stored = localStorage.getItem('bharat_registered_users');
  const dynamic: AppUser[] = stored ? JSON.parse(stored) : [];
  const idx = dynamic.findIndex((u) => u.email === email);
  if (idx === -1) return false;
  dynamic[idx].password = newPassword;
  localStorage.setItem('bharat_registered_users', JSON.stringify(dynamic));
  return true;
}
