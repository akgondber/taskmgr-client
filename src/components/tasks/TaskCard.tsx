import { Button, Card, Checkbox, Dropdown, Space, Tag, Tooltip, Typography, type MenuProps } from 'antd';
import { AlignLeftOutlined, CheckOutlined, CheckSquareOutlined, ClockCircleOutlined, DeleteOutlined, EyeOutlined, MessageOutlined, MoreOutlined, SwapOutlined, UserAddOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Task } from '../../types/task';
import { PRIORITY_CONFIG } from '../../utils/priorityConfig';
import type { Board } from '../../types/board';
import { useOrgStore } from '../../store/useOrgStore';
import { useTaskStore } from '../../store/useTaskStore';

const { Text } = Typography;

interface TaskCardProps {
    task: Task;
    boards: Board[];
    currentUserId: number;
    isAdmin: boolean;
    canManageVisibility: boolean;
    isHighlighted: boolean;
    onOpenDetails: (task: Task) => void;
    onToggle: (id: number) => void;
    onAssignMe: (id: number) => void;
    onUnassign: (id: number) => void;
    onMoveToBoard: (taskId: number, targetBoardId: number) => void;
    onDelete: (id: number) => void;
}

export function TaskCard({
    task,
    boards,
    currentUserId,
    isAdmin,
    canManageVisibility,
    isHighlighted,
    onOpenDetails,
    onToggle,
    onAssignMe,
    onUnassign,
    onMoveToBoard,
    onDelete,
}: TaskCardProps) {
    const { orgUsers } = useOrgStore();
    const { updateVisibility } = useTaskStore();
    const isAssignedToMe = task.assignee?.id === currentUserId;
    const prio = PRIORITY_CONFIG[task.priority || 'MEDIUM'];

    const subtasks = task.subtasks || [];
    const completedSubtasks = subtasks.filter((s) => s.completed).length;
    const allSubtasksDone = subtasks.length > 0 && completedSubtasks === subtasks.length;
    const otherBoards = boards.filter((b) => b.id !== task.boardId);
    const availableUsers = orgUsers.filter((u) => u.id !== task.creator.id);
    const visibleIds = new Set((task.visibleToUsers || []).map((u) => u.id));
    const menuItems: MenuProps['items'] = [
        ...(otherBoards.length > 0
                ? [
                    {
                        key: 'move',
                        icon: <SwapOutlined />,
                        label: 'Move to board',
                        children: otherBoards.map((b) => ({
                            key: `move-${b.id}`,
                            label: b.name,
                        })),
                    },
                    { type: 'divider' as const },
                ]
            : []),
            ...(canManageVisibility
                    ? [
                        {
                            key: 'access',
                            icon: <EyeOutlined />,
                            label: `Manage access (${visibleIds.size})`,
                            children: availableUsers.map((u) => {
                                const hasAccess = visibleIds.has(u.id);
                                return {
                                    key: `access-${u.id}`,
                                    icon: hasAccess ? <CheckOutlined style={{ color: '#28a745', }} /> : <span style={{ width: 14, display: 'inline-block' }} />,
                                    label: u.username,
                                };
                            }),
                        },
                    ]
                    : []
            ),
        {
            key: 'delete',
            icon: <DeleteOutlined />,
            label: 'Delete task',
            danger: true,
        },
    ];

    const handleMenuClick: MenuProps['onClick'] = ({ key, domEvent }) => {
        domEvent.stopPropagation();

        if (key.startsWith('access-')) {
            const targetUserId = Number(key.replace('access-', ''));
            const nextIds = visibleIds.has(targetUserId)
                ? Array.from(visibleIds).filter((id) => id !== targetUserId)
                : [...Array.from(visibleIds), targetUserId];
            updateVisibility(task.id, nextIds);
            return;
        }
        if (key === 'delete') {
            onDelete(task.id);
            return;
        }

        if (key.startsWith('move-')) {
            const targetBoardId = Number(key.replace('move-', ''));
            onMoveToBoard(task.id, targetBoardId);
        }
    };

    const renderDueDateBadge = () => {
        if (!task.dueDate) return null;

        const due = dayjs(task.dueDate);
        const now = dayjs();
        const isOverdue = !task.completed && due.isBefore(now);
        const isDueSoon = !task.completed && !isOverdue && due.diff(now, 'minute') <= 60;

        let color = 'processing';
        let prefix = 'Due: ';

        if (task.completed) {
            color = 'default';
        } else if (isOverdue) {
            color = 'error';
            prefix = 'Overdue: ';
        } else if (isDueSoon) {
            color = 'warning';
            prefix = 'Due soon: ';
        }

        return  (
            <Tag icon={<ClockCircleOutlined />} color={color} style={{ margin: 0 }}>
                {prefix}
                {due.format('DD MMM, HH:mm')}
            </Tag>
        )
    }

    return (
        <Card
            className={`task-card ${isHighlighted ? 'task-card-winner' : ''}`}
            onClick={() => onOpenDetails(task)}
            style={{
                cursor: 'pointer',
                borderLeft: `4px solid ${prio.borderColor}`,
            }}
            styles={{
                body: {
                    padding: '16px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    justifyContent: 'space-between',
                },
            }}
        >
            <div>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: 1, minWidth: 0 }}>
                        <div onClick={(e) => e.stopPropagation()} style={{ paddingTop: 2 }}>
                            <Checkbox
                                checked={task.completed}
                                onChange={() => onToggle(task.id)}
                            />
                        </div>
                        <Text
                            style={{
                                fontSize: 15,
                                fontWeight: 500,
                                lineHeight: 1.4,
                                textDecoration: task.completed ? 'line-through' : 'none',
                                color: task.completed ? '#9ca3af' : '#1f2937',
                            }}
                        >
                            {task.title}
                        </Text>
                    </div>
                    <div onClick={(e) => e.stopPropagation()}>
                        <Dropdown menu={{ items: menuItems, onClick: handleMenuClick }} trigger={['click']} placement="bottomRight">
                            <Button
                                type="text"
                                size="small"
                                icon={<MoreOutlined />}
                                aria-label="Task actions"
                            />
                        </Dropdown>
                    </div>
                </div>

                {task.tags && task.tags.length > 0 && (
                    <Space size={[4, 4]} wrap style={{ marginBottom: 10, paddingLeft: 26 }}>
                        {task.tags.map((tag) => (
                            <Tag
                                key={tag.id}
                                color={tag.color}
                                style={{ margin: 0, fontSize: 11, lineHeight: '18px', borderRadius: 6 }}
                            >
                                #{tag.name}
                            </Tag>
                        ))}
                    </Space>
                )}
            
                <Space size={[6, 8]} wrap style={{ marginBottom: !isAssignedToMe ? 12 : 0 }}>
                    <Tag style={{ margin: 0, background: '#f3f4f6', border: 'none', color: '#4b5563' }}>
                        Created by: {task.creator?.username ?? 'Unknown'}
                    </Tag>
                    <Tag color={prio.tagColor} style={{ margin: 0, fontWeight: 500 }}>
                        {prio.label}
                    </Tag>
                    {renderDueDateBadge()}
                    {task.assignee ? (
                        <Tag
                            color={isAssignedToMe ? 'green' : 'blue'}
                            closable={isAdmin}
                            onClose={(e) => {
                                e.preventDefault(); // предотвращаем мгновенное скрытие тега до ответа сервера
                                e.stopPropagation();
                                onUnassign(task.id);
                            }}
                            style={{ margin: 0 }}
                        >
                            Assignee: {task.assignee.username}
                        </Tag>
                    ) : (
                        <Tag color="warning" style={{ margin: 0 }}>
                            Unassigned
                        </Tag>
                    )}
                    {task.description && (
                        <Tooltip title="This card has a description">
                            <Tag icon={<AlignLeftOutlined />} style={{ margin: 0, background: '#f3f4f6', border: 'none', color: '#4b5563' }} />
                        </Tooltip>
                    )}

                    {subtasks.length > 0 && (
                        <Tag
                            icon={<CheckSquareOutlined />}
                            color={allSubtasksDone ? 'success' : 'default'}
                            style={{ margin: 0 }}
                        >
                            {completedSubtasks}/{subtasks.length}
                        </Tag>
                    )}
                    {task.comments?.length > 0 && (
                        <Tag icon={<MessageOutlined />} style={{ margin: 0, background: '#f3f4f6', border: 'none', color: '#4b5563' }}>
                            {task.comments.length}
                        </Tag>
                    )}
                </Space>
            </div>

            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    borderTop: '1px solid #f3f4f6',
                    paddingTop: 10,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                }}
            >
                {!isAssignedToMe && (
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            borderTop: '1px solid #f3f4f6',
                            paddingTop: 10,
                            marginTop: 4,
                        }}
                    >
                        <Button
                            size="small"
                            type="primary"
                            ghost
                            icon={<UserAddOutlined />}
                            onClick={() => onAssignMe(task.id)}
                        >
                            Claim Task
                        </Button>
                    </div>
                )}

                {canManageVisibility && (task.visibleToUsers?.length ?? 0) > 0 && (
                    <Tooltip title={`Shared with ${task.visibleToUsers.length} user(s)`}>
                        <Tag
                            icon={<EyeOutlined />}
                            style={{ margin: 0, background: '#f3f4f6', border: 'none', color: '#4b5563' }}
                        >
                            {task.visibleToUsers.length}
                        </Tag>
                    </Tooltip>
                )}
            </div>
        </Card>
    );
}
