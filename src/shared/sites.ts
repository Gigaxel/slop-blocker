import { assertNever } from './assert'

export type BlockedRoute =
  | { kind: 'youtube-shorts'; safeUrl: string }
  | { kind: 'instagram-reels'; safeUrl: string }
  | { kind: 'instagram-explore'; safeUrl: string }

export const YOUTUBE_SAFE_URL = 'https://www.youtube.com/feed/subscriptions'
export const INSTAGRAM_HOME_URL = 'https://www.instagram.com/'
export const INSTAGRAM_INBOX_URL = 'https://www.instagram.com/direct/inbox/'

export function getYouTubeBlockedRoute(url: URL): BlockedRoute | null {
  if (!url.hostname.includes('youtube.com')) {
    return null
  }

  if (!url.pathname.startsWith('/shorts/')) {
    return null
  }

  return {
    kind: 'youtube-shorts',
    safeUrl: YOUTUBE_SAFE_URL
  }
}

export function getInstagramBlockedRoute(url: URL): BlockedRoute | null {
  if (!url.hostname.includes('instagram.com')) {
    return null
  }

  if (url.pathname === '/explore/' || url.pathname === '/explore') {
    return {
      kind: 'instagram-explore',
      safeUrl: INSTAGRAM_INBOX_URL
    }
  }

  if (url.pathname === '/reels/' || url.pathname === '/reels') {
    return {
      kind: 'instagram-reels',
      safeUrl: INSTAGRAM_HOME_URL
    }
  }

  if (url.pathname.startsWith('/reel/')) {
    return {
      kind: 'instagram-reels',
      safeUrl: INSTAGRAM_HOME_URL
    }
  }

  return null
}

export function getBlockPageUrl(route: BlockedRoute, blockedUrl: string): string {
  const url = new URL(chrome.runtime.getURL('src/options/index.html'))
  url.searchParams.set('view', 'blocked')
  url.searchParams.set('reason', route.kind)
  url.searchParams.set('blockedUrl', blockedUrl)
  url.searchParams.set('safeUrl', route.safeUrl)
  return url.toString()
}

export function getBlockReasonLabel(reason: BlockedRoute['kind']): string {
  switch (reason) {
    case 'youtube-shorts':
      return 'YouTube Shorts'
    case 'instagram-reels':
      return 'Instagram Reels'
    case 'instagram-explore':
      return 'Instagram Explore'
    default:
      return assertNever(reason)
  }
}
