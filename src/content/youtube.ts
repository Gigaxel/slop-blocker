import { getFilterState, isSiteEnabled, readSettings, type Settings } from '../shared/settings'
import { getBlockPageUrl, getYouTubeBlockedRoute } from '../shared/sites'
import { watchLocation } from '../shared/watch-location'

const STYLE_ID = 'slop-blocker-youtube-style'
const YOUTUBE_CSS = `
ytd-reel-shelf-renderer,
ytd-reel-item-renderer,
ytd-shorts-lockup-view-model,
ytd-guide-entry-renderer:has(a[href*="/shorts"]),
ytd-guide-entry-renderer:has(a[title="Shorts"]),
ytd-guide-entry-renderer:has(a[aria-label="Shorts"]),
ytd-mini-guide-entry-renderer:has(a[href*="/shorts"]),
ytd-mini-guide-entry-renderer:has(a[title="Shorts"]),
ytd-mini-guide-entry-renderer:has(a[aria-label="Shorts"]),
ytd-rich-section-renderer:has(ytd-reel-shelf-renderer),
ytd-rich-shelf-renderer:has(ytd-reel-item-renderer),
grid-shelf-view-model:has(a[href*="/shorts/"]),
.ytGridShelfViewModelHost:has(a[href*="/shorts/"]),
ytd-rich-item-renderer:has(a[href*="/shorts/"]),
ytd-video-renderer:has(a[href*="/shorts/"]),
ytd-grid-video-renderer:has(a[href*="/shorts/"]),
ytd-compact-video-renderer:has(a[href*="/shorts/"]),
ytd-shelf-renderer:has(a[href*="/shorts/"]) {
  display: none !important;
}
`

let settings: Settings

void init()

function applyPage(): void {
  const isActive = isFilteringActive(settings)

  if (!isActive) {
    removeStyle()
    return
  }

  const blockedRoute = getYouTubeBlockedRoute(new URL(location.href))

  if (blockedRoute) {
    location.replace(getBlockPageUrl(blockedRoute, location.href))
    return
  }

  ensureStyle()
}

function isFilteringActive(currentSettings: Settings): boolean {
  if (!isSiteEnabled(currentSettings, 'youtube')) {
    return false
  }

  return getFilterState(currentSettings).kind === 'active'
}

function ensureStyle(): void {
  if (document.getElementById(STYLE_ID)) {
    return
  }

  const style = document.createElement('style')
  style.id = STYLE_ID
  style.textContent = YOUTUBE_CSS
  ;(document.head ?? document.documentElement).appendChild(style)
}

function removeStyle(): void {
  document.getElementById(STYLE_ID)?.remove()
}

async function init() {
  settings = await readSettings()
  applyPage()
  watchLocation(applyPage)

  chrome.storage.onChanged.addListener(async (changes, areaName) => {
    if (areaName !== 'local') {
      return
    }

    if (!changes.settings) {
      return
    }

    settings = await readSettings()
    applyPage()
  })
}
