import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import SidebarLayout from './components/SidebarLayout.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Tenants from './pages/Tenants.jsx'
import Notifications from './pages/Notifications.jsx'
import ThemeProvider from './context/ThemeContext.jsx'
import './styles/theme.css'
import ProtectedRoute from './components/ProtectedRoute.jsx'

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
        {/* Public */}
        <Route path="/login" element={<Login />} />
        {/* Protected */}
        <Route path="/" element={
          <ProtectedRoute>
            <SidebarLayout>
              <Home />
            </SidebarLayout>
          </ProtectedRoute>
        } />
        <Route path="/tenants" element={
          <ProtectedRoute>
            <SidebarLayout>
              <Tenants />
            </SidebarLayout>
          </ProtectedRoute>
        } />
        <Route path="/notification" element={
          <ProtectedRoute>
            <SidebarLayout>
              <Notifications />
            </SidebarLayout>
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  )
}

export default App
