import { useEffect } from 'react'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Stable visitor ID for this browser session
function getVisitorId() {
  let id = sessionStorage.getItem('vid')
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36)
    sessionStorage.setItem('vid', id)
  }
  return id
}

function ping() {
  fetch(`${BASE_URL}/presence/ping`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ visitorId: getVisitorId() }),
  }).catch(() => {})
}

export function usePresence() {
  useEffect(() => {
    ping() // immediate on mount
    const interval = setInterval(ping, 30_000)
    return () => clearInterval(interval)
  }, [])
}
