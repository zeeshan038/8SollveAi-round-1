import React, { useMemo, useState } from "react";
import { Button, Modal, Table, Form, Input, Space, Typography, message, Select } from "antd";
import { useGetTenantsQuery, useAddTenantMutation } from "../redux/ApiSlice/tenants";
import { useRegisterMutation } from "../redux/ApiSlice/user";

const { Title } = Typography;

function capitalizeTitle(key) {
    if (!key) return "";
    return key
        .replace(/_/g, " ")
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .replace(/^\w|\s\w/g, (m) => m.toUpperCase());
}

function renderValue(val) {
    if (val == null) return "";
    if (typeof val === "object") {
        try {
            return JSON.stringify(val);
        } catch (e) {
            return String(val);
        }
    }
    return String(val);
}

const Tenants = () => {
    const { data, isLoading, isFetching, isError, error, refetch } = useGetTenantsQuery();
    const [addTenant, { isLoading: isAdding }] = useAddTenantMutation();
    const [register, { isLoading: isRegistering }] = useRegisterMutation();
    const [open, setOpen] = useState(false);
    const [registerOpen, setRegisterOpen] = useState(false);
    const [createdTenantId, setCreatedTenantId] = useState(null);
    const [createdTenantName, setCreatedTenantName] = useState("");
    const [form] = Form.useForm();
    const [registerForm] = Form.useForm();

    const dataSource = useMemo(() => {
        const list = Array.isArray(data) ? data : data?.tenants || [];
        return (list || []).map((item, idx) => ({
            key: item._id || item.id || idx,
            ...item,
        }));
    }, [data]);

    const columns = useMemo(() => {
        if (!dataSource || dataSource.length === 0) return [];
        const sample = { ...dataSource[0] };
        delete sample.key;
        const hiddenKeys = new Set(["updatedAt", "updated_at", "__v"]);
        return Object.keys(sample)
            .filter((k) => !hiddenKeys.has(k))
            .map((k) => ({
                title: capitalizeTitle(k),
                dataIndex: k,
                key: k,
                render: (val) => {
                    if (k === "createdAt" || k === "created_at") {
                        if (!val) return "";
                        const d = new Date(val);
                        return isNaN(d) ? String(val) : d.toLocaleString();
                    }
                    return renderValue(val);
                },
            }));
    }, [dataSource]);

    const onCreate = async (values) => {
        try {
            const res = await addTenant(values).unwrap();
            console.log("res", res);
            message.success("Tenant added successfully");
            setOpen(false);
            form.resetFields();
            refetch();
            const tid = res?.tenantId || res?.tenant?._id || res?.data?.tenantId || res?._id || res?.id;
            setCreatedTenantId(tid || null);
            const tName = values?.name || res?.tenant?.name || "";
            setCreatedTenantName(tName);
            try { registerForm.setFieldsValue({ tenantName: tName }); } catch { }
            setRegisterOpen(true);
        } catch (e) {
            const status = e?.status || e?.originalStatus
            const msg =
                status === 409
                    ? 'Tenant already exists. Please use a different name.'
                    : e?.data?.message || e?.error || 'Failed to add tenant';
            message.error(msg);
        }
    };

    const onRegister = async (values) => {
        try {
            const payload = {
                fullName: values.fullName,
                email: values.email,
                password: values.password,
                tenantName: values.tenantName || createdTenantName,
                role: values.role || 'admin',
            };
            const res = await register(payload).unwrap();
            console.log("res", res)
            message.success("User registered successfully");
            setRegisterOpen(false);
            registerForm.resetFields();
        } catch (e) {
            const msg = e?.data?.message || e?.error || "Failed to register user";
            message.error(msg);
        }
    };

    return (
        <div style={{ padding: 24 }}>
            <div style={{ display: "flex", alignItems: "center", marginBottom: 16 }}>
                <Title level={3} style={{ margin: 0, flex: 1 }}>
                    Tenants
                </Title>
                <Space>
                    <Button type="primary" onClick={() => setOpen(true)}>
                        Add Tenant
                    </Button>
                </Space>
            </div>

            {isError ? (
                <div style={{ color: "#ff4d4f" }}>
                    {typeof error === "string"
                        ? error
                        : error?.data?.message || "Failed to load tenants"}
                </div>
            ) : (
                <Table
                    rowKey="key"
                    columns={columns}
                    dataSource={dataSource}
                    loading={isLoading || isFetching}
                    bordered
                />
            )}

            <Modal
                open={open}
                title="Add Tenant"
                centered
                okText="Create"
                onOk={() => form.submit()}
                onCancel={() => setOpen(false)}
                confirmLoading={isAdding}
                destroyOnClose
            >
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={onCreate}
                    initialValues={{ name: "", domain: "", adminEmail: "" }}
                >
                    <Form.Item
                        label="Name"
                        name="name"
                        rules={[
                            { required: true, message: "Please enter name" },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value) return Promise.resolve();
                                    const exists = (Array.isArray(dataSource) ? dataSource : [])
                                        .some((t) => String(t.name || '').trim().toLowerCase() === String(value).trim().toLowerCase());
                                    return exists
                                        ? Promise.reject(new Error('A tenant with this name already exists'))
                                        : Promise.resolve();
                                },
                            }),
                        ]}
                    >
                        <Input placeholder="Acme Inc" />
                    </Form.Item>
                </Form>
            </Modal>
            <Modal
                open={registerOpen}
                title="Register User"
                centered
                okText="Register"
                onOk={() => registerForm.submit()}
                onCancel={() => setRegisterOpen(false)}
                confirmLoading={isRegistering}
                destroyOnClose
            >
                <Form form={registerForm} layout="vertical" onFinish={onRegister} initialValues={{ tenantName: createdTenantName, role: 'admin' }}>
                    <Form.Item label="Full Name" name="fullName" rules={[{ required: true, message: "Please enter full name" }]}>
                        <Input placeholder="Jane Doe" />
                    </Form.Item>
                    <Form.Item label="Email" name="email" rules={[{ required: true, type: "email", message: "Please enter a valid email" }]}>
                        <Input placeholder="janew@acme.com" />
                    </Form.Item>
                    <Form.Item label="Password" name="password" rules={[{ required: true, message: "Please enter password" }]}>
                        <Input.Password placeholder="••••••••" />
                    </Form.Item>
                    <Form.Item label="Tenant Name" name="tenantName" rules={[{ required: true, message: "Please enter tenant name" }]}>
                        <Input placeholder="Acme" />
                    </Form.Item>
                    <Form.Item label="Role" name="role" rules={[{ required: true, message: "Please select role" }]}>
                        <Select
                            options={[
                                { value: 'admin', label: 'Admin' },
                                { value: 'manager', label: 'Manager' },
                                { value: 'user', label: 'User' },
                            ]}
                        />
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default Tenants;

