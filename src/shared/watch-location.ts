export function watchLocation(onChange: () => void): void {
  let currentUrl = location.href

  const check = () => {
    if (location.href === currentUrl) {
      return
    }

    currentUrl = location.href
    onChange()
  }

  const originalPushState = history.pushState
  history.pushState = function (...args) {
    const result = originalPushState.apply(this, args)
    queueMicrotask(check)
    return result
  }

  const originalReplaceState = history.replaceState
  history.replaceState = function (...args) {
    const result = originalReplaceState.apply(this, args)
    queueMicrotask(check)
    return result
  }

  addEventListener('popstate', check)
  addEventListener('hashchange', check)
  setInterval(check, 500)
}
