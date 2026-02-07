import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";

export type UserRole = "admin" | "staff" | "client" | null;

interface UseUserRoleReturn {
  role: UserRole;
  loading: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  isClient: boolean;
  clientId: string | null;
}

export function useUserRole(): UseUserRoleReturn {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 100);
    return () => clearTimeout(timer);
  }, [user]);

  // Demo mode: always return admin role
  const role: UserRole = user ? "admin" : null;

  return {
    role,
    loading,
    isAdmin: role === "admin",
    isStaff: role === "admin" || role === "staff",
    isClient: false,
    clientId: null,
  };
}
