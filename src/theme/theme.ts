export type ThemeMode = 'dark' | 'light' | 'system'

export const THEME_KEY = 'training-profi-theme'

export function resolveTheme(mode: ThemeMode): 'dark' | 'light' {
  if (mode !== 'system') return mode
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

export function applyTheme(mode: ThemeMode) {
  const resolved = resolveTheme(mode)
  document.documentElement.dataset.theme = resolved
  document.documentElement.dataset.themeMode = mode
  document.documentElement.style.colorScheme = resolved
}

export function getStoredTheme(): ThemeMode {
  const value = localStorage.getItem(THEME_KEY)
  return value === 'light' || value === 'system' ? value : 'dark'
}

export function setStoredTheme(mode: ThemeMode) {
  localStorage.setItem(THEME_KEY, mode)
  applyTheme(mode)
}

export function initializeTheme() {
  const mode = getStoredTheme()
  applyTheme(mode)
  const media = window.matchMedia('(prefers-color-scheme: light)')
  const listener = () => {
    if (getStoredTheme() === 'system') applyTheme('system')
  }
  media.addEventListener?.('change', listener)
}
