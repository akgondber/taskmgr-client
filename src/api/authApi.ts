import type { AppUser, RegisterPayload } from "../types/auth";
import { apiClient } from "./client";

export const authApi = {
    register: async (payload: RegisterPayload) => {
        const response = await apiClient.post('/auth/register', payload);
        return response.data;
    },
    login: async (username: string, password: string): Promise<AppUser> => {
        const response = await apiClient.post<AppUser>('/auth/login', { username, password });
        return response.data;
    },
    logout: async () => {
        await apiClient.post('/auth/logout');
    },
    me: async () => {
        const response = await apiClient.get<AppUser>('/auth/me');
        return response.data;
    },
};
