import type { AppUser } from "./auth";
import type { Tag } from "./tag";

export type TaskStatusFilter = 'ALL' | 'ACTIVE' | 'COMPLETED';
export type TaskAssignmentFilter = 'ALL' | 'MINE' | 'UNASSIGNED';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskPriorityFilter = 'ALL' | TaskPriority;

export interface Subtask {
    id: number;
    title: string;
    completed: boolean;
}

export interface TaskComment {
    id: number;
    text: string;
    author: AppUser;
    createdAt: string;
}

export interface Task {
    id: number;
    boardId: number;
    title: string;
    description: string | null;
    completed: boolean;
    dueDate: string | null;
    creator: AppUser;
    assignee: AppUser | null;
    visibleToUsers: AppUser[];
    priority: TaskPriority;
    subtasks: Subtask[];
    comments: TaskComment[];
    tags?: Tag[];
}

export interface UpdateTaskPayload {
    title?: string;
    description?: string;
    completed?: boolean;
    dueDate?: string | null;
    clearDueDate?: boolean;
    priority?: TaskPriority;
}

export interface PageResponse<T> {
    content: T[];
    totalElements: number;
    totalPages: number;
    number: number;
    size: number;
}

export interface TaskFilters {
    search: string;
    status: TaskStatusFilter;
    assignment: TaskAssignmentFilter;
    priority: TaskPriorityFilter;
    tagId?: number;
}

export interface TaskState {
    tasks: Task[],
    totalTasks: number;
    currentPage: number;
    pageSize: number;
    filters: TaskFilters;
    isLoading: boolean;
    fetchTasks: (page?: number, size?: number) => Promise<void>;
    setFilters: (partial: Partial<TaskFilters>) => Promise<void>;
    resetFilters: () => Promise<void>;
    fetchActivePool: (workspaceId: number) => Promise<Task[]>;
    addTask: (
        boardId: number,
        title: string,
        assignToMe: boolean,
        dueDate?: string | null,
        priority?: TaskPriority
    ) => Promise<void>;
    updateTaskDetails: (id: number, payload: UpdateTaskPayload) => Promise<void>;
    addSubtask: (taskId: number, title: string) => Promise<void>;
    toggleSubtask: (taskId: number, subtaskId: number) => Promise<void>;
    deleteSubtask: (taskId: number, subtaskId: number) => Promise<void>;
    moveOrReorderTask: (taskId: number, targetBoardId: number, targetTaskId?: number, closestEdge?: 'top' | 'bottom' | null) => Promise<void>;
    toggleTask: (id: number) => Promise<void>;
    assignMe: (id: number) => Promise<void>;
    assignUser: (id: number, userId: number | null) => Promise<void>;
    unassignTask: (id: number) => Promise<void>;
    updateVisibility: (id: number, userIds: number[]) => Promise<void>;
    deleteTask: (id: number) => Promise<void>;
    addComment: (taskId: number, text: string) => Promise<void>;
    deleteComment: (taskId: number, commentId: number) => Promise<void>;
    updateTaskTags: (taskId: number, tagNames: string[]) => Promise<void>;
}
