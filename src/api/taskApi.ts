import type { PageResponse, Task, TaskFilters, TaskPriority, UpdateTaskPayload } from '../types/task';
import { apiClient } from './client';

export const taskApi = {
    getAll: async (page = 1, size = 200, filters?: TaskFilters): Promise<PageResponse<Task>> => {
        const response = await apiClient.get<PageResponse<Task>>('/tasks', {
            params: {
                page: page - 1,
                size,
                sort: 'position,asc',
                ...(filters?.search ? { search: filters.search } : {}),
                status: filters?.status || 'ALL',
                assignment: filters?.assignment || 'ALL',
                priority: filters?.priority || 'ALL',
                ...(filters?.tagId ? { tagId: filters.tagId } : {}),
            },
        });
        return response.data;
    },
    getActivePool: async (workspaceId: number, boardId?: number): Promise<Task[]> => {
        const response = await apiClient.get<Task[]>('/tasks/active-pool', {
            params: {
                workspaceId,
                ...(boardId ? { boardId } : {}),
            }
        });
        return response.data;
    },
    create: async (boardId: number, title: string, assignToMe: boolean, dueDate?: string | null, priority?: TaskPriority): Promise<Task> => {
        const response = await apiClient.post<Task>('/tasks', { boardId, title, assignToMe, dueDate: dueDate || null, priority: priority || 'MEDIUM' });
        return response.data;
    },
    update: async (id: number, data: UpdateTaskPayload): Promise<Task> => {
        const response = await apiClient.patch<Task>(`/tasks/${id}`, data);
        return response.data;
    },
    addSubtask: async (taskId: number, title: string): Promise<Task> => {
        const response = await apiClient.post<Task>(`/tasks/${taskId}/subtasks`, { title });
        return response.data;
    },
    toggleSubtask: async (taskId: number, subtaskId: number): Promise<Task> => {
        const response = await apiClient.patch<Task>(`/tasks/${taskId}/subtasks/${subtaskId}/toggle`);
        return response.data;
    },
    deleteSubtask: async (taskId: number, subtaskId: number): Promise<Task> => {
        const response = await apiClient.delete<Task>(`/tasks/${taskId}/subtasks/${subtaskId}`);
        return response.data;
    },
    moveToBoard: async (id: number, boardId: number): Promise<Task> => {
        const response = await apiClient.patch<Task>(`/tasks/${id}/move`, { boardId });
        return response.data;
    },
    assignToMe: async (id: number): Promise<Task> => {
        const response = await apiClient.post<Task>(`/tasks/${id}/assign-me`);
        return response.data;
    },
    updateVisibility: async (id: number, userIds: number[]): Promise<Task> => {
        const response = await apiClient.put<Task>(`/tasks/${id}/visibility`, userIds);
        return response.data;
    },
    delete: async (id: number): Promise<void> => {
        await apiClient.delete(`/tasks/${id}`);
    },
    assignUser: async (id: number, userId: number | null): Promise<Task> => {
        const response = await apiClient.put<Task>(`/tasks/${id}/assignee`, { userId });
        return response.data;
    },
    unassign: async (id: number): Promise<Task> => {
        const response = await apiClient.delete<Task>(`/tasks/${id}/assignee`);
        return response.data;
    },
    reorderInBoard: async (boardId: number, orderedTaskIds: number[]): Promise<void> => {
        await apiClient.put(`/tasks/board/${boardId}/reorder`, orderedTaskIds);
    },
    addComment: async (taskId: number, text: string): Promise<Task> => {
        const response = await apiClient.post<Task>(`/tasks/${taskId}/comments`, { text });
        return response.data;
    },
    deleteComment: async (taskId: number, commentId: number): Promise<Task> => {
        const response = await apiClient.delete<Task>(`/tasks/${taskId}/comments/${commentId}`);
        return response.data;
    },
    updateTags: async (taskId: number, tagNames: string[]): Promise<Task> => {
        const response = await apiClient.put<Task>(`/tasks/${taskId}/tags`, { tagNames });
        return response.data;
    },
};
