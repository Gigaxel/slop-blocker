import { createRoot } from 'react-dom/client'
import '../ui.css'
import { assertNever } from '../shared/assert'
import { getFilterState, updateSettings, type FilterState } from '../shared/settings'
import { useSettings } from '../ui/use-settings'

const OPTIONS_URL = chrome.runtime.getURL('src/options/index.html')

function PopupApp() {
  const settings = useSettings()

  if (!settings) {
    return null
  }

  const filterState = getFilterState(settings)

  return (
    <div className="shell">
      <div className="panel">
        <p className="eyebrow">Focus Filter</p>
        <h1 className="title">Slop Blocker</h1>
        <p className="lede">
          Keep the utility. Remove the high-distraction loops.
        </p>

        <section className="section">
          <h2 className="section-title">Master Status</h2>
          <div className="status-card">
            <div className="status-line">
              <span className={`status-dot ${filterState.kind}`} />
              <span className="status-label">{getStatusLabel(filterState)}</span>
            </div>
            <div className="summary">{getStatusSummary(filterState)}</div>
            <div className="summary">Blocking 3 distraction surfaces by default.</div>
          </div>
        </section>

        <section className="section">
          <h2 className="section-title">Controls</h2>
          <div className="stack">
            <ToggleRow
              title="Master filter"
              subtitle="Turn all protections on or off."
              checked={settings.enabled}
              onClick={() => void setMasterEnabled(!settings.enabled)}
            />
            <ToggleRow
              title="YouTube"
              subtitle="Hide Shorts shelves, cards, and direct Shorts routes."
              checked={settings.youtubeEnabled}
              onClick={() => void setYoutubeEnabled(!settings.youtubeEnabled)}
            />
            <ToggleRow
              title="Instagram"
              subtitle="Hide Reels and Explore routes and entry points."
              checked={settings.instagramEnabled}
              onClick={() => void setInstagramEnabled(!settings.instagramEnabled)}
            />
          </div>
        </section>

        <section className="section">
          <h2 className="section-title">Pause</h2>
          <div className="button-grid">
            <button className="button secondary" onClick={() => void pauseForMinutes(10)}>
              10 min
            </button>
            <button className="button secondary" onClick={() => void pauseForMinutes(60)}>
              1 hour
            </button>
            <button className="button" onClick={() => void resumeNow()}>
              Resume
            </button>
          </div>
        </section>

        <section className="section">
          <a className="ghost-link" href={OPTIONS_URL} target="_blank" rel="noreferrer">
            Settings and help
          </a>
        </section>
      </div>
    </div>
  )

  async function setMasterEnabled(enabled: boolean) {
    await updateSettings((current) => ({ ...current, enabled }))
  }

  async function setYoutubeEnabled(youtubeEnabled: boolean) {
    await updateSettings((current) => ({ ...current, youtubeEnabled }))
  }

  async function setInstagramEnabled(instagramEnabled: boolean) {
    await updateSettings((current) => ({ ...current, instagramEnabled }))
  }

  async function pauseForMinutes(minutes: number) {
    const pausedUntil = Date.now() + minutes * 60_000
    await updateSettings((current) => ({ ...current, pausedUntil }))
    await chrome.alarms.create('pause-expired', { when: pausedUntil })
  }

  async function resumeNow() {
    await chrome.alarms.clear('pause-expired')
    await updateSettings((current) => ({ ...current, pausedUntil: null }))
  }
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
      return 'YouTube Shorts, Instagram Reels, and Explore are hidden.'
    case 'paused':
      return `Paused until ${new Date(filterState.pausedUntil).toLocaleTimeString([], {
        hour: 'numeric',
        minute: '2-digit'
      })}.`
    case 'off':
      return 'All protections are disabled until you turn them back on.'
    default:
      return assertNever(filterState)
  }
}

createRoot(document.getElementById('root')!).render(<PopupApp />)
