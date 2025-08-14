import React, { useState } from 'react'
import { Card, Form, Input, Button, Typography, Checkbox, Alert } from 'antd'
import { useDispatch } from 'react-redux'
import { setUser } from '../redux/authSlice'
import { useNavigate } from 'react-router-dom'
import { useLoginMutation } from '../redux/ApiSlice/user'

const { Title, Text } = Typography

const Login = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [login] = useLoginMutation()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const onFinish = async (values) => {
    setError('')
    setLoading(true)
    try {
      const res = await login(values).unwrap()
      console.log("res",res)
      const token = res?.accessToken || res?.token
      const apiRole = res?.role

      if (token) {
        localStorage.setItem('token', token)
      }

      const normalizeRole = (r) => {
        if (!r) return 'USER'
        const s = String(r).toLowerCase()
        if (s.includes('super')) return 'SUPER_ADMIN'
        if (s.includes('admin')) return 'ADMIN'
        if (s.includes('manager')) return 'MANAGER'
        return 'USER'
      }
      const role = normalizeRole(apiRole)
      try { localStorage.setItem('role', role) } catch {}

      const user = res?.user || { email: values.email, name: values.email?.split('@')[0], role }
      dispatch(setUser(user))
      navigate('/', { replace: true })
    } catch (e) {
      setError(e?.data?.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 16 }}>
      <Card style={{ width: 360, maxWidth: '90vw' }}>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <Title level={3} style={{ marginBottom: 4 }}>Sign in</Title>
          <Text type="secondary">Access your 8solve admin</Text>
        </div>

        {error && (
          <Alert type="error" showIcon message={error} style={{ marginBottom: 12 }} />
        )}

        <Form layout="vertical" onFinish={onFinish} autoComplete="off" requiredMark={false}>
          <Form.Item label="Email" name="email" rules={[{ required: true, message: 'Please enter email' }, { type: 'email', message: 'Invalid email' }]}>
            <Input placeholder="you@example.com" autoComplete="email" />
          </Form.Item>
          <Form.Item label="Password" name="password" rules={[{ required: true, message: 'Please enter password' }] }>
            <Input.Password placeholder="••••••••" autoComplete="current-password" />
          </Form.Item>
          <Form.Item name="remember" valuePropName="checked" initialValue={true}>
            <Checkbox>Remember me</Checkbox>
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              Sign in
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default Login
