import { useEffect } from 'react'

// The only sanctioned wrapper around useEffect. One-time external sync on
// mount (storage, browser APIs, third-party lifecycles). All other cases
// must use derived state, event handlers, or a data-fetching library.
export function useMountEffect(effect: () => void | (() => void)): void {
  useEffect(effect, [])
}