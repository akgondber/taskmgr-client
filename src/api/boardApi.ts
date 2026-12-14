import type { Board, BoardPayload } from "../types/board";
import { apiClient } from "./client";

export const boardApi = {
    getAll: async (workspaceId: number): Promise<Board[]> => {
        const response = await apiClient.get<Board[]>('/boards', {
            params: { workspaceId },
        });
        return response.data;
    },
    create: async (payload: BoardPayload): Promise<Board> => {
        const response = await apiClient.post<Board>('/boards', payload);
        return response.data;
    },
    update: async (id: number, payload: BoardPayload): Promise<Board> => {
        const response = await apiClient.patch<Board>(`/boards/${id}`, payload);
        return response.data;
    },
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/boards/${id}`);
    },
    reorder: async (workspaceId: number, orderedBoardIds: number[]): Promise<Board[]> => {
        const response = await apiClient.put<Board[]>('/boards/reorder', orderedBoardIds, {
            params: { workspaceId },
        });
        return response.data;
    },
};
