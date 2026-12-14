import { useCallback, useEffect, useRef, useState } from 'react';
import { Button, Card, ConfigProvider, Empty, Layout, message, Modal, Spin } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { autoScrollForElements } from '@atlaskit/pragmatic-drag-and-drop-auto-scroll/element';
import { useAuthStore } from './store/useAuthStore';
import { useTaskStore } from './store/useTaskStore';
import { useOrgStore } from './store/useOrgStore';
import { AuthForm } from './components/auth/AuthForm';
import { AppHeader } from './components/layout/AppHeader';
import { CreateTaskForm } from './components/tasks/CreateTaskForm';
import { RandomTaskWheelModal } from './components/tasks/RandomTaskDeckModal';
import { TeamManagementTab } from './components/team/TeamManagementTab';
import type { Task } from './types/task';
import { TaskFilterBar } from './components/tasks/TaskFilterBar';
import { useBoardStore } from './store/useBoardStore';
import type { Board } from './types/board';
import { BoardColumn } from './components/boards/BoardColumn';
import { BoardModal } from './components/boards/BoardModal';
import { TaskDetailModal } from './components/tasks/TaskDetailModal';
import { useWorkspaceStore } from './store/useWorkspaceStore';
import { WorkspaceModal } from './components/workspaces/WorkspaceModal';
import { useDragToScroll } from './hooks/useDragScroll';
import type { Workspace } from './types/workspace';
import { useTagStore } from './store/useTagStore';

const { Content } = Layout;

