import type { BlockedRoute } from './sites'

export type BlockPageParams = {
  reason: BlockedRoute['kind']
  blockedUrl: string
  safeUrl: string
}

export function parseBlockPageParams(search: string): BlockPageParams | null {
  const params = new URLSearchParams(search)
  const reason = params.get('reason')
  const blockedUrl = params.get('blockedUrl')
  const safeUrl = params.get('safeUrl')

  if (!isBlockedReason(reason) || blockedUrl === null || safeUrl === null) {
    return null
  }

  if (!isHttpUrl(blockedUrl) || !isHttpUrl(safeUrl)) {
    return null
  }

  return { reason, blockedUrl, safeUrl }
}

function isBlockedReason(value: string | null): value is BlockedRoute['kind'] {
  return (
    value === 'youtube-shorts' ||
    value === 'instagram-reels' ||
    value === 'instagram-explore'
  )
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}