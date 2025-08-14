import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react'

export const ThemeContext = createContext({
  mode: 'light',
  toggle: () => {},
  setMode: () => {},
})

function getInitialMode() {
  try {
    const saved = localStorage.getItem('theme')
    if (saved === 'dark' || saved === 'light') return saved
  } catch {}
  // Fallback to system preference
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return 'light'
}

export default function ThemeProvider({ children }) {
  const [mode, setMode] = useState(getInitialMode)

  // Apply Tailwind dark class to html element
  useEffect(() => {
    try {
      const root = document.documentElement
      if (mode === 'dark') {
        root.classList.add('dark')
      } else {
        root.classList.remove('dark')
      }
      localStorage.setItem('theme', mode)
    } catch {}
  }, [mode])

  const toggle = useCallback(() => {
    setMode((m) => (m === 'dark' ? 'light' : 'dark'))
  }, [])

  const value = useMemo(() => ({ mode, toggle, setMode }), [mode, toggle])

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  )
}
