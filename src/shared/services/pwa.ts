export type PwaRegistrationResult = {
  registration: ServiceWorkerRegistration | null
  updateAvailable: boolean
}

export async function registerPwa(onUpdateAvailable: (registration: ServiceWorkerRegistration) => void): Promise<PwaRegistrationResult> {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return { registration: null, updateAvailable: false }

  const registration = await navigator.serviceWorker.register('/sw.js')
  const notifyWhenWaiting = () => {
    if (registration.waiting) onUpdateAvailable(registration)
  }

  notifyWhenWaiting()
  registration.addEventListener('updatefound', () => {
    const worker = registration.installing
    worker?.addEventListener('statechange', () => {
      if (worker.state === 'installed' && navigator.serviceWorker.controller) onUpdateAvailable(registration)
    })
  })
  return { registration, updateAvailable: Boolean(registration.waiting) }
}

export function activateWaitingWorker(registration: ServiceWorkerRegistration | null) {
  registration?.waiting?.postMessage({ type: 'SKIP_WAITING' })
}
