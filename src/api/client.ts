import axios from "axios";

export const apiClient = axios.create({
    baseURL: 'http://localhost:8080/api',
    withCredentials: true,
});

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error.response?.status;
        const url = error.config?.url || '';

        console.log('API Error:', status, url);

        const isAuthCheck = url.includes('/auth/me') || url.includes('/auth/login');

        if (status === 401 && !isAuthCheck) {
            window.dispatchEvent(new Event('auth:unauthorized'));
        }

        return Promise.reject(error);
    }
);
