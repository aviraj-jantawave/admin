import { create } from "zustand";
import axios from "axios";

interface User {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "LEADER" | "USER";
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User, token: string) => void;
}

const AUTH_SERVICE_URL = import.meta.env.VITE_AUTH_SERVICE_URL;

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: localStorage.getItem("auth_token"),
  isAuthenticated: !!localStorage.getItem("auth_token"),
  isLoading: false,

  login: async (contact: string, mpin: string) => {
    set({ isLoading: true });

    try {
      const response = await axios.post(`${AUTH_SERVICE_URL}/admin/login`, {
        contact,
        mpin,
      });

      // Correct data extraction
      const {
        user,
        tokens: { accessToken },
      } = response.data.data;

      // Store token
      localStorage.setItem("auth_token", accessToken);

      set({
        user,
        token: accessToken,
        isAuthenticated: true,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem("auth_token");
    set({
      user: null,
      token: null,
      isAuthenticated: false,
    });
  },

  setUser: (user: User, token: string) => {
    localStorage.setItem("auth_token", token);
    set({
      user,
      token,
      isAuthenticated: true,
    });
  },
}));
