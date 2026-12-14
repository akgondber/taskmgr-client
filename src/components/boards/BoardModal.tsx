import { useEffect, useState } from 'react';
import { Form, Input, Modal } from 'antd';
import type { Board, BoardPayload } from '../../types/board';
import { getApiErrorMessage, isFormValidationError } from '../../utils/error';
import { notify } from '../../utils/notify';

interface BoardModalProps {
    open: boolean;
    editingBoard: Board | null;
    onClose: () => void;
    onSubmit: (payload: BoardPayload) => Promise<void>;
}

export function BoardModal({ open, editingBoard, onClose, onSubmit }: BoardModalProps) {
    const [form] = Form.useForm<BoardPayload>();
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open) {
            form.setFieldsValue({
                name: editingBoard?.name || '',
                description: editingBoard?.description || '',
            });
        }
    }, [open, editingBoard, form]);

    const handleOk = async () => {
        try {
            const values = await form.validateFields();
            setLoading(true);
            await onSubmit(values);
            notify.success(editingBoard ? 'Board updated' : 'Board created');
            onClose();
        } catch (err: unknown) {
            if (!isFormValidationError(err)) return;
            notify.error(getApiErrorMessage(err, 'Failed to save board'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            width={560}
            style={{ marginBottom: 24 }}
            open={open}
            title={editingBoard ? 'Rename Board' : 'Create New Board'}
            okText={editingBoard ? 'Save' : 'Create'}
            confirmLoading={loading}
            onOk={handleOk}
            onCancel={onClose}
            destroyOnClose
        >
            <Form form={form} layout="vertical">
                <Form.Item
                    name="name"
                    label="Board Name"
                    rules={[{ required: true, message: 'Please enter a board name' }]}
                >
                    <Input maxLength={120} showCount placeholder="e.g. Frontend, Marketing, Q4 Goals" />
                </Form.Item>
                <Form.Item name="description" label="Description">
                    <Input.TextArea
                        maxLength={500}
                        showCount
                        autoSize={{ minRows: 4, maxRows: 8 }}
                        placeholder="Short description of this board..." />
                </Form.Item>
            </Form>
        </Modal>
    );
}
