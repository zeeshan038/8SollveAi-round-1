import React from 'react'
import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ children }) {
  let hasToken = false
  try {
    hasToken = !!localStorage.getItem('token')
  } catch {}

  if (!hasToken) {
    return <Navigate to="/login" replace />
  }
  return children
}
