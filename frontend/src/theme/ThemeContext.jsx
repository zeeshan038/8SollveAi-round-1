import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { ConfigProvider, theme as antdTheme } from 'antd'

const STORAGE_KEY = 'theme_mode'
const ThemeContext = createContext({ mode: 'light', toggle: () => {} })

export const useThemeMode = () => useContext(ThemeContext)

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(() => localStorage.getItem(STORAGE_KEY) || 'light')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, mode)
    // Optional: set attribute for custom CSS
    document.documentElement.setAttribute('data-theme', mode)
  }, [mode])

  const toggle = () => setMode((m) => (m === 'light' ? 'dark' : 'light'))

  const value = useMemo(() => ({ mode, toggle }), [mode])

  const algorithm = mode === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm

  return (
    <ThemeContext.Provider value={value}>
      <ConfigProvider theme={{ algorithm }}>
        {children}
      </ConfigProvider>
    </ThemeContext.Provider>
  )
}
