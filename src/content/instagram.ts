import { getFilterState, isSiteEnabled, readSettings, type Settings } from '../shared/settings'
import { getBlockPageUrl, getInstagramBlockedRoute } from '../shared/sites'
import { watchLocation } from '../shared/watch-location'

const STYLE_ID = 'slop-blocker-instagram-style'
const INSTAGRAM_CSS = `
a[href="/explore/"],
a[href="/explore"],
a[href="/reels/"],
a[href="/reels"],
a[href^="/reel/"],
a[href^="/reels/"],
article:has(a[href^="/reel/"]),
article:has(a[href^="/reels/"]),
section:has(a[href="/reels/"]),
section:has(a[href="/explore/"]) {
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

  const blockedRoute = getInstagramBlockedRoute(new URL(location.href))

  if (blockedRoute) {
    location.replace(getBlockPageUrl(blockedRoute, location.href))
    return
  }

  ensureStyle()
}

function isFilteringActive(currentSettings: Settings): boolean {
  if (!isSiteEnabled(currentSettings, 'instagram')) {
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
  style.textContent = INSTAGRAM_CSS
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
