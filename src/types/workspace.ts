export interface Workspace {
    id: number;
    name: string;
    description?: string | null;
    createdAt: string;
}

export interface WorkspacePayload {
    name: string;
    description: string | null;
}
