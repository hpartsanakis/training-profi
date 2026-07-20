import { useContext } from 'react'
import { AppStoreContext, type AppStoreValue } from '@/store/AppStoreContext'

export function useAppStore(): AppStoreValue {
  const store = useContext(AppStoreContext)
  if (!store) throw new Error('useAppStore muss innerhalb von AppStoreProvider verwendet werden.')
  return store
}
