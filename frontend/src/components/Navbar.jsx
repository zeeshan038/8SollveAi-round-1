import React, { useContext, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Layout, Typography, Space, Badge, Button, Dropdown, Menu, Switch, Tooltip, List, Avatar } from 'antd'
import { BellOutlined, LogoutOutlined, UserOutlined, BulbOutlined } from '@ant-design/icons'
import { useGetAllNotificationsQuery, useMarkReadMutation, useMarkUnreadMutation } from '../redux/ApiSlice/notifications'
import { clearUser } from '../redux/authSlice'
import { useNavigate } from 'react-router-dom'
import { useLogoutMutation } from '../redux/ApiSlice/user'
import { ThemeContext } from '../context/ThemeContext.jsx'

const { Header } = Layout
const { Text } = Typography

export default function Navbar() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [logout] = useLogoutMutation()
  const user = useSelector((s) => s.auth?.user)
  const name = user?.name || 'Guest'
  const email = user?.email || 'Not signed in'
  const role = user?.role || 'USER'
  const [notif, setNotif] = useState(3)
  const [notifOpen, setNotifOpen] = useState(false)
  const { mode, toggle } = useContext(ThemeContext)
  const showNotif = role !== 'SUPER_ADMIN'

  const { data: notifData, isLoading: notifLoading, isError: notifError, error: notifErr, refetch: refetchNotif } = useGetAllNotificationsQuery(undefined, { skip: !notifOpen })
  console.log("notifData---------------------------", notifData)
  const notifications = Array.isArray(notifData)
    ? notifData
    : Array.isArray(notifData?.data)
    ? notifData.data
    : Array.isArray(notifData?.notifications)
    ? notifData.notifications
    : []

  // Resolve notification ID from various possible fields
  const getNotifId = (n) => (
    n?.id ??
    n?._id ??
    n?.notificationId ??
    n?.notification_id ??
    n?.nid ??
    n?.notification?.id ??
    n?.data?.id ??
    null
  )

  // Notification mutations (top-level hooks)
  const [markRead, { isLoading: markReadLoading }] = useMarkReadMutation()
  const [markUnread, { isLoading: markUnreadLoading }] = useMarkUnreadMutation()

  const onMarkRead = async (id) => {
    try {
      if (id == null) { console.warn('No notification id to mark read'); return }
      console.log('Mark read -> id:', id)
      const res=  await markRead(id).unwrap()
      console.log("res---------------------------", res)
      refetchNotif()
    } catch (e) {
      // ignore
    }
  }
  const onMarkUnread = async (id) => {
    try {
      if (id == null) { console.warn('No notification id to mark unread'); return }
      console.log('Mark unread -> id:', id)
      const res=  await markUnread(id).unwrap()
      console.log("res---------------------------", res)
      refetchNotif()
    } catch (e) {
      // ignore
    }
  }

  const clearAllCookies = () => {
    try {
      const cookies = (document?.cookie || '').split(';')
      for (const c of cookies) {
        const eq = c.indexOf('=')
        const name = (eq > -1 ? c.substr(0, eq) : c).trim()
        if (!name) continue
        const expired = 'expires=Thu, 01 Jan 1970 00:00:00 GMT'
        // Common paths to ensure deletion
        document.cookie = `${name}=; ${expired}; path=/`;
        document.cookie = `${name}=; ${expired}; path=/api/users`;
        document.cookie = `${name}=; ${expired}; path=/api/user`;
      }
    } catch {}
  }

  const menuItems = useMemo(() => ([
    { key: 'email', label: <Text type="secondary" style={{ fontSize: 12 }}>{email}</Text>, disabled: true },
    { type: 'divider' },
    { key: 'profile', label: 'Profile' },
    { key: 'settings', label: 'Settings' },
    { key: 'billing', label: 'Billing' },
    { type: 'divider' },
    { key: 'logout', label: <span style={{ color: '#ef4444' }}>Logout</span> },
  ]), [email])

  const onMenuClick = async ({ key }) => {
    if (key === 'logout') {
      try {
        await logout().unwrap()
      } catch (e) {
        // ignore API error, proceed to clear client state
      }
      clearAllCookies()
      dispatch(clearUser())
      try {
        localStorage.removeItem('token')
        localStorage.removeItem('role')
      } catch {}
      navigate('/login', { replace: true })
    }
  }

  return (
    <Header style={{ background: 'transparent', paddingInline: 16, borderBottom: '1px solid rgba(5,5,5,0.06)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%' }}>
        <Text>Welcome, <b>{name}</b></Text>
        <Space size="middle">
          {showNotif && (
            <Dropdown
              placement="bottomRight"
              open={notifOpen}
              onOpenChange={(open) => { setNotifOpen(open); if (open) setNotif(0); }}
              overlayStyle={{ zIndex: 9999 }}
              dropdownRender={() => (
                <div
                  style={{
                    width: 340,
                    height: 360,
                    overflowY: 'auto',
                    padding: 8,
                    background: mode === 'dark' ? '#1f1f1f' : '#fff',
                    color: mode === 'dark' ? '#fff' : 'inherit',
                  }}
                >
                  {notifLoading ? (
                    <Typography.Text type="secondary">Loading...</Typography.Text>
                  ) : notifError ? (
                    <Typography.Text type="danger">{notifErr?.data?.message || 'Failed to load notifications'}</Typography.Text>
                  ) : (
                    <List
                      dataSource={notifications}
                      locale={{ emptyText: 'No notifications' }}
                      renderItem={(item) => (
                        <List.Item
                          key={getNotifId(item) || (item.id || item._id)}
                          style={{
                            padding: '8px 8px',
                            margin: '2px 0',
                            borderRadius: 8,
                            background: item.isRead === false
                              ? (mode === 'dark' ? '#333' : '#ccc')
                              : (mode === 'dark' ? 'transparent' : '#ffffff'),
                            color: mode === 'dark' ? '#fff' : 'inherit',
                          }}
                          actions={[
                            item.isRead === false ? (
                              <Button key="read" type="link" size="small" onClick={() => { console.log('Clicked item', item); onMarkRead(getNotifId(item) || item.id || item._id) }} loading={markReadLoading}>
                                Mark read
                              </Button>
                            ) : (
                              <Button key="unread" type="link" size="small" onClick={() => { console.log('Clicked item', item); onMarkUnread(getNotifId(item) || item.id || item._id) }} loading={markUnreadLoading}>
                                Mark unread
                              </Button>
                            ),
                          ]}
                        >
                          <List.Item.Meta
                            avatar={<Avatar icon={<BellOutlined />} />}
                            title={
                              <Typography.Text style={{ color: mode === 'dark' ? '#fff' : 'inherit' }}>
                                {item.title}
                              </Typography.Text>
                            }
                            description={
                              <div>
                                <div style={{ color: mode === 'dark' ? '#fff' : 'inherit' }}>{item.body || item.message}</div>
                                {item.createdAt && (
                                  <Typography.Text type="secondary" style={{ fontSize: 12, color: mode === 'dark' ? '#bbb' : undefined }}>
                                    {new Date(item.createdAt).toLocaleString()}
                                  </Typography.Text>
                                )}
                              </div>
                            }
                          />
                        </List.Item>
                      )}
                    />
                  )}
                </div>
              )}
            >
              <Badge count={notifications.length} overflowCount={99} size="small">
                <Button
                  shape="circle"
                  icon={<BellOutlined />}
                  aria-label="Notifications"
                />
              </Badge>
            </Dropdown>
          )}
          <Tooltip title={mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
            <Switch
              checked={mode === 'dark'}
              onChange={toggle}
              checkedChildren="Dark"
              unCheckedChildren="Light"
            />
          </Tooltip>
          <Dropdown menu={{ items: menuItems, onClick: onMenuClick }} trigger={["click"]} placement="bottomRight">
            <Space style={{ cursor: 'pointer' }}>
              <Avatar size="small" icon={<UserOutlined />} />
              <span>{name}</span>
            </Space>
          </Dropdown>
        </Space>
      </div>
    </Header>
  )
}
