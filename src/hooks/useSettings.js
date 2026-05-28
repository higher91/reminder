import { useState, useEffect, useCallback } from 'react'
import { DEFAULT_SETTINGS } from '../constants'

export function useSettings() {
  const [settings, setSettingsState] = useState(DEFAULT_SETTINGS)

  useEffect(() => {
    // 加载设置
    window.api.settings.get().then((s) => {
      if (s) setSettingsState(s)
    })
  }, [])

  const updateSettings = useCallback(async (newSettings) => {
    const result = await window.api.settings.set(newSettings)
    setSettingsState(result)
    return result
  }, [])

  return {
    settings,
    updateSettings
  }
}