function App() {
    const [selectedTaskId, setSelectedTaskId] = useState<number | null>(null);
    const [isDeckOpen, setIsDeckOpen] = useState(false);
    const [winnerTaskId, setWinnerTaskId] = useState<number | null>(null);
    const [deckTasks, setDeckTasks] = useState<Task[]>([]);

    const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
    const [isBoardModalOpen, setIsBoardModalOpen] = useState(false);
    const [editingBoard, setEditingBoard] = useState<Board | null>(null);
    const [editingWorkspace, setEditingWorkspace] = useState<Workspace | null>(null);
    const [isTeamModalOpen, setIsTeamModalOpen] = useState(false);

    const boardsContainerRef = useRef<HTMLDivElement | null>(null);

    const { user, isCheckingAuth, checkAuth, logout, clearAuth } = useAuthStore();
    const {
        activeWorkspaceId,
        fetchWorkspaces,
        createWorkspace,
        updateWorkspace,
        resetWorkspaces,
    } = useWorkspaceStore();
    const { fetchTags, resetTags } = useTagStore();
    const {
        tasks,
        isLoading,
        fetchTasks,
        fetchActivePool,
        filters,
        setFilters,
        resetFilters,
        addTask,
        updateTaskDetails,
        addSubtask,
        toggleSubtask,
        deleteSubtask,
        toggleTask,
        assignMe,
        assignUser,
        unassignTask,
        updateVisibility,
        deleteTask,
        moveOrReorderTask,
        addComment,
        deleteComment,
        updateTaskTags,
    } = useTaskStore();
    const {
        boards,
        isLoadingBoards,
        fetchBoards,
        createBoard,
        updateBoard,
        deleteBoard,
        reorderBoards,
    } = useBoardStore();
    const { orgUsers, isLoadingUsers, fetchOrgUsers, updateUserPermissions } = useOrgStore();
    const resetUiState = useCallback(() => {
        setIsDeckOpen(false);
        setIsBoardModalOpen(false);
        setEditingBoard(null);
        setIsWorkspaceModalOpen(false);
        setEditingWorkspace(null);
        setSelectedTaskId(null);
        setIsTeamModalOpen(false);
        setWinnerTaskId(null);
        resetTags();
        resetFilters();
    }, [resetTags, resetFilters]);

    useEffect(() => {
        const handleUnauthorized = () => {
            clearAuth();
            resetWorkspaces();
            resetUiState();
        };

        window.addEventListener('auth:unauthorized', handleUnauthorized);
        return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
    }, [clearAuth, resetWorkspaces, resetUiState]);

    useEffect(() => {
        checkAuth();
    }, [checkAuth]);

    useEffect(() => {
        if (user) {
            fetchWorkspaces();
            fetchTags();
            fetchOrgUsers();
        }
    }, [user, fetchWorkspaces, fetchTags, fetchOrgUsers]);

    useEffect(() => {
        if (user && activeWorkspaceId) {
            fetchBoards(activeWorkspaceId);
            fetchTasks(1, 200);
        }
    }, [user, activeWorkspaceId, fetchBoards, fetchTasks]);

    useEffect(() => {
        const el = boardsContainerRef.current;
        if (!el) return;

        return autoScrollForElements({
            element: el,
        });
    }, [boards.length, isLoading, isLoadingBoards]);

    useEffect(() => {
        const el = boardsContainerRef.current;
        if (!el) return;

        const handleWheel = (e: WheelEvent) => {
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
                return;
            }

            let target = e.target as HTMLElement | null;
            while (target && target !== el) {
                if (target.scrollHeight > target.clientHeight) {
                    const style = window.getComputedStyle(target);
                    const overflowY = style.overflowY;
                    if (overflowY === 'auto' || overflowY === 'scroll') {
                        return;
                    }
                }
                target = target.parentElement;
            }

            const isScrollingDown = e.deltaY > 0;
            const isScrollingUp = e.deltaY < 0;
            const canWindowScrollDown = window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 1;
            const canWindowScrollUp = window.scrollY > 0;

            if ((isScrollingDown && canWindowScrollDown) || (isScrollingUp && canWindowScrollUp)) {
                return;
            }

            if (e.deltaY !== 0) {
                e.preventDefault();
                el.scrollLeft += e.deltaY;
            }
        };

        el.addEventListener('wheel', handleWheel, { passive: false });
        return () => el.removeEventListener('wheel', handleWheel);
    }, [boards.length, isLoading, isLoadingBoards]);

    useDragToScroll(boardsContainerRef, [boards.length, isLoading, isLoadingBoards]);

    const handleOpenDeck = async () => {
        if (!activeWorkspaceId) return;
        const pool = await fetchActivePool(activeWorkspaceId!);
        if (pool.length === 0) {
            message.info('No active tasks available to draw!');
            return;
        }
    setDeckTasks(pool);
        setIsDeckOpen(true);
    };

    const handleOpenCreateBoard = () => {
        setEditingBoard(null);
        setIsBoardModalOpen(true);
    };

    const handleOpenRenameBoard = (board: Board) => {
        setEditingBoard(board);
        setIsBoardModalOpen(true);
    };

    if (isCheckingAuth) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20vh' }}>
                <Spin size="large" />
            </div>
        );
    }

    const canManageVis =
        user?.role === 'ADMIN' ||
        (user?.role === 'MANAGER' && user?.canManageEmployeeTasks);

    const selectedTask = tasks.find((t) => t.id === selectedTaskId) || null;
    const selectedTaskBoardName = boards.find((b) => b.id === selectedTask?.boardId)?.name;

    const handleLogout = async () => {
        await logout();
        resetWorkspaces();
        resetUiState();
    }

    return (
        <ConfigProvider theme={{ token: { colorPrimary: '#28a745', borderRadius: 10 } }}>
            {!user ? (
                <AuthForm />
            ) : (
                <Layout style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#f4f5f8' }}>
                    <AppHeader
                        user={user}
                        onLogout={handleLogout}
                        onOpenCreateWorkspace={() => {
                            setEditingWorkspace(null);
                            setIsWorkspaceModalOpen(true);
                        }}
                        onOpenEditWorkspace={(ws) => {
                            setEditingWorkspace(ws);
                            setIsWorkspaceModalOpen(true);
                        }}
                        onOpenTeam={() => setIsTeamModalOpen(true)}
                    />

                    <Content style={{
                        display: 'flex',
                        flexDirection: 'column',
                        padding: '24px 32px 12px',
                        maxWidth: '100%',
                        width: '100%',
                        margin: '0 auto',
                        flex: 1,
                    }}>
                        <CreateTaskForm
                            boards={boards}
                            onCreateTask={addTask}
                            onOpenRandomDeck={handleOpenDeck}
                            onOpenCreateBoard={handleOpenCreateBoard}
                        />

                        <TaskFilterBar
                            filters={filters}
                            onChangeFilters={setFilters}
                        />
                        {isLoading || isLoadingBoards ? (
                            <div style={{ textAlign: 'center', padding: 48 }}>
                                <Spin size="large" />
                            </div>
                        ) : boards.length === 0 ? (
                            <Card style={{ borderRadius: 14, padding: 32, textAlign: 'center' }}>
                                <Empty description="No boards created yet">
                                    <Button
                                        type="primary"
                                        icon={<PlusOutlined />}
                                        onClick={handleOpenCreateBoard}
                                    >
                                        Create First Board
                                    </Button>
                                </Empty>
                            </Card>
                        ) : (
                            
                                <div
                                    ref={boardsContainerRef}
                                    style={{
                                        display: 'flex',
                                        flex: 1,
                                        gap: 16,
                                        alignItems: 'flex-start',
                                        overflowX: 'auto',
                                        paddingBottom: 16,
                                        scrollBehavior: 'auto',
                                    }}
                                >
                                    {boards.map((board) => {
                                        const boardTasks = tasks.filter(
                                            (t) => t.boardId === board.id
                                        );

                                        return (
                                            <BoardColumn
                                                key={board.id}
                                                board={board}
                                                tasks={boardTasks}
                                                currentUserId={user.id}
                                                isAdmin={user.role === 'ADMIN'}
                                                canManageVisibility={Boolean(canManageVis)}
                                                winnerTaskId={winnerTaskId}
                                                onClearWinner={() => setWinnerTaskId(null)}
                                                onAddTaskToBoard={async (bId, title) => {
                                                    await addTask(bId, title, true, null);
                                                }}
                                                onToggleTask={toggleTask}
                                                onAssignMe={assignMe}
                                                onUnassign={async (id) => {
                                                    await unassignTask(id);
                                                    message.info('Assignee removed');
                                                }}
                                                onOpenDetails={(task) => setSelectedTaskId(task.id)}
                                                onDeleteTask={deleteTask}
                                                onRenameBoard={handleOpenRenameBoard}
                                                onDeleteBoard={async (bId) => {
                                                    await deleteBoard(bId);
                                                    await fetchTasks(1, 200);
                                                }}
                                                onMoveOrReorderTask={moveOrReorderTask}
                                                onReorderBoards={reorderBoards}
                                            />
                                        );
                                    })}
                                    <div
                                        onClick={handleOpenCreateBoard}
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') handleOpenCreateBoard();
                                        }}
                                        style={{
                                            width: 300,
                                            minWidth: 300,
                                            minHeight: 110,
                                            borderRadius: 16,
                                            border: '2px dashed #cbd5e1',
                                            background: 'rgba(255, 255, 255, 0.55)',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: 8,
                                            cursor: 'pointer',
                                            color: '#475569',
                                            fontWeight: 600,
                                            fontSize: 15,
                                            transition: 'all 0.2s ease',
                                            flexShrink: 0,
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.borderColor = '#28a745';
                                            e.currentTarget.style.color = '#28a745';
                                            e.currentTarget.style.background = '#f0fdf4';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.borderColor = '#cbd5e1';
                                            e.currentTarget.style.color = '#475569';
                                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.55)';
                                        }}
                                    >
                                        <PlusOutlined />
                                        <span>Add another board</span>
                                    </div>
                                </div>
                        )}
                    </Content>

                    <RandomTaskWheelModal
                        open={isDeckOpen}
                        tasks={deckTasks}
                        currentUserId={user.id}
                        onClose={() => setIsDeckOpen(false)}
                        onAssignMe={async (taskId) => {
                            await assignMe(taskId);
                            message.success('You claimed this task!');
                        }}
                        onWinnerSelected={(task: Task) => setWinnerTaskId(task.id)}
                    />

                    <BoardModal
                        open={isBoardModalOpen}
                        editingBoard={editingBoard}
                        onClose={() => {
                            setIsBoardModalOpen(false);
                            setEditingBoard(null);
                        }}
                        onSubmit={async (payload) => {
                            if (editingBoard) {
                                await updateBoard(editingBoard.id, payload);
                            } else {
                                await createBoard({ ...payload, workspaceId: activeWorkspaceId! });
                            }
                        }}
                    />
                    <WorkspaceModal
                        open={isWorkspaceModalOpen}
                        editingWorkspace={editingWorkspace}
                        onClose={() => {
                            setIsWorkspaceModalOpen(false);
                            setEditingWorkspace(null);
                        }}
                        onSubmit={async (payload) => {
                            if (editingWorkspace) {
                                await updateWorkspace(editingWorkspace.id, payload);
                            } else {
                                await createWorkspace(payload);
                            }
                        }}
                    />
                    <TaskDetailModal
                        key={selectedTask?.id ?? 'empty'}
                        task={selectedTask}
                        boardName={selectedTaskBoardName}
                        currentUserId={user.id}
                        isAdmin={user.role === 'ADMIN'}
                        canManageVisibility={Boolean(canManageVis)}
                        onClose={() => setSelectedTaskId(null)}
                        onUpdateDetails={updateTaskDetails}
                        onAddSubtask={addSubtask}
                        onToggleSubtask={toggleSubtask}
                        onDeleteSubtask={deleteSubtask}
                        onAssignMe={assignMe}
                        onUnassign={async (id) => {
                            await unassignTask(id);
                            message.info('Assignee removed');
                        }}
                        onDeleteTask={deleteTask}
                        userRole={user.role}
                        orgUsers={orgUsers}
                        onAssignUser={assignUser}
                        onAddComment={addComment}
                        onDeleteComment={deleteComment}
                        onUpdateTags={updateTaskTags}
                        onUpdateVisibility={updateVisibility}
                    />
                    {user.role === 'ADMIN' && (
                        <Modal
                            open={isTeamModalOpen}
                            title="Team & Permissions"
                            footer={null}
                            width={800}
                            onCancel={() => setIsTeamModalOpen(false)}
                            destroyOnClose
                        >
                            <TeamManagementTab
                                currentUserId={user.id}
                                orgUsers={orgUsers}
                                loading={isLoadingUsers}
                                onUpdatePermissions={updateUserPermissions}
                            />
                        </Modal>
                    )}
                </Layout>
            )}
        </ConfigProvider>
    );
}

export default App;
