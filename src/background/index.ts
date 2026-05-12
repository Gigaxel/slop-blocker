import { readSettings, saveSettings } from '../shared/settings'

chrome.runtime.onInstalled.addListener(async () => {
  await readSettings()
})

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== 'pause-expired') {
    return
  }

  const settings = await readSettings()

  if (settings.pausedUntil === null) {
    return
  }

  if (settings.pausedUntil > Date.now()) {
    return
  }

  await saveSettings({ ...settings, pausedUntil: null })
})

chrome.runtime.onStartup.addListener(async () => {
  await readSettings()
})
