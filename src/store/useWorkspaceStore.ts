import { create } from 'zustand';
import { workspaceApi } from '../api/workspaceApi';
import type { Workspace, WorkspacePayload } from '../types/workspace';

const STORAGE_KEY = 'active_workspace_id';

interface WorkspaceState {
    workspaces: Workspace[];
    activeWorkspaceId: number | null;
    isLoadingWorkspaces: boolean;
    fetchWorkspaces: () => Promise<number | null>;
    setActiveWorkspaceId: (id: number) => void;
    createWorkspace: (payload: WorkspacePayload) => Promise<Workspace>;
    updateWorkspace: (id: number, payload: WorkspacePayload) => Promise<Workspace>;
    deleteWorkspace: (id: number) => Promise<void>;
    resetWorkspaces: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
    workspaces: [],
    activeWorkspaceId: Number(localStorage.getItem(STORAGE_KEY)) || null,
    isLoadingWorkspaces: false,

    fetchWorkspaces: async () => {
        set({ isLoadingWorkspaces: true });
        try {
            const list = await workspaceApi.getAll();
            const currentId = get().activeWorkspaceId;
            const validId = list.some((w) => w.id === currentId)
                ? currentId
                : (list[0]?.id ?? null);

            if (validId) {
                localStorage.setItem(STORAGE_KEY, String(validId));
            } else {
                localStorage.removeItem(STORAGE_KEY);
            }

            set({ workspaces: list, activeWorkspaceId: validId });
            return validId;
        } finally {
            set({ isLoadingWorkspaces: false });
        }
    },

    setActiveWorkspaceId: (id: number) => {
        localStorage.setItem(STORAGE_KEY, String(id));
        set({ activeWorkspaceId: id });
    },

    createWorkspace: async (payload) => {
        const created = await workspaceApi.create(payload);
        set((state) => ({
            workspaces: [...state.workspaces, created],
            activeWorkspaceId: created.id,
        }));
        localStorage.setItem(STORAGE_KEY, String(created.id));
        return created;
    },

    updateWorkspace: async (id, payload) => {
        const updated = await workspaceApi.update(id, payload);
        set((state) => ({
            workspaces: state.workspaces.map((w) => (w.id === id ? updated : w)),
        }));
        return updated;
    },

    deleteWorkspace: async (id) => {
        await workspaceApi.delete(id);
        const remaining = get().workspaces.filter((w) => w.id !== id);
        const nextId = remaining[0]?.id ?? null;
        if (nextId) {
            localStorage.setItem(STORAGE_KEY, String(nextId));
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
        set({ workspaces: remaining, activeWorkspaceId: nextId });
    },

    resetWorkspaces: () => {
        localStorage.removeItem(STORAGE_KEY);
        set({ workspaces: [], activeWorkspaceId: null });
    },
}));
