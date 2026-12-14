import { create } from 'zustand';
import { tagApi } from '../api/tagApi';
import type { Tag } from '../types/tag';

interface TagState {
    tags: Tag[];
    isLoadingTags: boolean;
    fetchTags: () => Promise<void>;
    deleteTag: (id: number) => Promise<void>;
    resetTags: () => void;
}

export const useTagStore = create<TagState>((set) => ({
    tags: [],
    isLoadingTags: false,

    fetchTags: async () => {
        set({ isLoadingTags: true });
        try {
            const list = await tagApi.getAll();
            set({ tags: list });
        } finally {
            set({ isLoadingTags: false });
        }
    },

    deleteTag: async (id: number) => {
        await tagApi.delete(id);
        set((state) => ({
            tags: state.tags.filter((t) => t.id !== id),
        }));
    },

    resetTags: () => set({ tags: [] }),
}));
