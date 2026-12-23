import { createContext, useState } from "react";
import { apiRequest } from "../services/api";

export const AuthContext = createContext(null);

const TOKEN_KEY = "task_app_token";

export function AuthProvider({ children }) {
  // Restore the token on page refresh so the session persists
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));

  const login = async (email, password) => {
    const data = await apiRequest("/api/auth/login", {
      method: "POST",
      body: { email, password }
    });

    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
  };

  const register = (name, email, password) =>
    apiRequest("/api/auth/register", {
      method: "POST",
      body: { name, email, password }
    });

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        login,
        register,
        logout,
        isAuthenticated: Boolean(token)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
