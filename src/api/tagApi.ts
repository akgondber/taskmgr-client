import type { Tag } from "../types/tag";
import { apiClient } from "./client";

export const tagApi = {
    getAll: async (): Promise<Tag[]> => {
        const response = await apiClient.get<Tag[]>('/tags');
        return response.data;
    },
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/tags/${id}`);
    },
};
