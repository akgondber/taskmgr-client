import axios from 'axios';

export function isFormValidationError(err: unknown): boolean {
    return typeof err === 'object' && err !== null && 'errorFields' in err;
}

export function getApiErrorMessage(err: unknown, fallback: string): string {
    if (axios.isAxiosError<{ error?: string; message?: string }>(err)) {
        return err.response?.data?.error || err.response?.data?.message || fallback;
    }
    if (err instanceof Error && err.message) {
        return err.message;
    }
    return fallback;
}
