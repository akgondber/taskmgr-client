import type { Workspace, WorkspacePayload } from "../types/workspace";
import { apiClient } from "./client";

export const workspaceApi = {
    getAll: async (): Promise<Workspace[]> => {
        const response = await apiClient.get<Workspace[]>('/workspaces');
        return response.data;
    },
    create: async (payload: WorkspacePayload): Promise<Workspace> => {
        const response = await apiClient.post<Workspace>('/workspaces', payload);
        return response.data;
    },
    update: async (id: number, payload: WorkspacePayload): Promise<Workspace> => {
        const response = await apiClient.patch<Workspace>(`/workspaces/${id}`, payload);
        return response.data;
    },
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/workspaces/${id}`);
    },
};
