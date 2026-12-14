import type { TaskPriority } from '../types/task';

export const PRIORITY_CONFIG: Record<
    TaskPriority,
    { label: string; tagColor: string; borderColor: string }
> = {
    LOW: { label: 'Low', tagColor: 'default', borderColor: '#94a3b8' },
    MEDIUM: { label: 'Medium', tagColor: 'blue', borderColor: '#3b82f6' },
    HIGH: { label: 'High', tagColor: 'orange', borderColor: '#f59e0b' },
    URGENT: { label: 'Urgent', tagColor: 'red', borderColor: '#ef4444' },
};

export const PRIORITY_OPTIONS = (Object.keys(PRIORITY_CONFIG) as TaskPriority[]).map((key) => ({
    value: key,
    label: PRIORITY_CONFIG[key].label,
}));
