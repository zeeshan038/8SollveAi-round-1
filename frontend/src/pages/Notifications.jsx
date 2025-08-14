import React from 'react'
import { useSelector } from 'react-redux'
import { Form, Input, Button, Select, Card, Typography, message } from 'antd'
import { useCreateNotificationMutation } from '../redux/ApiSlice/notifications'

const { Title, Text } = Typography
const Notifications = () => {
  const role = useSelector((s) => s.auth?.user?.role || 'USER')
  const name = useSelector((s) => s.auth?.user?.name || 'User')
  const [form] = Form.useForm()
  const [createNotification, { isLoading }] = useCreateNotificationMutation()

  const isSuperAdmin = role === 'SUPER_ADMIN'

  const onFinish = async (values) => {
    try {
      const payload = { title: values.title, body: values.body }
      await createNotification(payload).unwrap()
      message.success('Notification submitted')
      form.resetFields()
    } catch (e) {
      const msg = e?.data?.message || e?.error || 'Failed to submit notification'
      message.error(msg)
    }
  }

  return (
    <div>
      <Title level={3} style={{ marginBottom: 16 }}>Notifications</Title>
      <Card bordered>
        {isSuperAdmin ? (
          <Form
            form={form}
            layout="vertical"
            onFinish={onFinish}
          >
            <Form.Item label="Title" name="title" rules={[{ required: true, message: 'Please enter title' }]}>
              <Input placeholder="System maintenance" />
            </Form.Item>
            <Form.Item label="Body" name="body" rules={[{ required: true, message: 'Please enter message' }]}>
              <Input.TextArea rows={4} placeholder="We will perform maintenance at 2 AM..." />
            </Form.Item>
            <Form.Item>
              <Button type="primary" htmlType="submit" loading={isLoading}>Send Notification</Button>
            </Form.Item>
          </Form>
        ) : (
          <Text type="secondary">You do not have permission to send notifications. Please contact your Super Admin.</Text>
        )}
      </Card>
    </div>
  )
}


export default Notifications