import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  initials: string;
}

const DEFAULT_USER: UserProfile = {
  name: "R. Menon",
  email: "analyst@atlantis.gov",
  role: "Senior Analyst",
  initials: "RM",
};

interface AuthContextType {
  isAuthenticated: boolean;
  user: UserProfile;
  login: (email?: string, password?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    const saved = localStorage.getItem("atlantis_auth");
    if (saved !== null) {
      return saved === "true";
    }
    // Default to true in demo environment
    localStorage.setItem("atlantis_auth", "true");
    return true;
  });

  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem("atlantis_user");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return DEFAULT_USER;
      }
    }
    return DEFAULT_USER;
  });

  const login = (email?: string) => {
    const activeEmail = email || DEFAULT_USER.email;
    const namePart = activeEmail.split("@")[0].replace(/[._]/g, " ");
    const formattedName = namePart
      .split(" ")
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(" ");

    const updatedUser: UserProfile = {
      name: email === DEFAULT_USER.email ? DEFAULT_USER.name : (formattedName || "Analyst"),
      email: activeEmail,
      role: "Senior Analyst",
      initials: (email === DEFAULT_USER.email ? "RM" : formattedName.slice(0, 2).toUpperCase()) || "OP",
    };

    setIsAuthenticated(true);
    setUser(updatedUser);
    localStorage.setItem("atlantis_auth", "true");
    localStorage.setItem("atlantis_user", JSON.stringify(updatedUser));
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.setItem("atlantis_auth", "false");
    localStorage.removeItem("atlantis_user");
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
