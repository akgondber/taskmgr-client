import { create } from "zustand";
import { reorder } from "@atlaskit/pragmatic-drag-and-drop/reorder";
import { boardApi } from "../api/boardApi";
import type { BoardState } from "../types/board";
import { useWorkspaceStore } from "./useWorkspaceStore";

export const useBoardStore = create<BoardState>((set, get) => ({
    boards: [],
    isLoadingBoards: false,

    fetchBoards: async (workspaceId: number) => {
        set({ isLoadingBoards: true });
        try {
            const boards = await boardApi.getAll(workspaceId);
            set({ boards, isLoadingBoards: false });
        } catch (error) {
            console.error('Failed to fetch boards:', error);
            set({ isLoadingBoards: false });
        }
    },

    createBoard: async (payload) => {
        const workspaceId = payload.workspaceId ?? useWorkspaceStore.getState().activeWorkspaceId;
        if (!workspaceId) {
            throw new Error('No active workspace selected');
        }
        const created = await boardApi.create({ ...payload, workspaceId });
        set((state) => ({ boards: [...state.boards, created] }));
        return created;
    },

    updateBoard: async (id, payload) => {
        const updated = await boardApi.update(id, payload);
        set((state) => ({
            boards: state.boards.map((b) => (b.id === id ? updated : b)),
        }));
    },

    deleteBoard: async (id) => {
        await boardApi.delete(id);
        set((state) => ({
            boards: state.boards.filter((b) => b.id !== id),
        }));
    },

    reorderBoards: async (sourceBoardId, targetBoardId, closestEdge) => {
        const workspaceId = useWorkspaceStore.getState().activeWorkspaceId;
        if (!workspaceId) return;
        const currentBoards = get().boards;
        const startIndex = currentBoards.findIndex((b) => b.id === sourceBoardId);
        const indexOfTarget = currentBoards.findIndex((b) => b.id === targetBoardId);

        if (startIndex === -1 || indexOfTarget === -1 || startIndex === indexOfTarget) return;

        const finishIndex =
            closestEdge === 'right'
                ? startIndex < indexOfTarget
                    ? indexOfTarget
                    : indexOfTarget + 1
                : startIndex < indexOfTarget
                ? indexOfTarget - 1
                : indexOfTarget;

        const reordered = reorder({
            list: currentBoards,
            startIndex,
            finishIndex,
        });

        set({ boards: reordered });

        try {
            await boardApi.reorder(workspaceId, reordered.map((b) => b.id));
        } catch (error) {
            console.error('Failed to save board order:', error);
            set({ boards: currentBoards });
        }
    },
}));
