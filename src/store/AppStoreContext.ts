import { createContext } from 'react'
import type { AppData, AppDataSection } from '@/models/domain'

export interface AppStoreValue {
  data: AppData
  update: (recipe: (current: AppData) => AppData) => void
  setSection: <K extends AppDataSection>(section: K, value: AppData[K]) => void
  refresh: () => void
}

export const AppStoreContext = createContext<AppStoreValue | null>(null)
