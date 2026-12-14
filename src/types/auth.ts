export type Role = 'ADMIN' | 'MANAGER' | 'EMPLOYEE';

export interface Organization {
    id: number;
    name: string;
    inviteCode: string;
}

export interface AppUser {
    id: number;
    username: string;
    organization: Organization;
    role: Role,
    canManageEmployeeTasks: boolean;
}

export interface LoginCredentials {
    username: string;
    password: string;
}

export interface RegisterPayload {
    username: string;
    password: string;
    organizationName?: string;
    inviteCode?: string;
}
export interface AuthCredentials {
    username: string;
    password: string;
}

export interface AuthUserResponse {
    username: string;
}

export interface AuthState {
    user: AppUser | null;
    isCheckingAuth: boolean;
    checkAuth: () => Promise<void>;
    login: (username: string, password: string) => Promise<void>;
    register: (payload: RegisterPayload) => Promise<void>;
    logout: () => Promise<void>;
    clearAuth: () => void;
    updateOrganizationName: (name: string) => Promise<void>; 
}
