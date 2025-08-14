import { createSlice } from '@reduxjs/toolkit'

const STORAGE_KEY = 'theme_mode'
const initialMode = typeof window !== 'undefined' ? (localStorage.getItem(STORAGE_KEY) || 'light') : 'light'

const themeSlice = createSlice({
  name: 'theme',
  initialState: { mode: initialMode },
  reducers: {
    toggleTheme: (state) => {
      state.mode = state.mode === 'light' ? 'dark' : 'light'
      try { localStorage.setItem(STORAGE_KEY, state.mode) } catch {}
    },
    setTheme: (state, action) => {
      state.mode = action.payload === 'dark' ? 'dark' : 'light'
      try { localStorage.setItem(STORAGE_KEY, state.mode) } catch {}
    }
  }
})

export const { toggleTheme, setTheme } = themeSlice.actions
export default themeSlice.reducer
