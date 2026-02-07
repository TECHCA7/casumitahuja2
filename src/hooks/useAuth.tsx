import { useState, useEffect, createContext, useContext, ReactNode } from "react";

// Dummy user type that matches the shape used throughout the app
interface DemoUser {
  id: string;
  email: string;
  user_metadata: {
    full_name: string;
  };
}

interface AuthContextType {
  user: DemoUser | null;
  session: { user: DemoUser } | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string) => Promise<{ error: Error | null; data?: { user: DemoUser | null } }>;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
}

const DEMO_USER: DemoUser = {
  id: "demo-user-001",
  email: "admin@sumitahuja.com",
  user_metadata: {
    full_name: "CA Sumit Ahuja",
  },
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<DemoUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Auto-login with demo user after a brief delay to simulate auth check
    const timer = setTimeout(() => {
      setUser(DEMO_USER);
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const signUp = async (email: string, password: string, fullName: string) => {
    const newUser: DemoUser = {
      id: "demo-user-" + Date.now(),
      email,
      user_metadata: { full_name: fullName },
    };
    setUser(newUser);
    return { error: null, data: { user: newUser } };
  };

  const signIn = async (_email: string, _password: string) => {
    setUser(DEMO_USER);
    return { error: null };
  };

  const signOut = async () => {
    setUser(null);
    // Re-login after signout for demo mode
    setTimeout(() => setUser(DEMO_USER), 500);
  };

  const session = user ? { user } : null;

  return (
    <AuthContext.Provider value={{ user, session, loading, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
