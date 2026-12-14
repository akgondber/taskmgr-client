import { useState } from 'react';
import { Button, Card, Checkbox, Col, DatePicker, Dropdown, Input, Row, Select, Space, Tooltip, type MenuProps } from 'antd';
import { DownOutlined, MoreOutlined, PlusOutlined, ThunderboltOutlined, UpOutlined } from '@ant-design/icons';
import { Dayjs } from 'dayjs';
import type { Board } from '../../types/board';
import type { TaskPriority } from '../../types/task';
import { PRIORITY_OPTIONS } from '../../utils/priorityConfig';
import { notify } from '../../utils/notify';

interface CreateTaskFormProps {
    boards: Board[];
    onCreateTask: (boardId: number, title: string, assignToMe: boolean, dueDate?: string | null) => Promise<void>;
    onOpenRandomDeck: () => void;
    onOpenCreateBoard: () => void;
}

const COLLAPSED_STORAGE_KEY = 'taskmgr_create_form_collapsed';

export function CreateTaskForm({
    boards,
    onCreateTask,
    onOpenRandomDeck,
    onOpenCreateBoard
}: CreateTaskFormProps) {
    const [collapsed, setCollapsed] = useState<boolean>(() => {
        return localStorage.getItem(COLLAPSED_STORAGE_KEY) === 'true';
    });
    const [selectedBoardId, setSelectedBoardId] = useState<number | undefined>(boards[0]?.id);
    const [title, setTitle] = useState('');
    const [assignToMe, setAssignToMe] = useState(true);
    const [dueDate, setDueDate] = useState<Dayjs | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
    const actualBoardId = selectedBoardId && boards.some((b) => b.id === selectedBoardId)
            ? selectedBoardId
            : boards[0]?.id;
    const toggleCollapsed = () => {
        setCollapsed((prev) => {
            const next = !prev;
            localStorage.setItem(COLLAPSED_STORAGE_KEY, String(next));
            return next;
        });
    };
    const extraMenuItems: MenuProps['items'] = [
        {
            key: 'new-board',
            icon: <PlusOutlined />,
            label: 'New Board',
            onClick: onOpenCreateBoard,
        },
        {
            key: 'pick-task',
            icon: <ThunderboltOutlined />,
            label: 'Pick a Random Task',
            onClick: onOpenRandomDeck,
        },
    ];

    const handleSubmit = async () => {
        if (!title.trim() || !actualBoardId) return;
        setSubmitting(true);
        try {
            const isDueDate = dueDate ? dueDate.toISOString() : null;
            await onCreateTask(actualBoardId, title.trim(), assignToMe, isDueDate);
            setTitle('');
            setDueDate(null);
            notify.success('Task created');
        } catch {
            notify.error('Failed to create task');
        } finally {
            setSubmitting(false);
        }
    };

    if (collapsed) {
        return (
            <Card
                size="small"
                style={{ marginBottom: 16, borderRadius: 12 }}
                styles={{
                    body: {
                        padding: '8px 16px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }
                }}
            >
                <Space>
                    <Button
                        type="primary"
                        size="small"
                        icon={<PlusOutlined />}
                        onClick={toggleCollapsed}
                    >
                        New Task
                    </Button>
                    <Dropdown menu={{ items: extraMenuItems }} trigger={['click']} placement="bottomLeft">
                        <Button size="small" icon={<MoreOutlined />} aria-label="More actions" />
                    </Dropdown>
                </Space>

                <Tooltip title="Expand task creation panel">
                    <Button
                        type="text"
                        size="small"
                        icon={<DownOutlined />}
                        onClick={toggleCollapsed}
                    />
                </Tooltip>
            </Card>
        );
    }

    return (
        <Card style={{ marginBottom: 24, borderRadius: 14, position: 'relative' }}>
            <Tooltip title="Collapse panel">
                <Button
                    type="text"
                    size="small"
                    icon={<UpOutlined />}
                    onClick={toggleCollapsed}
                    style={{ position: 'absolute', top: 10, right: 10, zIndex: 1 }}
                />
            </Tooltip>

            <Row gutter={[12, 12]} align="middle">
                <Col xs={24} sm={16} md={17}>
                    <Space.Compact style={{ width: '100%' }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <Select
                                size="large"
                                style={{ width: 170 }}
                                placeholder="Select board"
                                value={actualBoardId}
                                onChange={setSelectedBoardId}
                                options={boards.map((b) => ({ label: b.name, value: b.id }))}
                            />
                            <Input
                                size="large"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                onPressEnter={handleSubmit}
                                placeholder="What needs to be done?"
                            />
                            <Button
                                type="primary"
                                size="large"
                                icon={<PlusOutlined />}
                                loading={submitting}
                                onClick={handleSubmit}
                            >
                                Add Task
                            </Button>
                            {extraMenuItems.length > 0 && (
                                <Dropdown menu={{ items: extraMenuItems }} trigger={['click']} placement="bottomRight">
                                    <Button icon={<MoreOutlined />} aria-label="More actions" />
                                </Dropdown>
                            )}
                        </div>
                    </Space.Compact>
                </Col>
            </Row>

            <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 16 }}>
                <Checkbox checked={assignToMe} onChange={(e) => setAssignToMe(e.target.checked)}>
                    Assign to me immediately
                </Checkbox>

                <DatePicker
                    showTime={{ format: 'HH:mm' }}
                    format="DD MMM YYYY, HH:mm"
                    placeholder="Optional due date"
                    value={dueDate}
                    onChange={(date) => setDueDate(date)}
                    size="small"
                />
                <Select size="small" style={{ width: 120 }} value={priority} onChange={setPriority} options={PRIORITY_OPTIONS} />
            </div>
        </Card>
    );
}
