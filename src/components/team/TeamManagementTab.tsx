import { Card, message, Select, Space, Switch, Table, Tag } from 'antd';
import type { AppUser, Role } from '../../types/auth';
import { notify } from '../../utils/notify';

interface TeamManagementTabProps {
    currentUserId: number;
    orgUsers: AppUser[];
    loading: boolean;
    onUpdatePermissions: (userId: number, role: Role, canManage: boolean) => Promise<void>;
}

export function TeamManagementTab({
    currentUserId,
    orgUsers,
    loading,
    onUpdatePermissions,
}: TeamManagementTabProps) {
    const handleChange = async (target: AppUser, role: Role, canManage: boolean) => {
        try {
            await onUpdatePermissions(target.id, role, canManage);
            notify.success(`Updated permissions for ${target.username}`);
        } catch {
            message.error('Failed to update permissions');
        }
    };

    return (
        <Card style={{ borderRadius: 14 }}>
            <Table
                dataSource={orgUsers}
                rowKey="id"
                loading={loading}
                pagination={false}
                columns={[
                    {
                        title: 'Member',
                        dataIndex: 'username',
                        render: (name: string, record: AppUser) => (
                            <Space>
                                <b>{name}</b>
                                {record.id === currentUserId && <Tag>Вы</Tag>}
                            </Space>
                        ),
                    },
                    {
                        title: 'Role',
                        dataIndex: 'role',
                        render: (role: Role, record: AppUser) => (
                            <Select
                                value={role}
                                disabled={record.id === currentUserId}
                                style={{ width: 150 }}
                                onChange={(newRole) =>
                                    handleChange(record, newRole, record.canManageEmployeeTasks)
                                }
                                options={[
                                    { value: 'ADMIN', label: 'Admin' },
                                    { value: 'MANAGER', label: 'Manager' },
                                    { value: 'EMPLOYEE', label: 'Member' },
                                ]}
                            />
                        ),
                    },
                    {
                        title: 'Manage Member Task Visibility',
                        dataIndex: 'canManageEmployeeTasks',
                        render: (checked: boolean, record: AppUser) => (
                            <Switch
                                checked={record.role === 'ADMIN' ? true : checked}
                                disabled={record.role !== 'MANAGER'}
                                onChange={(val) => handleChange(record, record.role, val)}
                            />
                        ),
                    },
                ]}
            />
        </Card>
    );
}
