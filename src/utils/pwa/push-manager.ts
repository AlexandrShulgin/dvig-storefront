function urlBase64ToUint8Array(base64: string) {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4)
  const raw = window.atob(base64.replace(/-/g, '+').replace(/_/g, '/') + padding)
  return Uint8Array.from(raw, (char) => char.charCodeAt(0))
}

export function supportsPush() {
  return window.isSecureContext &&
    'Notification' in window &&
    'PushManager' in window &&
    'serviceWorker' in navigator
}

export async function getPushSubscription() {
  const registration = await navigator.serviceWorker.getRegistration()
  return registration?.pushManager.getSubscription()
}

export async function subscribeToPush(publicVapidKey: string) {
  const permission = Notification.permission === 'granted'
    ? 'granted'
    : await Notification.requestPermission()
  if (permission !== 'granted') return null

  const registration = await navigator.serviceWorker.getRegistration()
  if (!registration?.active) throw new Error('Service worker is not active')

  const subscription = await registration.pushManager.getSubscription()
  return subscription ?? registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(publicVapidKey),
  })
}
