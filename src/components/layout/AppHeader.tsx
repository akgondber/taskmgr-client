import { Button, Dropdown, Input, Layout, Modal, Select, Space, Tag, Typography, type MenuProps } from 'antd';
import { CopyOutlined, DeleteOutlined, DownOutlined, EditOutlined, ExclamationCircleOutlined, LogoutOutlined, MoreOutlined, PlusOutlined, TeamOutlined } from '@ant-design/icons';
import { Logo } from '../common/Logo';
import type { AppUser, Role } from '../../types/auth';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import { notify } from '../../utils/notify';
import type { Workspace } from '../../types/workspace';

const { Header } = Layout;
const { Text } = Typography;

const roleLabels: Record<Role, { text: string; color: string }> = {
    ADMIN: { text: 'Admin', color: 'green' },
    MANAGER: { text: 'Manager', color: 'blue' },
    EMPLOYEE: { text: 'Member', color: 'default' },
};

interface AppHeaderProps {
    user: AppUser;
    onLogout: () => void;
    onOpenCreateWorkspace: () => void;
    onOpenEditWorkspace: (workspace: Workspace) => void;
    onOpenTeam: () => void;
}

export function AppHeader({ user, onLogout, onOpenCreateWorkspace, onOpenEditWorkspace, onOpenTeam }: AppHeaderProps) {
    const [isEditingOrg, setIsEditingOrg] = useState(false);
    const [orgNameDraft, setOrgNameDraft] = useState(user.organization.name);
    const updateOrganizationName = useAuthStore((s) => s.updateOrganizationName);
    const {
        workspaces,
        activeWorkspaceId,
        setActiveWorkspaceId,
        deleteWorkspace,
    } = useWorkspaceStore();
    const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) || null;
    const handleDeleteWorkspace = () => {
        if (!activeWorkspace) return;

        Modal.confirm({
            title: `Delete workspace "${activeWorkspace.name}"?`,
            icon: <ExclamationCircleOutlined />,
            content: 'All boards and tasks inside this workspace will be permanently deleted.',
            okText: 'Delete',
            okType: 'danger',
            cancelText: 'Cancel',
            onOk: async () => {
                try {
                    await deleteWorkspace(activeWorkspace.id);
                    notify.success('Workspace deleted');
                } catch {
                    notify.error('Failed to delete workspace');
                }
            },
        });
    };
    
    const workspaceMenuItems: MenuProps['items'] = [
        {
            key: 'rename',
            icon: <EditOutlined />,
            label: 'Edit workspace',
            onClick: () => {
                if (activeWorkspace) onOpenEditWorkspace(activeWorkspace);
            },
        },
        {
            type: 'divider',
        },
        {
            key: 'delete',
            icon: <DeleteOutlined />,
            label: 'Delete workspace',
            danger: true,
            disabled: workspaces.length <= 1,
            onClick: handleDeleteWorkspace,
        },
    ];

    const copyInviteCode = () => {
        navigator.clipboard.writeText(user.organization.inviteCode);
        notify.success('Invite code copied to clipboard!');
    };
    const handleSaveOrgName = async () => {
        const trimmed = orgNameDraft.trim();
        setIsEditingOrg(false);
        if (!trimmed || trimmed === user.organization.name) {
            setOrgNameDraft(user.organization.name);
            return;
        }
        try {
            await updateOrganizationName(trimmed);
            notify.success('Organization name updated');
        } catch {
            setOrgNameDraft(user.organization.name);
            notify.error('Failed to update organization name');
        }
    }
    const isAdmin = user.role === 'ADMIN';
    const canManageWorkspaces = isAdmin || user.role === 'MANAGER';

    const profileMenuItems: MenuProps['items'] = [
        ...(isAdmin
                ? [
                    {
                        key: 'team',
                        icon: <TeamOutlined />,
                        label: 'Team & Permissions',
                        onClick: onOpenTeam,
                    },
                    {
                        type: 'divider' as const,
                    },
                ]
            : []),
        {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: 'Sign out',
            danger: true,
            onClick: onLogout,
        },
    ];

    return (
        <Header
            style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                background: '#fff',
                borderBottom: '1px solid #e5e7eb',
                padding: '0 24px',
                position: 'sticky',
                top: 0,
                zIndex: 10,
            }}
        >
            <Space size="middle">
                <Logo size="small" />
                {isEditingOrg ? (
                    <Input
                        autoFocus
                        size='small'
                        style={{ width: 180 }}
                        value={orgNameDraft}
                        onChange={(e) => setOrgNameDraft(e.target.value)}
                        onBlur={handleSaveOrgName}
                        onPressEnter={handleSaveOrgName}
                    />
                ) : (
                    <Tag
                        color="geekblue"
                        onClick={() => {
                            if (isAdmin) {
                                setOrgNameDraft(user.organization.name);
                                setIsEditingOrg(true);
                            }
                        }}
                        style={{ fontSize: 13, padding: '2px 10px', cursor: isAdmin ? 'pointer' : 'default' }}
                        title={isAdmin ? 'Click to rename organization' : undefined}
                    >
                        {user.organization.name} {isAdmin && <EditOutlined style={{marginLeft: 4, fontSize: 11 }} />}
                    </Tag>
                )}
                

                <span style={{ color: '#cbd5e1' }}>/</span>

                <Space.Compact>
                    <Select
                        style={{ width: 200 }}
                        placeholder="Select workspace"
                        value={activeWorkspaceId ?? undefined}
                        onChange={setActiveWorkspaceId}
                        options={workspaces.map((w) => ({ label: w.name, value: w.id }))}
                    />
                    {canManageWorkspaces && activeWorkspace && (
                        <Dropdown menu={{ items: workspaceMenuItems }} trigger={['click']}>
                            <Button icon={<MoreOutlined />} title="Workspace settings" />
                        </Dropdown>
                    )}
                </Space.Compact>
                {canManageWorkspaces && (
                    <Button size="small" icon={<PlusOutlined />} onClick={onOpenCreateWorkspace}>
                        Workspace
                    </Button>
                )}
                <Button size="small" icon={<CopyOutlined />} onClick={copyInviteCode}>
                    Code: {user.organization.inviteCode}
                </Button>
            </Space>

            <Dropdown menu={{ items: profileMenuItems }} trigger={['click']} placement="bottomRight">
                <Button type="text" style={{ height: 'auto', padding: '4px 8px' }}>
                    <Space size={8}>
                        <Text strong>{user.username}</Text>
                        <Tag color={roleLabels[user.role].color} style={{ margin: 0 }}>
                            {roleLabels[user.role].text}
                        </Tag>
                        <DownOutlined style={{ fontSize: 11, color: '#64748b' }} />
                    </Space>
                </Button>
            </Dropdown>
        </Header>
    );
}
