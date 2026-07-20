import { describe, expect, it } from 'vitest'
import { exportAppData, loadAppData, saveAppData } from '@/services/appRepository'

describe('app repository', () => {
  it('migrates empty storage to current schema version', () => {
    const data = loadAppData()
    expect(data.schemaVersion).toBe(6)
    expect(Array.isArray(data.workouts)).toBe(true)
    expect(localStorage.getItem('training-profi-app-data-v6')).not.toBeNull()
  })

  it('saves and reloads central app data', () => {
    const data = loadAppData()
    data.completedDays = ['montag']
    saveAppData(data)
    expect(loadAppData().completedDays).toEqual(['montag'])
  })

  it('exports a versioned backup envelope', () => {
    const data = loadAppData()
    const backup = exportAppData(data)
    expect(backup.schemaVersion).toBe(6)
    expect(backup.data).toBe(data)
    expect(backup.exportedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/)
  })
})
