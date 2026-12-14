import { useState } from 'react';
import {
    Avatar,
    Button,
    Checkbox,
    Col,
    DatePicker,
    Divider,
    Input,
    Modal,
    Progress,
    Row,
    Select,
    Space,
    Tag,
    Typography,
} from 'antd';
import {
    AlignLeftOutlined,
    CheckSquareOutlined,
    ClockCircleOutlined,
    DeleteOutlined,
    EyeOutlined,
    FlagOutlined,
    MessageOutlined,
    PlusOutlined,
    SendOutlined,
    TagOutlined,
    UserAddOutlined,
    UserDeleteOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import type { Task, TaskPriority } from '../../types/task';
import type { AppUser, Role } from '../../types/auth';
import { notify } from '../../utils/notify';
import { PRIORITY_CONFIG, PRIORITY_OPTIONS } from '../../utils/priorityConfig';
import { useTagStore } from '../../store/useTagStore';

const { Title, Text } = Typography;

interface TaskDetailModalProps {
    task: Task | null;
    boardName?: string;
    currentUserId: number;
    isAdmin: boolean;
    canManageVisibility: boolean;
    onClose: () => void;
    onUpdateDetails: (
        id: number,
        payload: { title?: string; description?: string; dueDate?: string | null; completed?: boolean, clearDueDate?: boolean, priority?: TaskPriority }
    ) => Promise<void>;
    onAddSubtask: (taskId: number, title: string) => Promise<void>;
    onToggleSubtask: (taskId: number, subtaskId: number) => Promise<void>;
    onDeleteSubtask: (taskId: number, subtaskId: number) => Promise<void>;
    onAssignMe: (id: number) => Promise<void>;
    onUnassign: (id: number) => Promise<void>;
    onDeleteTask: (id: number) => Promise<void>;
    userRole: Role;
    orgUsers: AppUser[];
    onAssignUser: (taskId: number, userId: number | null) => Promise<void>;
    onAddComment: (taskId: number, text: string) => Promise<void>;
    onDeleteComment: (taskId: number, commentId: number) => Promise<void>;
    onUpdateTags: (taskId: number, tagNames: string[]) => Promise<void>;
    onUpdateVisibility: (taskId: number, userIds: number[]) => Promise<void>;
}

export function TaskDetailModal({
    task,
    boardName,
    currentUserId,
    isAdmin,
    canManageVisibility,
    onClose,
    onUpdateDetails,
    onAddSubtask,
    onToggleSubtask,
    onDeleteSubtask,
    onAssignMe,
    onUnassign,
    onDeleteTask,
    userRole,
    orgUsers,
    onAssignUser,
    onAddComment,
    onDeleteComment,
    onUpdateTags,
    onUpdateVisibility,
}: TaskDetailModalProps) {
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [titleDraft, setTitleDraft] = useState(task?.title || '');
    const [descDraft, setDescDraft] = useState(task?.description || '');
    const [isEditingDesc, setIsEditingDesc] = useState(false);
    const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
    const [saving, setSaving] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [sendingComment, setSendingComment] = useState(false);
    const [savingTags, setSavingTags] = useState(false);
    const [savingVisibility, setSavingVisibility] = useState(false);

    const orgTags = useTagStore((s) => s.tags);
    const availableUsers = orgUsers.filter((u) => u.id !== task?.creator.id);

    if (!task) return null;

    const subtasks = task.subtasks || [];
    const completedCount = subtasks.filter((s) => s.completed).length;
    const progressPercent = subtasks.length > 0 ? Math.round((completedCount / subtasks.length) * 100) : 0;

    const handleSaveTitle = async () => {
        const trimmed = titleDraft.trim();
        setIsEditingTitle(false);
        if (!trimmed || trimmed === task.title) {
            setTitleDraft(task.title);
            return;
        }
        await onUpdateDetails(task.id, { title: trimmed });
        notify.success('Title updated');
    };

    const handleSaveDescription = async () => {
        setSaving(true);
        try {
            await onUpdateDetails(task.id, { description: descDraft.trim() });
            setIsEditingDesc(false);
            notify.success('Description saved');
        } finally {
            setSaving(false);
        }
    };

    const handleCreateSubtask = async () => {
        if (!newSubtaskTitle.trim()) return;
        await onAddSubtask(task.id, newSubtaskTitle.trim());
        setNewSubtaskTitle('');
    };

    const handleSendComment = async () => {
        if (!commentText.trim() || !task) return;
        setSendingComment(true);
        try {
            await onAddComment(task.id, commentText.trim());
            setCommentText('');
        } finally {
            setSendingComment(false);
        }
    };

    const canDelete = isAdmin || task.creator.id === currentUserId;
    const canAssignOthers = userRole === 'ADMIN' || userRole === 'MANAGER';
    const canEditTags =
        isAdmin ||
        userRole === 'MANAGER' ||
        task.creator?.id === currentUserId ||
        task.assignee?.id === currentUserId;

    return (
        <Modal
            open={Boolean(task)}
            onCancel={onClose}
            footer={null}
            width={840}
            centered
            destroyOnClose
        >
            <div style={{ marginBottom: 20, paddingRight: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <Checkbox
                        checked={task.completed}
                        onChange={() => onUpdateDetails(task.id, { completed: !task.completed })}
                    />
                    {isEditingTitle ? (
                        <Input
                            autoFocus
                            maxLength={1000}
                            value={titleDraft}
                            onChange={(e) => setTitleDraft(e.target.value)}
                            onBlur={handleSaveTitle}
                            onPressEnter={handleSaveTitle}
                            style={{ fontSize: 18, fontWeight: 600 }}
                        />
                    ) : (
                        <Title
                            level={4}
                            onClick={() => setIsEditingTitle(true)}
                            style={{
                                margin: 0,
                                cursor: 'pointer',
                                textDecoration: task.completed ? 'line-through' : 'none',
                                color: task.completed ? '#94a3b8' : '#1e293b',
                            }}
                        >
                            {task.title}
                        </Title>
                    )}
                </div>

                {boardName && (
                    <Text type="secondary" style={{ fontSize: 13, marginLeft: 26 }}>
                        in board <Tag style={{ marginLeft: 4 }}>{boardName}</Tag>
                    </Text>
                )}
            </div>

            <Row gutter={24}>
                <Col xs={24} md={16}>
                    <div style={{ marginBottom: 24 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                            <AlignLeftOutlined style={{ color: '#475569' }} />
                            <Text strong style={{ fontSize: 15 }}>Description</Text>
                        </div>

                        {isEditingDesc ? (
                            <div>
                                <Input.TextArea
                                    autoFocus
                                    rows={4}
                                    value={descDraft}
                                    onChange={(e) => setDescDraft(e.target.value)}
                                    placeholder="Add a more detailed description..."
                                    style={{ marginBottom: 8 }}
                                />
                                <Space>
                                    <Button type="primary" size="small" loading={saving} onClick={handleSaveDescription}>
                                        Save
                                    </Button>
                                    <Button
                                        size="small"
                                        onClick={() => {
                                            setDescDraft(task.description || '');
                                            setIsEditingDesc(false);
                                        }}
                                    >
                                        Cancel
                                    </Button>
                                </Space>
                            </div>
                        ) : (
                            <div
                                onClick={() => setIsEditingDesc(true)}
                                style={{
                                    padding: '10px 12px',
                                    borderRadius: 10,
                                    background: task.description ? '#f8fafc' : '#f1f5f9',
                                    border: '1px solid #e2e8f0',
                                    cursor: 'pointer',
                                    minHeight: 68,
                                    whiteSpace: 'pre-wrap',
                                    color: task.description ? '#1e293b' : '#64748b',
                                }}
                            >
                                {task.description || 'Add a more detailed description...'}
                            </div>
                        )}
                    </div>

                    <div style={{ marginBottom: 24 }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                            <Space>
                                <CheckSquareOutlined style={{ color: '#475569' }} />
                                <Text strong style={{ fontSize: 15 }}>Checklist</Text>
                            </Space>
                            {subtasks.length > 0 && (
                                <Text type="secondary" style={{ fontSize: 12 }}>
                                    {completedCount}/{subtasks.length}
                                </Text>
                            )}
                        </div>

                        {subtasks.length > 0 && (
                            <Progress
                                percent={progressPercent}
                                size="small"
                                strokeColor="#28a745"
                                style={{ marginBottom: 12 }}
                            />
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
                            {subtasks.map((sub) => (
                                <div
                                    key={sub.id}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '6px 10px',
                                        borderRadius: 8,
                                        background: '#f8fafc',
                                    }}
                                >
                                    <Checkbox
                                        checked={sub.completed}
                                        onChange={() => onToggleSubtask(task.id, sub.id)}
                                        style={{
                                            textDecoration: sub.completed ? 'line-through' : 'none',
                                            color: sub.completed ? '#94a3b8' : 'inherit',
                                        }}
                                    >
                                        {sub.title}
                                    </Checkbox>
                                    <Button
                                        type="text"
                                        size="small"
                                        danger
                                        icon={<DeleteOutlined />}
                                        onClick={() => onDeleteSubtask(task.id, sub.id)}
                                    />
                                </div>
                            ))}
                        </div>

                        <Space.Compact style={{ width: '100%' }}>
                            <Input
                                placeholder="Add a subtask..."
                                value={newSubtaskTitle}
                                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                                onPressEnter={handleCreateSubtask}
                            />
                            <Button icon={<PlusOutlined />} onClick={handleCreateSubtask}>
                                Add
                            </Button>
                        </Space.Compact>
                    </div>
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                            <MessageOutlined style={{ color: '#475569' }} />
                            <Text strong style={{ fontSize: 15 }}>
                                Comments ({task.comments?.length || 0})
                            </Text>
                        </div>

                        <div style={{ marginBottom: 16 }}>
                            <Input.TextArea
                                autoSize={{ minRows: 3, maxRows: 8 }}
                                value={commentText}
                                onChange={(e) => setCommentText(e.target.value)}
                                placeholder="Write a comment... (Ctrl + Enter to send)"
                                onKeyDown={(e) => {
                                    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                                        e.preventDefault();
                                        handleSendComment();
                                    }
                                }}
                                style={{ marginBottom: 8, borderRadius: 10, padding: '10px 12px' }}
                            />
                            <Button
                                type="primary"
                                size="small"
                                icon={<SendOutlined />}
                                loading={sendingComment}
                                disabled={!commentText.trim()}
                                onClick={handleSendComment}
                            >
                                Send
                            </Button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 240, overflowY: 'auto' }}>
                            {(task.comments || []).map((c) => {
                                const canDeleteComment = isAdmin || c.author.id === currentUserId;
                                return (
                                    <div
                                        key={c.id}
                                        style={{
                                            display: 'flex',
                                            gap: 10,
                                            padding: '10px 12px',
                                            borderRadius: 10,
                                            background: '#f8fafc',
                                            border: '1px solid #e2e8f0',
                                        }}
                                    >
                                        <Avatar size={30} style={{ backgroundColor: '#28a745', flexShrink: 0 }}>
                                            {c.author.username[0]?.toUpperCase()}
                                        </Avatar>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                                                <Space size={8}>
                                                    <Text strong style={{ fontSize: 13 }}>{c.author.username}</Text>
                                                    <Text type="secondary" style={{ fontSize: 11 }}>
                                                        {dayjs(c.createdAt).format('DD MMM, HH:mm')}
                                                    </Text>
                                                </Space>
                                                {canDeleteComment && (
                                                    <Button
                                                        type="text"
                                                        size="small"
                                                        danger
                                                        icon={<DeleteOutlined />}
                                                        onClick={() => onDeleteComment(task.id, c.id)}
                                                    />
                                                )}
                                            </div>
                                            <div style={{ whiteSpace: 'pre-wrap', fontSize: 13, color: '#1e293b' }}>
                                                {c.text}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </Col>

                <Col xs={24} md={8}>
                    <Text type="secondary" style={{ fontSize: 12, fontWeight: 600, display: 'block', marginBottom: 8 }}>
                        ACTIONS
                    </Text>
                    <Space direction="vertical" style={{ width: '100%' }} size={8}>
                        <div>
                            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>
                                <FlagOutlined /> Priority
                            </Text>
                            <Select
                                style={{ width: '100%' }}
                                value={task.priority || 'MEDIUM'}
                                onChange={async (val) => {
                                    await onUpdateDetails(task.id, { priority: val });
                                    notify.success('Priority updated', `Set to ${PRIORITY_CONFIG[val].label}`);
                                }}
                                options={PRIORITY_OPTIONS.map((opt) => ({
                                    value: opt.value,
                                    label: (
                                        <Tag color={PRIORITY_CONFIG[opt.value].tagColor} style={{ margin: 0 }}>
                                            {opt.label}
                                        </Tag>
                                    ),
                                }))}
                            />
                        </div>
                        <div>
                            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>
                                <TagOutlined />
                            </Text>
                            <Select
                                mode="tags"
                                disabled={!canEditTags}
                                style={{ width: '100%' }}
                                placeholder="Add or create tags..."
                                loading={savingTags}
                                tokenSeparators={['.']}
                                value={(task.tags || []).map((t) => t.name)}
                                onChange={async (selectedNames: string[]) => {
                                    setSavingTags(true);
                                    try {
                                        await onUpdateTags(task.id, selectedNames);
                                    } catch {
                                        notify.error('Failed to update tags');
                                    } finally {
                                        setSavingTags(false);
                                    }
                                }}
                                tagRender={(props) => {
                                    const { label, closable, onClose } = props;
                                    const matchedTag = orgTags.find(
                                        (t) => t.name.toLowerCase() === String(label).toLowerCase()
                                    );
                                    return (
                                        <Tag
                                            color={matchedTag?.color || 'blue'}
                                            closable={closable}
                                            onClose={onClose}
                                            style={{ marginInlineEnd: 4 }}
                                        >
                                            {label}
                                        </Tag>
                                    );
                                }}
                                options={orgTags.map((t) => ({
                                    value: t.name,
                                    label: (
                                        <Tag color={t.color} style={{ margin: 0 }}>
                                            {t.name}
                                        </Tag>
                                    )
                                }))}
                            />
                        </div>
                        <div>
                            <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>
                                <ClockCircleOutlined /> Due Date
                            </Text>
                            <DatePicker
                                style={{ width: '100%' }}
                                showTime={{ format: 'HH:mm' }}
                                format="DD MMM YYYY, HH:mm"
                                value={task.dueDate ? dayjs(task.dueDate) : null}
                                onChange={(date) =>
                                    onUpdateDetails(task.id, date ?
                                        { dueDate: date.toISOString(), clearDueDate: false }
                                        : { dueDate: null, clearDueDate: true }
                                    )
                                }
                            />
                        </div>
                        {canAssignOthers ? (
                            <div>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>
                                    <UserAddOutlined /> Assignee
                                </Text>
                                <Select
                                    allowClear
                                    showSearch
                                    optionFilterProp="label"
                                    style={{ width: '100%' }}
                                    placeholder="Unassigned"
                                    value={task.assignee?.id ?? undefined}
                                    onChange={async (selectedUserId) => {
                                        await onAssignUser(task.id, selectedUserId ?? null);
                                        notify.success(
                                            selectedUserId ? 'Assignee updated' : 'Assignee removed',
                                            selectedUserId
                                                ? `Task assigned to ${orgUsers.find((u) => u.id === selectedUserId)?.username}`
                                                : 'Task is now unassigned',
                                        );
                                    }}
                                    options={orgUsers.map((u) => ({
                                        value: u.id,
                                        label: `${u.username} (${u.role.toLowerCase()})`
                                    }))}
                                />
                            </div>
                        ) :
                        !task.assignee ? (
                            <Button block icon={<UserAddOutlined />} onClick={() => onAssignMe(task.id)}>
                                Assign to me
                            </Button>
                        ) : (
                            <div style={{ padding: '6px 10px', background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block' }}>Assignee</Text>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text strong>{task.assignee.username}</Text>
                                    {(isAdmin || task.assignee.id === currentUserId) && (
                                        <Button
                                            type="text"
                                            size="small"
                                            danger
                                            icon={<UserDeleteOutlined />}
                                            onClick={() => onUnassign(task.id)}
                                        />
                                    )}
                                </div>
                            </div>
                        )}
                        {canManageVisibility && (
                            <div>
                                <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 4 }}>
                                    <EyeOutlined /> Visible to
                                </Text>
                                <Select
                                    mode="multiple"
                                    style={{ width: '100%' }}
                                    placeholder="Select members..."
                                    loading={savingVisibility}
                                    optionFilterProp="label"
                                    value={(task.visibleToUsers || []).map((u) => u.id)}
                                    onChange={async (userIds: number[]) => {
                                        setSavingVisibility(true);
                                        try {
                                            await onUpdateVisibility(task.id, userIds);
                                        } catch {
                                            notify.error('Failed to update task access');
                                        } finally {
                                            setSavingVisibility(false);
                                        }
                                    }}
                                    options={availableUsers.map((u) => ({
                                        value: u.id,
                                        label: u.username,
                                    }))}
                                />
                            </div>
                        )}

                        <Divider style={{ margin: '8px 0' }} />

                        {canDelete && (
                            <Button
                                block
                                danger
                                icon={<DeleteOutlined />}
                                onClick={async () => {
                                    await onDeleteTask(task.id);
                                    onClose();
                                }}
                            >
                                Delete task
                            </Button>
                        )}
                    </Space>
                </Col>
            </Row>
        </Modal>
    );
}
