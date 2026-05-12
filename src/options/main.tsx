import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '../ui.css'
import { assert, assertNever } from '../shared/assert'
import { getBlockReasonLabel, type BlockedRoute } from '../shared/sites'
import {
  getFilterState,
  readSettings,
  updateSettings,
  type FilterState,
  type Settings
} from '../shared/settings'

function OptionsApp() {
  if (getView() === 'blocked') {
    return <BlockedView />
  }

  const [settings, setSettings] = useState<Settings | null>(null)

  useEffect(() => {
    void loadSettings()

    const listener = () => {
      void loadSettings()
    }

    chrome.storage.onChanged.addListener(listener)
    return () => chrome.storage.onChanged.removeListener(listener)
  }, [])

  if (!settings) {
    return null
  }

  const filterState = getFilterState(settings)

  return (
    <div className="shell">
      <div className="panel">
        <p className="eyebrow">Intentional Browsing</p>
        <h1 className="title">Slop Blocker settings</h1>
        <p className="lede">
          Desktop-only filtering for YouTube Shorts, Instagram Reels, and Instagram Explore.
        </p>

        <section className="section">
          <h2 className="section-title">Status</h2>
          <div className="status-card">
            <div className="status-line">
              <span className={`status-dot ${filterState.kind}`} />
              <span className="status-label">{getStatusLabel(filterState)}</span>
            </div>
            <div className="summary">{getStatusSummary(filterState)}</div>
          </div>
        </section>

        <section className="section">
          <h2 className="section-title">Filters</h2>
          <div className="stack">
            <ToggleRow
              title="Master filter"
              subtitle="Applies to every supported site."
              checked={settings.enabled}
              onClick={() => void setMasterEnabled(!settings.enabled)}
            />
            <ToggleRow
              title="YouTube Shorts"
              subtitle="Hides Shorts shelves, left-nav entry points, and direct Shorts routes."
              checked={settings.youtubeEnabled}
              onClick={() => void setYoutubeEnabled(!settings.youtubeEnabled)}
            />
            <ToggleRow
              title="Instagram Reels and Explore"
              subtitle="Hides named Reels and Explore entry points and blocks direct routes."
              checked={settings.instagramEnabled}
              onClick={() => void setInstagramEnabled(!settings.instagramEnabled)}
            />
          </div>
        </section>

        <section className="section">
          <h2 className="section-title">Pause</h2>
          <div className="button-grid">
            <button className="button secondary" onClick={() => void pauseForMinutes(10)}>
              Pause 10 min
            </button>
            <button className="button secondary" onClick={() => void pauseForMinutes(60)}>
              Pause 1 hour
            </button>
            <button className="button" onClick={() => void resumeNow()}>
              Resume now
            </button>
          </div>
        </section>

        <section className="section">
          <h2 className="section-title">What gets blocked</h2>
          <ul className="list">
            <li className="list-item">YouTube Shorts shelves, cards, and `/shorts/...` routes.</li>
            <li className="list-item">Instagram Reels routes, Explore routes, and named navigation entry points.</li>
            <li className="list-item">Safe landing pages are YouTube Subscriptions, Instagram Home, and Instagram Inbox.</li>
          </ul>
        </section>

        <section className="section">
          <h2 className="section-title">Privacy</h2>
          <ul className="list">
            <li className="list-item">No accounts.</li>
            <li className="list-item">No cloud sync.</li>
            <li className="list-item">All settings stay in local Chrome storage.</li>
          </ul>
        </section>

        <section className="section">
          <h2 className="section-title">Limits</h2>
          <ul className="list">
            <li className="list-item">The extension depends on current YouTube and Instagram web structure.</li>
            <li className="list-item">If either site changes its DOM or route patterns, selectors may need updates.</li>
          </ul>
        </section>
      </div>
    </div>
  )

  async function loadSettings() {
    setSettings(await readSettings())
  }

  async function setMasterEnabled(enabled: boolean) {
    const nextSettings = await updateSettings((current) => ({ ...current, enabled }))
    setSettings(nextSettings)
  }

  async function setYoutubeEnabled(youtubeEnabled: boolean) {
    const nextSettings = await updateSettings((current) => ({ ...current, youtubeEnabled }))
    setSettings(nextSettings)
  }

  async function setInstagramEnabled(instagramEnabled: boolean) {
    const nextSettings = await updateSettings((current) => ({ ...current, instagramEnabled }))
    setSettings(nextSettings)
  }

  async function pauseForMinutes(minutes: number) {
    const pausedUntil = Date.now() + minutes * 60_000
    const nextSettings = await updateSettings((current) => ({ ...current, pausedUntil }))
    setSettings(nextSettings)
    await chrome.alarms.create('pause-expired', { when: pausedUntil })
  }

  async function resumeNow() {
    await chrome.alarms.clear('pause-expired')
    const nextSettings = await updateSettings((current) => ({ ...current, pausedUntil: null }))
    setSettings(nextSettings)
  }
}

