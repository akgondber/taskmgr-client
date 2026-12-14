import { create } from "zustand";
import { taskApi } from "../api/taskApi";
import type { TaskFilters, TaskPriority, TaskState } from "../types/task";
import { useTagStore } from "./useTagStore";

const defaultFilters: TaskFilters = {
    search: '',
    status: 'ALL',
    assignment: 'ALL',
    priority: 'ALL',
    tagId: undefined,
};

export const useTaskStore = create<TaskState>((set, get) => ({
    tasks: [],
    totalTasks: 0,
    currentPage: 1,
    pageSize: 200,
    filters: defaultFilters,
    isLoading: false,
    fetchTasks: async (page = get().currentPage, size = get().pageSize) => {
        set({ isLoading: true });
        try {
            const data = await taskApi.getAll(page, size, get().filters);
            set({
                tasks: data.content,
                totalTasks: data.totalElements,
                currentPage: data.number + 1,
                pageSize: data.size,
                isLoading: false
            });
        } catch (error) {
            console.error('Failed to fetch tasks:', error);
            set({ isLoading: false });
        }
    },
    setFilters: async (partial) => {
        set((state) => ({
            filters: { ...state.filters, ...partial },
            currentPage: 1,
        }));
        await get().fetchTasks(1, get().pageSize);
    },
    resetFilters: async () => {
        set({ filters: defaultFilters, currentPage: 1 });
        await get().fetchTasks(1, get().pageSize);
    },
    fetchActivePool: async (workspaceId: number) => {
        return await taskApi.getActivePool(workspaceId);
    },
    addTask: async (boardId: number, title: string, assignToMe: boolean, dueDate?: string | null, priority?: TaskPriority) => {
        try {
            const newTask = await taskApi.create(boardId, title, assignToMe, dueDate, priority);
            set((state) => ({
                tasks: [newTask, ...state.tasks],
                totalTasks: state.totalTasks + 1,
            }));
        } catch (error) {
            console.error('Ошибка при создании задачи: ', error);
            throw error;
        }
    },
    moveOrReorderTask: async (
        taskId: number,
        targetBoardId: number,
        targetTaskId?: number,
        closestEdge?: 'top' | 'bottom' | null
    ) => {
        const prevTasks = get().tasks;
        const movingTask = prevTasks.find((t) => t.id === taskId);
        if (!movingTask) return;

        const remainingTasks = prevTasks.filter((t) => t.id !== taskId);
        const updatedMovingTask = { ...movingTask, boardId: targetBoardId };

        const targetBoardTasks = remainingTasks.filter((t) => t.boardId === targetBoardId);

        let insertIndex = targetBoardTasks.length;

        if (targetTaskId !== undefined) {
            const targetIdx = targetBoardTasks.findIndex((t) => t.id === targetTaskId);
            if (targetIdx !== -1) {
                insertIndex = closestEdge === 'bottom' ? targetIdx + 1 : targetIdx;
            }
        }

        const newTargetBoardTasks = [
            ...targetBoardTasks.slice(0, insertIndex),
            updatedMovingTask,
            ...targetBoardTasks.slice(insertIndex),
        ];

        const otherBoardsTasks = remainingTasks.filter((t) => t.boardId !== targetBoardId);
        set({ tasks: [...otherBoardsTasks, ...newTargetBoardTasks] });

        try {
            await taskApi.reorderInBoard(
                targetBoardId,
                newTargetBoardTasks.map((t) => t.id)
            );
        } catch (error) {
            console.error('Failed to reorder tasks:', error);
            set({ tasks: prevTasks });
        }
    },
    toggleTask: async (id: number) => {
        const currentTask = get().tasks.find((t) => t.id === id);
        if (!currentTask) return;
        try {
            const updated = await taskApi.update(id, { completed: !currentTask.completed });
            set((state) => ({
                tasks: state.tasks.map((task) =>
                    task.id === id ? updated : task
                ),
            }));
        } catch (error) {
            console.error('Ошибка при обновлении задачи: ', error);
        }
    },
    assignMe: async (id: number) => {
        const updated = await taskApi.assignToMe(id);
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
        }));
    },
    updateVisibility: async (id: number, userIds: number[]) => {
        const updated = await taskApi.updateVisibility(id, userIds);
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
        }));
    },
    deleteTask: async (id: number) => {
        try {
            await taskApi.delete(id);
            set((state) => ({
                tasks: state.tasks.filter((task) => task.id !== id),
            }));
        } catch (error) {
            console.error('Ошибка при удалении задачи:', error);
        }
    },
    assignUser: async (id, userId) => {
        const updated = await taskApi.assignUser(id, userId);
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
        }));
    },
    unassignTask: async (id: number) => {
        const updated = await taskApi.unassign(id);
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
        }));
    },
    updateTaskDetails: async (id, payload) => {
        const updated = await taskApi.update(id, payload);
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === id ? updated : t)),
        }));
    },
    addSubtask: async (taskId, title) => {
        const updated = await taskApi.addSubtask(taskId, title);
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
        }));
    },
    toggleSubtask: async (taskId, subtaskId) => {
        const updated = await taskApi.toggleSubtask(taskId, subtaskId);
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
        }));
    },
    deleteSubtask: async (taskId, subtaskId) => {
        const updated = await taskApi.deleteSubtask(taskId, subtaskId);
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
        }));
    },
    addComment: async (taskId, text) => {
        const updated = await taskApi.addComment(taskId, text);
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
        }));
    },
    deleteComment: async (taskId, commentId) => {
        const updated = await taskApi.deleteComment(taskId, commentId);
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === taskId ? updated : t)),
        }));
    },
    updateTaskTags: async (taskId: number, tagNames: string[]) => {
        const updatedTask = await taskApi.updateTags(taskId, tagNames);
        set((state) => ({
            tasks: state.tasks.map((t) => (t.id === taskId ? updatedTask : t)),
        }));
        await useTagStore.getState().fetchTags();
    },
}));
