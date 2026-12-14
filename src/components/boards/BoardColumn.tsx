import { useEffect, useRef, useState } from 'react';
import { Button, Dropdown, Empty, Input, Space, Tag, Typography } from 'antd';
import {
    DeleteOutlined,
    EditOutlined,
    HolderOutlined,
    MoreOutlined,
    PlusOutlined,
} from '@ant-design/icons';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import { draggable, dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { attachClosestEdge, extractClosestEdge, type Edge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge';
import type { Board } from '../../types/board';
import type { Task } from '../../types/task';
import { DraggableTaskWrapper } from './DraggableTaskWrapper';
import { autoScrollForElements, autoScrollWindowForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element';
import { notify } from '../../utils/notify';
import { useBoardStore } from '../../store/useBoardStore';

const { Text } = Typography;

interface BoardColumnProps {
    board: Board;
    tasks: Task[];
    currentUserId: number;
    isAdmin: boolean;
    canManageVisibility: boolean;
    winnerTaskId: number | null;
    onClearWinner: () => void;
    onAddTaskToBoard: (boardId: number, title: string) => Promise<void>;
    onToggleTask: (id: number) => void;
    onAssignMe: (id: number) => void;
    onUnassign: (id: number) => Promise<void>;
    onOpenDetails: (task: Task) => void;
    onDeleteTask: (id: number) => void;
    onRenameBoard: (board: Board) => void;
    onDeleteBoard: (boardId: number) => Promise<void>;
    onMoveOrReorderTask: (taskId: number, targetBoardId: number, targetTaskId?: number, closestEdge?: 'top' | 'bottom' | null) => Promise<void>;
    onReorderBoards: (sourceId: number, targetId: number, edge: 'left' | 'right' | null) => Promise<void>;
}

export function BoardColumn({
    board,
    tasks,
    currentUserId,
    isAdmin,
    canManageVisibility,
    winnerTaskId,
    onClearWinner,
    onAddTaskToBoard,
    onToggleTask,
    onAssignMe,
    onUnassign,
    onOpenDetails,
    onDeleteTask,
    onRenameBoard,
    onDeleteBoard,
    onMoveOrReorderTask,
    onReorderBoards,
}: BoardColumnProps) {
    const columnRef = useRef<HTMLDivElement | null>(null);
    const dragHandleRef = useRef<HTMLDivElement | null>(null);

    const [isBoardDragging, setIsBoardDragging] = useState(false);
    const [isTaskOver, setIsTaskOver] = useState(false);
    const [closestBoardEdge, setClosestBoardEdge] = useState<Edge | null>(null);

    const [isAddingTask, setIsAddingTask] = useState(false);
    const [quickTitle, setQuickTitle] = useState('');
    const [creating, setCreating] = useState(false);
    
    const tasksListRef = useRef<HTMLDivElement | null>(null);

    const { boards } = useBoardStore();

    useEffect(() => {
        return autoScrollWindowForElements();
    }, []);

    useEffect(() => {
        const listEl = tasksListRef.current;
        if (!listEl) return;

        return autoScrollForElements({
            element: listEl,
        });
    }, []);

    useEffect(() => {
        const el = columnRef.current;
        const handle = dragHandleRef.current;
        if (!el || !handle) return;

        return combine(
            draggable({
                element: el,
                dragHandle: handle,
                getInitialData: () => ({
                    type: 'BOARD',
                    boardId: board.id,
                }),
                onDragStart: () => setIsBoardDragging(true),
                onDrop: () => setIsBoardDragging(false),
            }),
            dropTargetForElements({
                element: el,
                getData: ({ input, element }) => {
                    return attachClosestEdge(
                        { type: 'BOARD_TARGET', boardId: board.id },
                        { input, element, allowedEdges: ['left', 'right'] }
                    );
                },
                onDragEnter: ({ source, self }) => {
                    if (source.data.type === 'TASK' && source.data.sourceBoardId !== board.id) {
                        setIsTaskOver(true);
                    } else if (source.data.type === 'BOARD' && source.data.boardId !== board.id) {
                        setClosestBoardEdge(extractClosestEdge(self.data));
                    }
                },
                onDrag: ({ source, self }) => {
                    if (source.data.type === 'BOARD' && source.data.boardId !== board.id) {
                        setClosestBoardEdge(extractClosestEdge(self.data));
                    }
                },
                onDragLeave: () => {
                    setIsTaskOver(false);
                    setClosestBoardEdge(null);
                },
                onDrop: async ({ source, self, location }) => {
                    setIsTaskOver(false);
                    setClosestBoardEdge(null);

                    if (location.current.dropTargets[0]?.element !== el) {
                        return;
                    }

                    if (source.data.type === 'TASK') {
                        const taskId = source.data.taskId as number;
                        const sourceBoardId = source.data.sourceBoardId as number;
                        if (sourceBoardId !== board.id) {
                            await onMoveOrReorderTask(taskId, board.id);
                        }
                    } else if (source.data.type === 'BOARD') {
                        const sourceBoardId = source.data.boardId as number;
                        if (sourceBoardId !== board.id) {
                            const edge = extractClosestEdge(self.data);
                            await onReorderBoards(
                                sourceBoardId,
                                board.id,
                                edge === 'left' || edge === 'right' ? edge : null
                            );
                        }
                    }
                },
            })
        );
    }, [board.id, onMoveOrReorderTask, onReorderBoards]);

    const handleQuickCreate = async () => {
        if (!quickTitle.trim()) return;
        setCreating(true);
        try {
            await onAddTaskToBoard(board.id, quickTitle.trim());
            setQuickTitle('');
            setIsAddingTask(false);
            notify.success('Task added');
        } catch {
            notify.error('Failed to add task');
        } finally {
            setCreating(false);
        }
    };

    const canDeleteOrEdit = isAdmin || board.creator?.id === currentUserId;

    return (
        <div
            ref={columnRef}
            style={{
                position: 'relative',
                width: 340,
                minWidth: 340,
                background: isTaskOver ? '#ecfdf5' : '#ebedf2',
                border: isTaskOver ? '2px dashed #28a745' : '1px solid #e2e8f0',
                borderRadius: 16,
                padding: '14px',
                display: 'flex',
                flexDirection: 'column',
                minHeight: '320px',
                maxHeight: 'calc(100vh - 375px)',
                opacity: isBoardDragging ? 0.45 : 1,
                transition: 'background 0.15s ease, border-color 0.15s ease',
            }}
        >
            {closestBoardEdge === 'left' && (
                <div
                    style={{
                        position: 'absolute',
                        left: -8,
                        top: 8,
                        bottom: 8,
                        width: 4,
                        borderRadius: 4,
                        background: '#28a745',
                        zIndex: 20,
                    }}
                />
            )}
            {closestBoardEdge === 'right' && (
                <div
                    style={{
                        position: 'absolute',
                        right: -8,
                        top: 8,
                        bottom: 8,
                        width: 4,
                        borderRadius: 4,
                        background: '#28a745',
                        zIndex: 20,
                    }}
                />
            )}

            <div
                ref={dragHandleRef}
                style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 12,
                    cursor: 'grab',
                    padding: '2px 4px',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                    <HolderOutlined style={{ color: '#94a3b8', fontSize: 15 }} />
                    <Text strong style={{ fontSize: 15, color: '#1e293b' }} ellipsis={{ tooltip: board.name }}>
                        {board.name}
                    </Text>
                    <Tag style={{ margin: 0, borderRadius: 99, fontWeight: 600 }}>{tasks.length}</Tag>
                </div>

                <Space size={4}>
                    <Button
                        type="text"
                        size="small"
                        icon={<PlusOutlined />}
                        onClick={() => setIsAddingTask((prev) => !prev)}
                        title="Add task to this board"
                    />
                    {canDeleteOrEdit && (
                        <Dropdown
                            trigger={['click']}
                            menu={{
                                items: [
                                    {
                                        key: 'rename',
                                        icon: <EditOutlined />,
                                        label: 'Rename board',
                                        onClick: () => onRenameBoard(board),
                                    },
                                    {
                                        key: 'delete',
                                        icon: <DeleteOutlined />,
                                        danger: true,
                                        label: 'Delete board',
                                        onClick: async () => {
                                            try {
                                                await onDeleteBoard(board.id);
                                                notify.success('Board deleted');
                                            } catch {
                                                notify.error('Failed to delete board');
                                            }
                                        },
                                    },
                                ],
                            }}
                        >
                            <Button type="text" size="small" icon={<MoreOutlined />} />
                        </Dropdown>
                    )}
                </Space>
            </div>

            {board.description && (
                <Text type="secondary" style={{ fontSize: 12, marginBottom: 10, paddingLeft: 4 }}>
                    {board.description}
                </Text>
            )}

            {isAddingTask && (
                <div style={{ marginBottom: 12, background: '#fff', padding: 10, borderRadius: 12 }}>
                    <Input
                        autoFocus
                        maxLength={1000}
                        placeholder="Task title..."
                        value={quickTitle}
                        onChange={(e) => setQuickTitle(e.target.value)}
                        onPressEnter={handleQuickCreate}
                        style={{ marginBottom: 8 }}
                    />
                    <Space>
                        <Button type="primary" size="small" loading={creating} onClick={handleQuickCreate}>
                            Add
                        </Button>
                        <Button size="small" onClick={() => setIsAddingTask(false)}>
                            Cancel
                        </Button>
                    </Space>
                </div>
            )}

            <div
                ref={tasksListRef}
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                    overflowY: 'auto',
                    paddingRight: 2,
                    flex: 1,
                }}
            >
                {tasks.length === 0 ? (
                    <div
                        style={{
                            padding: '28px 12px',
                            textAlign: 'center',
                            border: '1px dashed #cbd5e1',
                            borderRadius: 12,
                            background: 'rgba(255,255,255,0.5)',
                        }}
                    >
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Drop tasks here or click +" />
                    </div>
                ) : (
                    tasks.map((task) => (
                        <DraggableTaskWrapper
                            key={task.id}
                            task={task}
                            boards={boards}
                            currentUserId={currentUserId}
                            isAdmin={isAdmin}
                            canManageVisibility={canManageVisibility}
                            isHighlighted={winnerTaskId === task.id}
                            onToggle={(id) => {
                                if (winnerTaskId === id) onClearWinner();
                                onToggleTask(id);
                            }}
                            onAssignMe={onAssignMe}
                            onUnassign={onUnassign}
                            onMoveToBoard={(taskId, targetBoardId) => onMoveOrReorderTask(taskId, targetBoardId)}
                            onDelete={onDeleteTask}
                            onMoveOrReorderTask={onMoveOrReorderTask}
                            onOpenDetails={onOpenDetails}
                        />
                    ))
                )}
            </div>
        </div>
    );
}
