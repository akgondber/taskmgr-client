import type { AppUser } from "./auth";

export interface Board {
    id: number;
    name: string;
    description: string | null;
    position: number;
    creator: AppUser;
    createdAt: string;
}

export interface BoardPayload {
    name: string;
    description?: string | null;
    workspaceId: number;
}

export interface BoardState {
    boards: Board[];
    isLoadingBoards: boolean;
    fetchBoards: (workspaceId: number) => Promise<void>;
    createBoard: (payload: BoardPayload) => Promise<Board>;
    updateBoard: (id: number, payload: BoardPayload) => Promise<void>;
    deleteBoard: (id: number) => Promise<void>;
    reorderBoards: (sourceBoardId: number, targetBoardId: number, closestEdge: 'left' | 'right' | null) => Promise<void>;
}
