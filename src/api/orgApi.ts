import { apiClient } from "./client";
import type { AppUser, Organization, Role } from "../types/auth";

export const orgApi = {
    updateName: async (name: string): Promise<Organization> => {
        const response = await apiClient.patch<Organization>('/org', { name });
        return response.data;
    },
    getUsers: async (): Promise<AppUser[]> => {
        const response = await apiClient.get<AppUser[]>('/org/users');
        return response.data;
    },
    updatePermissions: async (userId: number, role: Role, canManageEmployeeTasks: boolean): Promise<AppUser> => {
        const response = await apiClient.patch<AppUser>(`/org/users/${userId}/permissions`, {
            role,
            canManageEmployeeTasks,
        });
        return response.data;
    },
};
