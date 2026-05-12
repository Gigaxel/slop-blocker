export type SiteName = 'youtube' | 'instagram'

export type Settings = {
  enabled: boolean
  pausedUntil: number | null
  youtubeEnabled: boolean
  instagramEnabled: boolean
}

export type FilterState =
  | { kind: 'off' }
  | { kind: 'paused'; pausedUntil: number }
  | { kind: 'active' }

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  pausedUntil: null,
  youtubeEnabled: true,
  instagramEnabled: true
}

const SETTINGS_KEY = 'settings'

export async function readSettings(): Promise<Settings> {
  const result = await chrome.storage.local.get(SETTINGS_KEY)
  const stored = result[SETTINGS_KEY] as Settings | undefined

  if (!stored) {
    await saveSettings(DEFAULT_SETTINGS)
    return DEFAULT_SETTINGS
  }

  if (stored.pausedUntil !== null && stored.pausedUntil <= Date.now()) {
    const nextSettings = { ...stored, pausedUntil: null }
    await saveSettings(nextSettings)
    return nextSettings
  }

  return stored
}

export async function saveSettings(settings: Settings): Promise<void> {
  await chrome.storage.local.set({ [SETTINGS_KEY]: settings })
}

export async function updateSettings(
  update: (settings: Settings) => Settings
): Promise<Settings> {
  const settings = await readSettings()
  const nextSettings = update(settings)
  await saveSettings(nextSettings)
  return nextSettings
}

export function getFilterState(settings: Settings): FilterState {
  if (!settings.enabled) {
    return { kind: 'off' }
  }

  if (settings.pausedUntil !== null && settings.pausedUntil > Date.now()) {
    return { kind: 'paused', pausedUntil: settings.pausedUntil }
  }

  return { kind: 'active' }
}

export function isSiteEnabled(settings: Settings, site: SiteName): boolean {
  if (site === 'youtube') {
    return settings.youtubeEnabled
  }

  return settings.instagramEnabled
}
