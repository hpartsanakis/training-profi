import { useCallback, useMemo, useState, type ReactNode } from 'react'
import type { AppData, AppDataSection } from '@/models/domain'
import { loadAppData, saveAppData } from '@/services/appRepository'
import { AppStoreContext } from '@/store/AppStoreContext'

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(loadAppData)

  const update = useCallback((recipe: (current: AppData) => AppData) => {
    setData(current => {
      const next = { ...recipe(current), updatedAt: new Date().toISOString() }
      saveAppData(next)
      return next
    })
  }, [])

  const setSection = useCallback(<K extends AppDataSection>(section: K, value: AppData[K]) => {
    update(current => ({ ...current, [section]: value }))
  }, [update])

  const refresh = useCallback(() => setData(loadAppData()), [])
  const value = useMemo(() => ({ data, update, setSection, refresh }), [data, refresh, setSection, update])
  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}
