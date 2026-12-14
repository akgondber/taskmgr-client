import { create } from "zustand";
import type { AuthState } from "../types/auth";
import { authApi } from "../api/authApi";
import { orgApi } from "../api/orgApi";

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    isCheckingAuth: true,

    checkAuth: async () => {
        try {
            const user = await authApi.me();
            set({ user, isCheckingAuth: false });
        } catch {
            set({ user: null, isCheckingAuth: false });
        }
    },
    login: async (username, password) => {
        const user = await authApi.login(username, password);
        set({ user });
    },
    register: async (payload) => {
        await authApi.register(payload);
    },

    logout: async () => {
        try {
            await authApi.logout();
        } finally {
            set({ user: null });
        }
    },
    clearAuth: () => set({ user: null }),
    updateOrganizationName: async (name: string) => {
        const updatedOrg = await orgApi.updateName(name);
        set((state) => ({
            user: state.user
                ? { ...state.user, organization: updatedOrg }
                : null,
        }));
    },
}));
