import React, { createContext, useContext, useState, useEffect } from "react";

type User = {
  id: string;
  username: string;
  name?: string;
  email?: string;
  ecoProfilePoints?: number;
} | null;

type AuthContextType = {
  user: User;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  signup: (data: { username: string; password: string; name?: string; email?: string }) => Promise<void>;
  logout: () => void;
  fetchWithAuth: (url: string, options?: RequestInit) => Promise<any>;
};

const AuthContext = createContext<AuthContextType | null>(null);
export const useAuth = () => useContext(AuthContext)!;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("token"));

  // Fetch /me when token changes
  useEffect(() => {
    if (!token) return;

    fetch("/api/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(res => res.ok ? res.json() : null)
      .then(data => {
        if (data?.user) setUser(data.user);
        else {
          setToken(null);
          localStorage.removeItem("token");
        }
      })
      .catch(() => {
        setToken(null);
        localStorage.removeItem("token");
      });
  }, [token]);

  // Login function
  async function login(username: string, password: string) {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Login failed");

    setToken(data.token);
    localStorage.setItem("token", data.token);
    setUser(data.user);
  }

  // Signup function
  async function signup({ username, password, name, email }: { username: string; password: string; name?: string; email?: string }) {
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, name, email }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Signup failed");

    setToken(data.token);
    localStorage.setItem("token", data.token);
    setUser(data.user);
  }

  function logout() {
    setUser(null);
    setToken(null);
    localStorage.removeItem("token");
  }

  async function fetchWithAuth(url: string, options: RequestInit = {}) {
    if (!token) throw new Error("Not authenticated");

    const res = await fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Request failed");

    return data;
  }

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout, fetchWithAuth }}>
      {children}
    </AuthContext.Provider>
  );
}
