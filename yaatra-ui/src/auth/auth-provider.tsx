import { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "wouter";
import { getUserLocation } from "../hooks/useLocation";

type User = {
  id: string;
  username: string;
  name?: string;
  email?: string;
  ecoProfilePoints?: number;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  signup: (data: {
    name?: string;
    email: string;
    password: string;
  }) => Promise<void>;
  logout: () => void;
  fetchWithAuth: (url: string, options?: RequestInit) => Promise<any>;
};

const AuthContext = createContext<AuthContextType>(null!);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [, setLocation] = useLocation();
  const [token, setToken] = useState<string | null>(
    localStorage.getItem("token")
  );
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }

    fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.json())
      .then(setUser)
      .catch(() => logout());
  }, [token]);

  const login = async (email: string, password: string) => {
    console.log("🔐 Attempting login with:", { email, password });

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: email,
        password,
      }),
    });

    console.log("📡 Login response status:", res.status);

    if (!res.ok) {
      const errorText = await res.text();
      console.error("❌ Login failed:", errorText);
      throw new Error(errorText || "Login failed");
    }

    const data = await res.json();
    console.log("✅ Login success:", data);
    localStorage.setItem("token", data.token);
    setToken(data.token);

    // Log user activity after login
    try {
      const loc = await getUserLocation();
      await fetch("/api/activity", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: data.user.id,
          lat: loc.lat,
          lng: loc.lng,
          timestamp: Date.now(),
        }),
      });
    } catch (err) {
      console.warn("Activity tracking failed", err);
    }

    setLocation("/dashboard");
  };

  const signup = async (data: any) => {
    console.log("📝 Attempting signup with:", data);

    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: data.email,
        password: data.password,
        name: data.name,
        email: data.email
      }),
    });

    console.log("📡 Signup response status:", res.status);

    if (!res.ok) {
      const errorText = await res.text();
      console.error("❌ Signup failed:", errorText);
      throw new Error(errorText || "Signup failed");
    }

    const result = await res.json();
    console.log("✅ Signup success:", result);
    localStorage.setItem("token", result.token);
    setToken(result.token);
    setLocation("/dashboard");
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
    return fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
      },
    }).then(res => res.json());
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, signup, logout, fetchWithAuth }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
