import { useEffect, useState } from 'react'
import type { ThemeMode } from '../types'

function getSystemDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

export function useResolvedTheme(theme: ThemeMode): boolean {
  const [systemIsDark, setSystemIsDark] = useState(getSystemDark)

  useEffect(() => {
    if (theme !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setSystemIsDark(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [theme])

  const resolved =
    theme === 'dark' ? true : theme === 'light' ? false : systemIsDark

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolved)
  }, [resolved])

  return resolved
}
