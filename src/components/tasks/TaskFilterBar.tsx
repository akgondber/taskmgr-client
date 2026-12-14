import { useEffect, useState } from 'react';
import { Card, Col, Input, Row, Segmented, Select, Tag } from 'antd';
import { SearchOutlined, TagOutlined } from '@ant-design/icons';
import type { TaskAssignmentFilter, TaskFilters, TaskStatusFilter } from '../../types/task';
import { PRIORITY_OPTIONS } from '../../utils/priorityConfig';
import { useTagStore } from '../../store/useTagStore';

interface TaskFilterBarProps {
    filters: TaskFilters;
    onChangeFilters: (partial: Partial<TaskFilters>) => Promise<void>;
}

export function TaskFilterBar({ filters, onChangeFilters }: TaskFilterBarProps) {
    const [searchInput, setSearchInput] = useState(filters.search);
    const [prevSearch, setPrevSearch] = useState(filters.search);
    const orgTags = useTagStore((s) => s.tags);

    if (filters.search !== prevSearch) {
        setPrevSearch(filters.search);
        setSearchInput(filters.search);
    }

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchInput !== filters.search) {
                onChangeFilters({ search: searchInput });
            }
        }, 350);
        return () => clearTimeout(timer);
    }, [searchInput, filters.search, onChangeFilters]);

    return (
        <Card
            size="small"
            style={{
                marginBottom: 20,
                borderRadius: 12,
                background: '#ffffff',
                border: '1px solid #e5e7eb',
            }}
        >
            <Row gutter={[10, 10]} align="middle">
                <Col xs={24} md={6}>
                    <Input
                        allowClear
                        prefix={<SearchOutlined style={{ color: '#9ca3af' }} />}
                        placeholder="Search tasks..."
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                    />
                </Col>

                <Col xs={24} sm={12} md={5}>
                    <Segmented
                        block
                        size="middle"
                        value={filters.status}
                        onChange={(val) => onChangeFilters({ status: val as TaskStatusFilter })}
                        options={[
                            { label: 'All', value: 'ALL' },
                            { label: 'Active', value: 'ACTIVE' },
                            { label: 'Done', value: 'COMPLETED' },
                        ]}
                    />
                </Col>

                <Col xs={12} sm={6} md={4}>
                    <Select
                        style={{ width: '100%' }}
                        value={filters.assignment}
                        onChange={(val) => onChangeFilters({ assignment: val as TaskAssignmentFilter })}
                        options={[
                            { label: 'Everyone', value: 'ALL' },
                            { label: 'My Tasks', value: 'MINE' },
                            { label: 'Unassigned', value: 'UNASSIGNED' },
                        ]}
                    />
                </Col>

                <Col xs={12} sm={6} md={4}>
                    <Select
                        style={{ width: '100%' }}
                        value={filters.priority}
                        onChange={(val) => onChangeFilters({ priority: val })}
                        options={PRIORITY_OPTIONS}
                    />
                </Col>

                <Col xs={24} sm={12} md={5}>
                    <Select
                        allowClear
                        style={{ width: '100%' }}
                        placeholder={
                            <span>
                                <TagOutlined style={{ marginRight: 6 }} />
                                Filter by tag
                            </span>
                        }
                        value={filters.tagId}
                        onChange={(val) => onChangeFilters({ tagId: val })}
                        options={orgTags.map((t) => ({
                            value: t.id,
                            label: (
                                <Tag color={t.color} style={{ margin: 0 }}>
                                    {t.name}
                                </Tag>
                            )
                        }))}
                    />
                </Col>
            </Row>
        </Card>
    );
}
