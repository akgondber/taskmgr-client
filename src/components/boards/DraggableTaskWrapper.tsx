import { useEffect, useRef, useState } from 'react';
import { draggable, dropTargetForElements } from '@atlaskit/pragmatic-drag-and-drop/element/adapter';
import { TaskCard } from '../tasks/TaskCard';
import type { Task } from '../../types/task';
import { attachClosestEdge, extractClosestEdge, type Edge } from '@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/combine';
import type { Board } from '../../types/board';

interface DraggableTaskWrapperProps {
    task: Task;
    boards: Board[];
    currentUserId: number;
    isAdmin: boolean;
    canManageVisibility: boolean;
    isHighlighted: boolean;
    onToggle: (id: number) => void;
    onAssignMe: (id: number) => void;
    onUnassign: (id: number) => void;
    onOpenDetails: (task: Task) => void;
    onDelete: (id: number) => void;
    onMoveToBoard: (taskId: number, targetBoardId: number) => void;
    onMoveOrReorderTask: (
        taskId: number,
        targetBoardId: number,
        targetTaskId?: number,
        closestEdge?: 'top' | 'bottom' | null
    ) => Promise<void>;
}

export function DraggableTaskWrapper(props: DraggableTaskWrapperProps) {
    const ref = useRef<HTMLDivElement | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [closestEdge, setClosestEdge] = useState<Edge | null>(null);
    const { task, onMoveOrReorderTask } = props;

    useEffect(() => {
        const el = ref.current;
        if (!el) return;

        return combine(
            draggable({
                element: el,
                getInitialData: () => ({
                    type: 'TASK',
                    taskId: task.id,
                    sourceBoardId: task.boardId,
                }),
                onDragStart: () => setIsDragging(true),
                onDrop: () => setIsDragging(false),
            }),
            dropTargetForElements({
                element: el,
                canDrop: ({ source }) => source.data.type === 'TASK' && source.data.taskId !== task.id,
                getData: ({ input, element }) => {
                    return attachClosestEdge(
                        {
                            type: 'TASK_TARGET',
                            taskId: task.id,
                            boardId: task.boardId,
                        },
                        { input, element, allowedEdges: ['top', 'bottom'] }
                    );
                },
                onDragEnter: ({ self }) => setClosestEdge(extractClosestEdge(self.data)),
                onDrag: ({ self }) => setClosestEdge(extractClosestEdge(self.data)),
                onDragLeave: () => setClosestEdge(null),
                onDrop: async ({ source, self }) => {
                    const edge = extractClosestEdge(self.data);
                    setClosestEdge(null);

                    const draggedTaskId = source.data.taskId as number;
                    await onMoveOrReorderTask(
                        draggedTaskId,
                        task.boardId,
                        task.id,
                        edge === 'top' || edge === 'bottom' ? edge : null
                    );
                },
            })
        );
    }, [task.id, task.boardId, onMoveOrReorderTask]);

    return (
        <div
            ref={ref}
            style={{
                position: 'relative',
                opacity: isDragging ? 0.45 : 1,
                cursor: 'grab',
                transition: 'opacity 0.15s ease',
            }}
        >
            {closestEdge === 'top' && (
                <div
                    style={{
                        position: 'absolute',
                        top: -6,
                        left: 4,
                        right: 4,
                        height: 3,
                        borderRadius: 3,
                        background: '#28a745',
                        zIndex: 15,
                    }}
                />
            )}
            <TaskCard {...props} />
            {closestEdge === 'bottom' && (
                <div
                    style={{
                        position: 'absolute',
                        bottom: -6,
                        left: 4,
                        right: 4,
                        height: 3,
                        borderRadius: 3,
                        background: '#28a745',
                        zIndex: 15,
                    }}
                />
            )}
        </div>
    );
}
