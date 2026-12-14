import { useEffect, useState } from 'react';
import { Form, Input, message, Modal } from 'antd';
import type { Workspace, WorkspacePayload } from '../../types/workspace';
import { notify } from '../../utils/notify';
import { getApiErrorMessage, isFormValidationError } from '../../utils/error';

interface WorkspaceModalProps {
    open: boolean;
    editingWorkspace?: Workspace | null;
    onClose: () => void;
    onSubmit: (payload: WorkspacePayload) => Promise<void>;
}

export function WorkspaceModal({
    open,
    editingWorkspace = null,
    onClose,
    onSubmit,
}: WorkspaceModalProps) {
    const [form] = Form.useForm<WorkspacePayload>();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open) {
            form.setFieldsValue({
                name: editingWorkspace?.name || '',
                description: editingWorkspace?.description || '',
            });
        }
    }, [open, editingWorkspace, form]);

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);
            await onSubmit({
                name: values.name.trim(),
                description: values.description?.trim() || null,
            });
            notify.success(editingWorkspace ? 'Workspace updated' : 'Workspace created');
            onClose();
        } catch (err: unknown) {
            if (!isFormValidationError(err)) return;
            message.error(getApiErrorMessage(err, 'Failed to save workspace'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            open={open}
            title={editingWorkspace ? 'Edit Workspace' : 'Create New Workspace'}
            okText={editingWorkspace ? 'Save' : 'Create'}
            confirmLoading={loading}
            onOk={handleOk}
            onCancel={onClose}
            destroyOnClose
        >
            <Form form={form} layout="vertical">
                <Form.Item
                    name="name"
                    label="Workspace Name"
                    rules={[
                        { required: true, message: 'Please enter a workspace name' },
                        { whitespace: true, message: 'Workspace name cannot be empty' },
                    ]}
                >
                    <Input
                        autoFocus
                        maxLength={100}
                        showCount
                        placeholder="e.g. Mobile App, Q1 Marketing, Internal Tools"
                    />
                </Form.Item>
                <Form.Item name="description" label="Description">
                    <Input.TextArea
                        maxLength={500}
                        rows={3}
                        placeholder="Brief description of this project or team..."
                    />
                </Form.Item>
            </Form>
        </Modal>
    );
}
