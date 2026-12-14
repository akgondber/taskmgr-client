import { create } from 'zustand';
import { orgApi } from '../api/orgApi';
import type { AppUser, Role } from '../types/auth';

interface OrgState {
    orgUsers: AppUser[];
    isLoadingUsers: boolean;
    fetchOrgUsers: () => Promise<void>;
    updateUserPermissions: (userId: number, role: Role, canManageEmployeeTasks: boolean) => Promise<void>;
}

export const useOrgStore = create<OrgState>((set) => ({
    orgUsers: [],
    isLoadingUsers: false,

    fetchOrgUsers: async () => {
        set({ isLoadingUsers: true });
        try {
            const users = await orgApi.getUsers();
            set({ orgUsers: users, isLoadingUsers: false });
        } catch (error) {
            console.error('Ошибка загрузки сотрудников:', error);
            set({ isLoadingUsers: false });
        }
    },

    updateUserPermissions: async (userId, role, canManageEmployeeTasks) => {
        const updated = await orgApi.updatePermissions(userId, role, canManageEmployeeTasks);
        set((state) => ({
            orgUsers: state.orgUsers.map((u) => (u.id === updated.id ? updated : u)),
        }));
    },
}));
