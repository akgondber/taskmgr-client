import { useState } from "react";
import { CheckCircleFilled, ThunderboltFilled } from "@ant-design/icons";
import { Button, Col, Form, Input, message, Row, Segmented, Typography } from "antd";
import { useAuthStore } from "../../store/useAuthStore";
import type { AuthCredentials, RegisterPayload } from "../../types/auth";
import { Logo } from "../common/Logo";
import { notify } from "../../utils/notify";

const { Title, Text, Link } = Typography;

export function AuthForm() {
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [regType, setRegType] = useState<'create' | 'join'>('create');
    const [loading, setLoading] = useState(false);
    const { login, register } = useAuthStore();
    const [form] = Form.useForm<AuthCredentials>();

    const toggleMode = () => {
        setMode((prev) => (prev === 'login' ? 'register' : 'login'));
        form.resetFields();
    };

    const onFinish = async (values: RegisterPayload) => {
        setLoading(true);
        try {
            if (mode === 'login') {
                await login(values.username, values.password);
                notify.success('Welcome back!');
            } else {
                const payload: RegisterPayload = {
                    username: values.username,
                    password: values.password,
                    ...(regType === 'create'
                        ? { organizationName: values.organizationName }
                        : { inviteCode: values.inviteCode }),
                };
                await register(payload);
                notify.success('Account created! Signing you in...');
                await login(values.username, values.password);
            }
        } catch (err: unknown) {
            const errorMsg =
                (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
                    'Authentication failed. Please check your credentials.';
            message.error(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Row style={{ minHeight: '100vh', background: '#fff' }}>
            <Col
                xs={0}
                md={13}
                lg={14}
                className="auth-left-panel"
                style={{
                    padding: '24px',
                    display: 'flex'
                }}
            >
                <div
                    style={{
                        flex: 1,
                        background: 'linear-gradient(145deg, #f4f5f8 0%, #ebedf2 100%)',
                        borderRadius: '24px',
                        position: 'relative',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '40px',
                    }}
                >
                    <div
                        style={{
                            position: 'absolute',
                            width: 420,
                            height: 420,
                            borderRadius: '50%',
                            border: '1px solid rgba(0,0,0,0.05)',
                        }}
                    />
                    <div
                        style={{
                            position: 'absolute',
                            width: 280,
                            height: 280,
                            borderRadius: '50%',
                            background: 'rgba(255,255, 255,0.6)',
                        }}
                    />
                    <div
                        className="floating-card-1"
                        style={{
                            position: 'relative',
                            zIndex: 2,
                            alignSelf: 'flex-start',
                            marginLeft: '10%',
                            marginBottom: '-20px',
                            background: '#fff',
                            padding: '18px 22px',
                            borderRadius: '16px',
                            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.06)',
                            width: 210,
                        }}
                    >
                        <Text strong style={{ display: 'block', fontSize: 14 }}>
                            Team Velocity
                        </Text>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                            Past 7 days
                        </Text>
                        <svg width="100%" height="44" viewBox="0 0 160 44" style={{ marginTop: 10 }}>
                            <path
                                d="M 4 34 L 36 16 L 68 28 L 100 10 L 132 22 L 156 6"
                                fill="none"
                                stroke="#28a745"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                            <circle cx="156" cy="6" r="4" fill="#fff" stroke="#28a745" strokeWidth="2.5" />
                        </svg>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6 }}>
                            <Title level={4} style={{ margin: 0 }}>94%</Title>
                            <Text style={{ color: '#28a745', fontSize: 12, fontWeight: 600 }}>+14.2%</Text>
                        </div>
                    </div>
                    <div
                        style={{
                            position: 'relative',
                            zIndex: 1,
                            background: '#fff',
                            borderRadius: '20px',
                            padding: '24px 32px',
                            boxShadow: '0 20px 40px rgba(0,0,0,0.07)',
                            textAlign: 'center',
                            maxWidth: 320,
                        }}
                    >
                        <div
                            style={{
                                width: 56,
                                height: 56,
                                borderRadius: '16px',
                                background: 'rgba(40, 167, 69, 0.12)',
                                color: '#28a745',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 28,
                                margin: '0 auto 16px'
                            }}
                        >
                            <ThunderboltFilled />
                        </div>
                        <Title level={4} style={{ margin: '0 0 8px' }}>
                            Streamline Your Workflow
                        </Title>
                        <Text type="secondary" style={{ fontSize: 13 }}>
                            Granular role permissions, task visibility controls, and effortless team collaboration
                        </Text>
                    </div>
                    <div
                        className="floating-card-2"
                        style={{
                            position: 'relative',
                            zIndex: 2,
                            alignSelf: 'flex-end',
                            marginRight: '10%',
                            marginTop: '-16px',
                            background: '#fff',
                            padding: '18px 22px',
                            borderRadius: '16px',
                            boxShadow: '0 12px 32px rgba(0,0,0,0.06)',
                            width: 210,
                        }}
                    >
                        <Text strong style={{ display: 'block', fontSize: 14 }}>
                            Tasks completed
                        </Text>
                        <Text type="secondary" style={{ fontSize: 12 }}>
                            This month
                        </Text>
                        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 42, marginTop: 12 }}>
                            {[45, 70, 50, 95, 65, 85, 100].map((h, i) => (
                                <div
                                    key={i}
                                    style={{
                                        flex: 1,
                                        height: `${h}%`,
                                        background: i === 6 ? '#28a745' : '#e6f4ea',
                                        borderRadius: 4,
                                    }}
                                />
                            ))}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 10 }}>
                            <Title level={4} style={{ margin: 0 }}>128</Title>
                            <Text style={{ color: '#28a745', fontSize: 12, fontWeight: 600 }}>
                                <CheckCircleFilled /> On track
                            </Text>
                        </div>
                    </div>
                </div>
            </Col>
            <Col
                xs={24}
                md={11}
                lg={10}
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: '32px',
                }}
            >
                <div style={{ width: '100%', maxWidth: 380 }}>
                    <div style={{ marginBottom: 32 }}>
                        <Logo size="large" />
                    </div>
                
                    <Title level={2} style={{ margin: '0 0 8px', fontWeight: 700 }}>
                        {mode === 'login' ? 'Sign In' : 'Create Account'}
                    </Title>
                    <Text type="secondary" style={{ display: 'block', marginBottom: 28, fontSize: 14}}>
                        {mode === 'login'
                            ? 'Sign in using your username and password'
                            : 'Create an account to manage your workspace tasks'}
                    </Text>
                    {mode === 'register' && (
                        <Segmented
                            block
                            value={regType}
                            onChange={(val) => setRegType(val as 'create' | 'join')}
                            options={[
                                { label: 'New Organization', value: 'create' },
                                { label: 'Join with Code', value: 'join' },
                            ]}
                            style={{ marginBottom: 20 }}
                        />
                    )}
                    <Form form={form} layout="vertical" onFinish={onFinish} requiredMark={false}>
                        {mode === 'register' && regType === 'create' && (
                            <Form.Item
                                name="organizationName"
                                rules={[{ required: true, message: 'Please enter an organization name' }]}
                            >
                                <Input size="large" placeholder="Organization Name (e.g., Acme Corp)" />
                            </Form.Item>
                        )}

                        {mode === 'register' && regType === 'join' && (
                            <Form.Item
                                name="inviteCode"
                                rules={[{ required: true, message: 'Please enter an invite code' }]}
                            >
                                <Input size="large" placeholder="Invite Code (e.g., A1B2C3D4)" />
                            </Form.Item>
                        )}
                        <Form.Item
                            name="username"
                            rules={[{ required: true, message: 'Please enter your username' }]}
                        >
                            <Input size="large" placeholder="Username" />
                        </Form.Item>

                        <Form.Item
                            style={{ marginBottom: 24 }}
                            name="password"
                            rules={[{ required: true, message: 'Please enter your password' }]}
                        >
                            <Input.Password size="large" placeholder="Password" />
                        </Form.Item>

                        <Button type="primary" htmlType="submit" size="large" loading={loading} block style={{ fontWeight: 500, height: 46 }}>
                            {mode === 'login' ? 'Sign In' : 'Create Account'}
                        </Button>
                    </Form>
                    <div style={{ textAlign: 'center', marginTop: 24 }}>
                        <Text type="secondary">
                            {mode === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
                        </Text>
                        <Link onClick={toggleMode} style={{ color: '#28a745', fontWeight: 500 }}>
                            {mode === 'login' ? 'Sign up' : 'Sign in'}
                        </Link>
                    </div>
                </div>
            </Col>
        </Row>
    )
}
