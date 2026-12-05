import { useState } from 'react'
import { readSettings, type Settings } from '../shared/settings'
import { useMountEffect } from './use-mount-effect'

export function useSettings(): Settings | null {
  const [settings, setSettings] = useState<Settings | null>(null)

  useMountEffect(() => {
    const load = () => {
      void readSettings().then(setSettings)
    }

    const onSettingsChanged = (
      changes: { [key: string]: chrome.storage.StorageChange },
      areaName: string
    ) => {
      if (areaName !== 'local' || !changes.settings) {
        return
      }

      load()
    }

    load()

    chrome.storage.onChanged.addListener(onSettingsChanged)
    return () => chrome.storage.onChanged.removeListener(onSettingsChanged)
  })

  return settings
}