import { useState } from 'react'
import { readSettings, type Settings } from '../shared/settings'
import { useMountEffect } from './use-mount-effect'

export function useSettings(): Settings | null {
  const [settings, setSettings] = useState<Settings | null>(null)

  useMountEffect(() => {
    const load = () => {
      void readSettings().then(setSettings)
    }

    load()

    chrome.storage.onChanged.addListener(load)
    return () => chrome.storage.onChanged.removeListener(load)
  })

  return settings
}