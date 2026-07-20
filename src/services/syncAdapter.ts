import type { AppData } from '@/models/domain'

export interface SyncEnvelope {
  userId: string
  schemaVersion: 5
  payload: AppData
  updatedAt: string
}

export function toSyncEnvelope(userId: string, data: AppData): SyncEnvelope {
  return { userId, schemaVersion: 5, payload: data, updatedAt: data.updatedAt }
}

export function mergeRemoteData(local: AppData, remote: AppData): AppData {
  return new Date(remote.updatedAt).getTime() > new Date(local.updatedAt).getTime() ? remote : local
}
