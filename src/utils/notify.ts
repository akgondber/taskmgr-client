import { notification } from 'antd';

export const notify = {
    success: (title: string, description?: string) => {
        notification.success({
            message: title,
            description,
            placement: 'bottomRight',
            duration: 2.5,
        });
    },
    error: (title: string, description?: string) => {
        notification.error({
            message: title,
            description,
            placement: 'bottomRight',
            duration: 3.5,
        });
    },
    info: (title: string, description?: string) => {
        notification.info({
            message: title,
            description,
            placement: 'bottomRight',
            duration: 2.5,
        });
    },
};
