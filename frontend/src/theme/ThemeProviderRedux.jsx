import React, { useEffect } from 'react'
import { useSelector } from 'react-redux'
import { ConfigProvider, theme as antdTheme } from 'antd'

export default function ThemeProviderRedux({ children }) {
  const mode = useSelector((s) => s.theme?.mode || 'light')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode)
  }, [mode])

  const algorithm = mode === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm

  const token = mode === 'dark'
    ? {
        colorBgBase: '#0f0f0f',
        colorBgLayout: '#0f0f0f',
        colorTextBase: '#fafafa',
      }
    : {
        colorBgBase: '#ffffff',
        colorBgLayout: '#ffffff',
        colorTextBase: '#141414',
      }

  return (
    <ConfigProvider theme={{ algorithm, token }}>
      {children}
    </ConfigProvider>
  )
}