function BlockedView() {
  const params = new URLSearchParams(location.search)
  const reason = params.get('reason')
  const blockedUrl = params.get('blockedUrl')
  const safeUrl = params.get('safeUrl')

  assert(reason, 'Missing block reason')
  assert(blockedUrl, 'Missing blocked URL')
  assert(safeUrl, 'Missing safe URL')

  const typedReason = reason as BlockedRoute['kind']

  return (
    <div className="shell">
      <div className="panel">
        <p className="eyebrow">Protected Route</p>
        <h1 className="title">Kept this one out of the way.</h1>
        <p className="lede">
          <strong>{getBlockReasonLabel(typedReason)}</strong> is blocked while Slop Blocker is
          active.
        </p>

        <section className="section">
          <h2 className="section-title">Blocked URL</h2>
          <div className="list-item mono">{blockedUrl}</div>
        </section>

        <section className="section">
          <h2 className="section-title">Safe path</h2>
          <div className="button-grid">
            <a className="button wide" href={safeUrl}>
              {getSafeLabel(typedReason)}
            </a>
            <a className="button secondary wide" href={chrome.runtime.getURL('src/options/index.html')}>
              Open settings
            </a>
            <button className="button secondary wide" onClick={() => history.back()}>
              Go back
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}

function ToggleRow(props: {
  title: string
  subtitle: string
  checked: boolean
  onClick: () => void
}) {
  return (
    <div className="row">
      <div className="row-copy">
        <div className="row-title">{props.title}</div>
        <div className="row-subtitle">{props.subtitle}</div>
      </div>
      <button
        className={`toggle ${props.checked ? 'on' : ''}`}
        onClick={props.onClick}
        aria-pressed={props.checked}
        aria-label={props.title}
      />
    </div>
  )
}

function getStatusLabel(filterState: FilterState): string {
  switch (filterState.kind) {
    case 'active':
      return 'Active'
    case 'paused':
      return 'Paused'
    case 'off':
      return 'Off'
    default:
      return assertNever(filterState)
  }
}

function getStatusSummary(filterState: FilterState): string {
  switch (filterState.kind) {
    case 'active':
      return 'Filtering is live across enabled sites.'
    case 'paused':
      return `Paused until ${new Date(filterState.pausedUntil).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit'
      })}.`
    case 'off':
      return 'Master filtering is disabled.'
    default:
      return assertNever(filterState)
  }
}

function getView(): 'settings' | 'blocked' {
  const params = new URLSearchParams(location.search)

  if (params.get('view') === 'blocked') {
    return 'blocked'
  }

  return 'settings'
}

function getSafeLabel(reason: BlockedRoute['kind']): string {
  if (reason === 'youtube-shorts') {
    return 'Open YouTube subscriptions'
  }

  if (reason === 'instagram-reels') {
    return 'Open Instagram home'
  }

  return 'Open Instagram inbox'
}

createRoot(document.getElementById('root')!).render(<OptionsApp />)
