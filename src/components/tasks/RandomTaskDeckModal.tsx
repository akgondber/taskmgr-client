import { useEffect, useRef, useState } from 'react';
import { Button, Modal, Segmented, Space, Tag, Typography } from 'antd';
import {
    CheckCircleFilled,
    CreditCardOutlined,
    InboxOutlined,
    ReloadOutlined,
    TrophyFilled,
    UserAddOutlined,
} from '@ant-design/icons';
import type { Task } from '../../types/task';

const { Title, Text } = Typography;

interface RandomTaskWheelModalProps {
    open: boolean;
    tasks: Task[];
    currentUserId: number;
    onClose: () => void;
    onAssignMe: (taskId: number) => Promise<void>;
    onWinnerSelected: (task: Task) => void;
}

type VisualMode = 'catalog' | 'cards';
type ShuffleStyle = 'auto' | 'riffle' | 'fan' | 'cascade';

interface CardTransform {
    x: number;
    y: number;
    rotate: number;
    scale: number;
    zIndex: number;
}

const STORAGE_KEY = 'task_picker_visual_mode_v2';

export function RandomTaskWheelModal({
    open,
    tasks,
    currentUserId,
    onClose,
    onAssignMe,
    onWinnerSelected,
}: RandomTaskWheelModalProps) {
    const displayCards = tasks.slice(0, 7);

    const [visualMode, setVisualMode] = useState<VisualMode>(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved === 'cards' ? 'cards' : 'catalog';
    });

    const [shuffleStyle, setShuffleStyle] = useState<ShuffleStyle>('auto');
    const [activeStyleLabel, setActiveStyleLabel] = useState<string>('');
    const [phase, setPhase] = useState<'idle' | 'shuffling' | 'revealed'>('idle');

    const [activeIndex, setActiveIndex] = useState<number>(0);

    const [transforms, setTransforms] = useState<CardTransform[]>([]);
    const [winningSlotIndex, setWinningSlotIndex] = useState<number | null>(null);

    const [winnerTask, setWinnerTask] = useState<Task | null>(null);
    const timersRef = useRef<number[]>([]);

    const clearAllTimers = () => {
        timersRef.current.forEach((id) => clearTimeout(id));
        timersRef.current = [];
    };

    const schedule = (fn: () => void, delay: number) => {
        const id = window.setTimeout(fn, delay);
        timersRef.current.push(id);
    };

    

    const startSelection = (
        targetMode: VisualMode = visualMode,
        requestedStyle: ShuffleStyle = shuffleStyle
    ) => {
        if (phase === 'shuffling' || tasks.length === 0) return;

        clearAllTimers();
        setPhase('shuffling');
        setWinnerTask(null);
        setWinningSlotIndex(null);

        if (targetMode === 'catalog') {
            const totalTasks = tasks.length;
            const chosenIdx = Math.floor(Math.random() * totalTasks);
            const chosenTask = tasks[chosenIdx];

            const totalSteps = Math.max(totalTasks + 6, 18);
            const startIdx = (chosenIdx - (totalSteps % totalTasks) + totalTasks) % totalTasks;

            setActiveIndex(startIdx);

            let currentDelay = 0;
            for (let step = 1; step <= totalSteps; step++) {
                const progress = step / totalSteps;
                const interval =
                    progress < 0.6
                        ? 85
                        : progress < 0.85
                        ? 140
                        : 230 + (step - Math.floor(totalSteps * 0.85)) * 45;

                currentDelay += interval;
                const nextIdx = (startIdx + step) % totalTasks;

                schedule(() => {
                    setActiveIndex(nextIdx);
                }, currentDelay);
            }

            schedule(() => {
                setWinnerTask(chosenTask);
                setPhase('revealed');
                onWinnerSelected(chosenTask);
            }, currentDelay + 320);

            return;
        }

        const count = displayCards.length;
        const chosenSlot = Math.floor(Math.random() * count);
        const chosenTask = tasks[Math.floor(Math.random() * tasks.length)];

        const styles: Exclude<ShuffleStyle, 'auto'>[] = ['riffle', 'fan', 'cascade'];
        const chosenStyle: Exclude<ShuffleStyle, 'auto'> =
            requestedStyle === 'auto'
                ? styles[Math.floor(Math.random() * styles.length)]
                : requestedStyle;

        const styleNames: Record<Exclude<ShuffleStyle, 'auto'>, string> = {
            riffle: 'Riffle Shuffle',
            fan: 'Card Fan',
            cascade: 'Air Cascade',
        };
        setActiveStyleLabel(styleNames[chosenStyle]);

        const stackCenter = () =>
            Array.from({ length: count }, (_, i) => ({
                x: 0,
                y: -i * 1.5,
                rotate: (Math.random() - 0.5) * 6,
                scale: 1,
                zIndex: i + 1,
            }));

        setTransforms(stackCenter());
        let totalAnimationTime = 2050;

        if (chosenStyle === 'riffle') {
            schedule(() => {
                setTransforms(
                    Array.from({ length: count }, (_, i) => {
                        const isLeft = i < Math.ceil(count / 2);
                        return {
                            x: isLeft ? -115 : 115,
                            y: 0,
                            rotate: isLeft ? -10 : 10,
                            scale: 1,
                            zIndex: i + 1,
                        };
                    })
                );
            }, 250);
            schedule(() => {
                setTransforms(
                    Array.from({ length: count }, (_, i) => {
                        const isLeft = i < Math.ceil(count / 2);
                        const orderInHalf = isLeft ? i : i - Math.ceil(count / 2);
                        const interleaveZ = orderInHalf * 2 + (isLeft ? 1 : 2);
                        return {
                            x: isLeft ? -14 : 14,
                            y: -interleaveZ * 2,
                            rotate: isLeft ? -3 : 3,
                            scale: 1.03,
                            zIndex: interleaveZ,
                        };
                    })
                );
            }, 750);
            schedule(() => {
                setTransforms(
                    Array.from({ length: count }, (_, i) => ({
                        x: (i % 2 === 0 ? -1 : 1) * 95,
                        y: (Math.random() - 0.5) * 20,
                        rotate: (i % 2 === 0 ? -1 : 1) * 14,
                        scale: 1,
                        zIndex: count - i,
                    }))
                );
            }, 1250);
            schedule(() => setTransforms(stackCenter()), 1650);
            totalAnimationTime = 2050;
        } else if (chosenStyle === 'fan') {
            const buildFan = (spreadDeg: number, radiusOffset: number, reverse = false) =>
                Array.from({ length: count }, (_, i) => {
                    const idx = reverse ? count - 1 - i : i;
                    const normalized = count > 1 ? idx / (count - 1) - 0.5 : 0;
                    const angle = normalized * spreadDeg;
                    const rad = (angle * Math.PI) / 180;
                    return {
                        x: Math.sin(rad) * radiusOffset,
                        y: (1 - Math.cos(rad)) * radiusOffset * 0.85 - 10,
                        rotate: angle,
                        scale: 1.02,
                        zIndex: idx + 1,
                    };
                });
            schedule(() => setTransforms(buildFan(115, 165, false)), 220);
            schedule(() => setTransforms(buildFan(125, 175, true)), 950);
            schedule(() => setTransforms(stackCenter()), 1650);
            totalAnimationTime = 2050;
        } else if (chosenStyle === 'cascade') {
            const buildWave = (phaseShift: number) =>
                Array.from({ length: count }, (_, i) => {
                    const normalized = count > 1 ? i / (count - 1) - 0.5 : 0;
                    const x = normalized * 310;
                    const y = Math.sin(normalized * Math.PI * 2 + phaseShift) * 34 - 6;
                    const rotate = Math.cos(normalized * Math.PI * 2 + phaseShift) * 18;
                    return { x, y, rotate, scale: 0.96, zIndex: i + 1 };
                });
            schedule(() => setTransforms(buildWave(0)), 220);
            schedule(() => setTransforms(buildWave(Math.PI)), 850);
            schedule(() => setTransforms(stackCenter()), 1550);
            totalAnimationTime = 1950;
        }

        schedule(() => {
            const finalTransforms = Array.from({ length: count }, (_, i) => {
                if (i === chosenSlot) {
                    return { x: 0, y: -8, rotate: 0, scale: 1.15, zIndex: 30 };
                }
                const offsetIndex = i < chosenSlot ? i : i - 1;
                const totalOthers = Math.max(count - 1, 1);
                const spread = (offsetIndex - (totalOthers - 1) / 2) * 56;
                return { x: spread, y: 28, rotate: spread * 0.16, scale: 0.85, zIndex: i + 1 };
            });
            setTransforms(finalTransforms);
            setWinningSlotIndex(chosenSlot);
            setWinnerTask(chosenTask);
            setPhase('revealed');
            onWinnerSelected(chosenTask);
        }, totalAnimationTime);
    };

    const handleModeChange = (mode: VisualMode) => {
        setVisualMode(mode);
        localStorage.setItem(STORAGE_KEY, mode);
        startSelection(mode, shuffleStyle);
    };
    const handleClose = () => {
        clearAllTimers();
        setPhase('idle');
        setWinnerTask(null);
        setWinningSlotIndex(null);
        setTransforms([]);
        onClose();
    };

    useEffect(() => {
        if (open && tasks.length > 0) {
            schedule(() => startSelection(visualMode, shuffleStyle), 80);
        }
        return () => clearAllTimers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    const isShuffling = phase === 'shuffling';

    const getCircularOffset = (index: number, current: number, total: number) => {
        let diff = index - current;
        if (diff > total / 2) diff -= total;
        if (diff < -total / 2) diff += total;
        return diff;
    };

    return (
        <Modal
            open={open}
            onCancel={isShuffling ? undefined : handleClose}
            closable={!isShuffling}
            maskClosable={!isShuffling}
            footer={null}
            centered
            width={760}
            style={{ maxWidth: 780 }}
        >
            <div style={{ textAlign: 'center', padding: '6px 0' }}>
                <Title level={4} style={{ margin: '0 0 4px' }}>
                    {isShuffling
                        ? visualMode === 'catalog'
                            ? `Browsing ${tasks.length} Sealed Cards...`
                            : `Style: ${activeStyleLabel}`
                        : 'Task Selected!'}
                </Title>
                <Text type="secondary" style={{ fontSize: 13 }}>
                    {visualMode === 'catalog'
                        ? `Flipping through all ${tasks.length} available tasks`
                        : 'Choose a selection animation style'}
                </Text>

                <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                    <Segmented
                        size="small"
                        disabled={isShuffling}
                        value={visualMode}
                        onChange={(val) => handleModeChange(val as VisualMode)}
                        options={[
                            {
                                label: 'Catalog Flip',
                                value: 'catalog',
                                icon: <InboxOutlined />,
                            },
                            {
                                label: 'Classic Deck',
                                value: 'cards',
                                icon: <CreditCardOutlined />,
                            },
                        ]}
                    />

                    {visualMode === 'cards' && (
                        <Segmented
                            size="small"
                            disabled={isShuffling}
                            value={shuffleStyle}
                            onChange={(val) => {
                                const nextStyle = val as ShuffleStyle;
                                setShuffleStyle(nextStyle);
                                startSelection('cards', nextStyle);
                            }}
                            options={[
                                { label: 'Auto', value: 'auto' },
                                { label: 'Fan', value: 'fan' },
                                { label: 'Cascade', value: 'cascade' },
                                { label: 'Riffle', value: 'riffle' },
                            ]}
                        />
                    )}
                </div>

                {visualMode === 'catalog' ? (
                    <div
                        style={{
                            position: 'relative',
                            height: 270,
                            margin: '16px auto 12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                            userSelect: 'none',
                            WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
                            maskImage: 'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
                        }}
                    >
                        {tasks.map((task, idx) => {
                            const offset = getCircularOffset(idx, activeIndex, tasks.length);
                            if (Math.abs(offset) > 3) return null;

                            const isCenter = offset === 0;
                            const isWinnerCard = phase === 'revealed' && isCenter;

                            const translateX = offset * 88;
                            const translateY = Math.abs(offset) * 10 - (isWinnerCard ? 8 : 0);
                            const scale = isWinnerCard ? 1.12 : isCenter ? 1.02 : Math.max(0.75, 1 - Math.abs(offset) * 0.11);
                            const rotateY = offset * -14;
                            const zIndex = 20 - Math.abs(offset);
                            const opacity = phase === 'revealed' && !isCenter ? 0.35 : 1 - Math.abs(offset) * 0.18;

                            return (
                                <div
                                    key={task.id}
                                    className="playing-card-scene"
                                    style={{
                                        position: 'absolute',
                                        zIndex,
                                        opacity,
                                        transition: 'all 0.22s cubic-bezier(0.22, 1, 0.36, 1)',
                                        transform: `translate(${translateX}px, ${translateY}px) perspective(700px) rotateY(${rotateY}deg) scale(${scale})`,
                                    }}
                                >
                                    <div className={`playing-card-inner ${isWinnerCard ? 'is-flipped' : ''}`}>
                                        <div
                                            className="playing-card-face playing-card-back"
                                            style={{
                                                backgroundColor: '#f8fafc',
                                                backgroundImage: `
                                                    radial-gradient(#cbd5e1 1.2px, transparent 1.2px),
                                                    radial-gradient(#94a3b8 1.2px, #f8fafc 1.2px)
                                                `,
                                                backgroundSize: '18px 18px',
                                                backgroundPosition: '0 0, 9px 9px',
                                                border: isCenter ? '2px solid #28a745' : '1.5px solid #cbd5e1',
                                                boxShadow: isCenter
                                                    ? '0 10px 24px rgba(40, 167, 69, 0.22)'
                                                    : '0 4px 10px rgba(15, 23, 42, 0.08)',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: 8,
                                            }}
                                        >
                                            <div
                                                style={{
                                                    width: 44,
                                                    height: 44,
                                                    borderRadius: '50%',
                                                    background: '#ffffff',
                                                    border: '2px solid #28a745',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                                                }}
                                            >
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                                    <path
                                                        d="M8.5 12L11.2 14.7L16.5 9.2"
                                                        stroke="#28a745"
                                                        strokeWidth="2.5"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            </div>
                                            <span
                                                style={{
                                                    fontSize: 10,
                                                    fontWeight: 700,
                                                    letterSpacing: '0.08em',
                                                    color: '#64748b',
                                                    background: 'rgba(255,255,255,0.85)',
                                                    padding: '2px 8px',
                                                    borderRadius: 99,
                                                }}
                                            >
                                                TASK #{idx + 1}
                                            </span>
                                        </div>

                                        <div className="playing-card-face playing-card-front">
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontSize: 11, fontWeight: 700, color: '#28a745' }}>
                                                    #{task.id}
                                                </span>
                                                <CheckCircleFilled style={{ color: '#28a745', fontSize: 14 }} />
                                            </div>

                                            <div
                                                style={{
                                                    fontSize: 13,
                                                    fontWeight: 700,
                                                    color: '#1f2937',
                                                    lineHeight: 1.3,
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 4,
                                                    WebkitBoxOrient: 'vertical',
                                                    overflow: 'hidden',
                                                }}
                                            >
                                                {task.title}
                                            </div>

                                            <div style={{ fontSize: 10, color: '#6b7280' }}>
                                                {task.creator?.username}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div
                        style={{
                            position: 'relative',
                            height: 245,
                            margin: '16px auto 10px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            userSelect: 'none',
                        }}
                    >
                        {displayCards.map((task, idx) => {
                            const t = transforms[idx] || { x: 0, y: 0, rotate: 0, scale: 1, zIndex: idx };
                            const isWinnerCard = phase === 'revealed' && winningSlotIndex === idx;
                            const cardData = isWinnerCard && winnerTask ? winnerTask : task;

                            return (
                                <div
                                    key={task.id}
                                    className="playing-card-scene"
                                    style={{
                                        position: 'absolute',
                                        zIndex: t.zIndex,
                                        transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
                                        transform: `translate(${t.x}px, ${t.y}px) rotate(${t.rotate}deg) scale(${t.scale})`,
                                    }}
                                >
                                    <div className={`playing-card-inner ${isWinnerCard ? 'is-flipped' : ''}`}>
                                        <div className="playing-card-face playing-card-back">
                                            <div
                                                style={{
                                                    width: 40,
                                                    height: 40,
                                                    borderRadius: 11,
                                                    background: 'linear-gradient(135deg, #28a745 0%, #1e7e34 100%)',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    boxShadow: '0 4px 12px rgba(40, 167, 69, 0.4)',
                                                    zIndex: 1,
                                                }}
                                            >
                                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                                                    <path
                                                        d="M8.5 11.5L12 15L21 5.5"
                                                        stroke="#ffffff"
                                                        strokeWidth="2.8"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            </div>
                                        </div>

                                        <div className="playing-card-face playing-card-front">
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontSize: 11, fontWeight: 700, color: '#28a745' }}>
                                                    #{cardData.id}
                                                </span>
                                                <TrophyFilled style={{ color: '#28a745', fontSize: 13 }} />
                                            </div>

                                            <div
                                                style={{
                                                    fontSize: 13,
                                                    fontWeight: 700,
                                                    color: '#1f2937',
                                                    lineHeight: 1.3,
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 4,
                                                    WebkitBoxOrient: 'vertical',
                                                    overflow: 'hidden',
                                                }}
                                            >
                                                {cardData.title}
                                            </div>

                                            <div style={{ fontSize: 10, color: '#6b7280' }}>
                                                {cardData.creator?.username}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {phase === 'revealed' && winnerTask ? (
                    <div
                        style={{
                            background: '#f0fdf4',
                            border: '1px solid #bbf7d0',
                            borderRadius: 12,
                            padding: '16px',
                            marginTop: 6,
                        }}
                    >
                        <Title level={4} style={{ margin: '0 0 8px', color: '#14532d' }}>
                            {winnerTask.title}
                        </Title>
                        <div style={{ marginBottom: 14 }}>
                            <Tag>Created by: {winnerTask.creator?.username}</Tag>
                            <Tag color={winnerTask.assignee ? 'blue' : 'warning'}>
                                {winnerTask.assignee
                                    ? `Assignee: ${winnerTask.assignee.username}`
                                    : 'Unassigned'}
                            </Tag>
                        </div>

                        <Space wrap>
                            {winnerTask.assignee?.id !== currentUserId && (
                                <Button
                                    type="primary"
                                    icon={<UserAddOutlined />}
                                    onClick={async () => {
                                        await onAssignMe(winnerTask.id);
                                        handleClose();
                                    }}
                                >
                                    Take on the task
                                </Button>
                            )}
                            <Button
                                icon={<ReloadOutlined />}
                                onClick={() => startSelection(visualMode, shuffleStyle)}
                            >
                                Pick again
                            </Button>
                            <Button onClick={handleClose}>Close</Button>
                        </Space>
                    </div>
                ) : (
                    <div style={{ height: 42, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Text type="secondary">Flipping through sealed task cards...</Text>
                    </div>
                )}
            </div>
        </Modal>
    );
}
