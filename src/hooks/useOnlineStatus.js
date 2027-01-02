import { useSyncExternalStore } from 'react'

// Group project v1.1 · Setup lead <2415143>
// navigator.onLine lives outside React: subscribe to its events, read its value.
function subscribe(callback) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    // TODO 5: also stop listening to 'offline'
    window.removeEventListener('offline', callback)
  }
}

export function useOnlineStatus() {
  // TODO 6: the 2nd argument reads the current value: () => navigator.onLine
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true)
}
