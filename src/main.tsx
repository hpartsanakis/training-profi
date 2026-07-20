import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '@/app/App'
import { ErrorBoundary } from '@/components/system/ErrorBoundary'
import '@/theme/styles.css'
import { initializeTheme } from '@/theme/theme'
import { AppStoreProvider } from '@/store/AppStore'

initializeTheme()

const root = document.getElementById('root')
if (!root) throw new Error('Root element was not found')

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <AppStoreProvider><App /></AppStoreProvider>
    </ErrorBoundary>
  </StrictMode>,
)
