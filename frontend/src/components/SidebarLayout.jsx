import React, { useContext, useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'
import { Layout, Menu, Grid } from 'antd'
import {
  DashboardOutlined,
  TeamOutlined,
  ApartmentOutlined,
  DollarOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'
import Navbar from './Navbar.jsx'
import { ThemeContext } from '../context/ThemeContext.jsx'

const { Sider, Content } = Layout
const { useBreakpoint } = Grid

const STORAGE_KEY = 'sidebar_collapsed'

export const Roles = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  USER: 'USER',
}

const MENU = [
  { key: '/', label: 'Dashboard', icon: <DashboardOutlined />, roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.MANAGER, Roles.USER] },
  { key: '/tenants', label: 'Tenants', icon: <ApartmentOutlined />, roles: [Roles.SUPER_ADMIN, Roles.ADMIN] },
  { key: '/notification', label: 'Notifications', icon: <TeamOutlined />, roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.MANAGER] },
  { key: '/billing', label: 'Billing', icon: <DollarOutlined />, roles: [Roles.SUPER_ADMIN, Roles.ADMIN] },
  { key: '/settings', label: 'Settings', icon: <SettingOutlined />, roles: [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.MANAGER, Roles.USER] },
]

const SidebarLayout = ({ children }) => {
  const role = useSelector((s) => s.auth?.user?.role || Roles.USER)
  const { mode } = useContext(ThemeContext)
  const location = useLocation()
  const navigate = useNavigate()
  const screens = useBreakpoint()

  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(STORAGE_KEY) === '1')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0')
  }, [collapsed])

  // Auto collapse on small screens
  useEffect(() => {
    if (!screens.lg) setCollapsed(true)
  }, [screens.lg])

  const items = useMemo(() => MENU
    .filter(i => !i.roles || i.roles.includes(role))
    .map(i => ({ key: i.key, icon: i.icon, label: i.label })), [role])

  const isDark = mode === 'dark'

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        breakpoint="lg"
        // Keep same color in both modes
        style={{ background: '#001529' }}
      >
        <div style={{ height: 56, display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', padding: '0 12px', color: '#fff', fontWeight: 600 }}>
          <span style={{ opacity: collapsed ? 0 : 1, transition: 'opacity .2s' }}>8solve Admin</span>
          <button
            aria-label="Toggle sidebar"
            style={{ border: 'none', background: 'transparent', color: 'inherit', cursor: 'pointer' }}
            onClick={() => setCollapsed(c => !c)}
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </button>
        </div>
        <Menu
          // Keep dark theme for contrast on fixed dark sidebar
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={items}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Navbar />
        <Content style={{ margin: 16, background: 'transparent', color: isDark ? '#fafafa' : 'inherit' }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}


export default SidebarLayout