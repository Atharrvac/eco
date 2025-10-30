import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';

export type Role = 'admin' | 'collector' | 'user';
const ROLE_KEY = 'eco_role_v1';

interface RoleContextType {
  role: Role;
  setRole: (r: Role) => void;
  isAdmin: boolean;
  isCollector: boolean;
  isUser: boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const useRole = () => {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error('useRole must be used within RoleProvider');
  return ctx;
};

export const RoleProvider = ({ children }: { children: React.ReactNode }) => {
  const { session } = useAuth();
  const [role, setRoleState] = useState<Role>('user');

  useEffect(() => {
    // Prefer persisted role
    const saved = localStorage.getItem(ROLE_KEY) as Role | null;
    if (saved) {
      setRoleState(saved);
      return;
    }
    // Try user metadata
    const metaRole = (session?.user?.user_metadata as any)?.role as Role | undefined;
    if (metaRole) setRoleState(metaRole);
  }, [session?.user?.id]);

  const setRole = (r: Role) => {
    setRoleState(r);
    localStorage.setItem(ROLE_KEY, r);
  };

  const value = useMemo(() => ({
    role,
    setRole,
    isAdmin: role === 'admin',
    isCollector: role === 'collector',
    isUser: role === 'user',
  }), [role]);

  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
};
