import { useCallback, useEffect, useState } from 'react'

export type ThemeMode = 'pastel' | 'night'

const THEME_KEY = 'gikg5_theme_mode_v1'
const ENABLE_3D_KEY = 'gikg5_enable_3d_v1'

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY)
      return saved === 'night' ? 'night' : 'pastel'
    } catch {
      return 'pastel'
    }
  })

  const [enable3D, setEnable3D] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(ENABLE_3D_KEY)
      if (saved === 'false') return false
      if (saved === 'true') return true
      return !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch {
      return true
    }
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // ignore
    }
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem(ENABLE_3D_KEY, String(enable3D))
    } catch {
      // ignore
    }
  }, [enable3D])

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'pastel' ? 'night' : 'pastel'))
  }, [])

  const toggle3D = useCallback(() => {
    setEnable3D((prev) => !prev)
  }, [])

  return {
    theme,
    isNight: theme === 'night',
    toggleTheme,
    enable3D,
    toggle3D,
  }
}
