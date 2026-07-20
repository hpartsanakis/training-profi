import { RefreshCw, X } from 'lucide-react'

type Props = { visible: boolean; onUpdate: () => void; onDismiss: () => void }

export function PwaUpdateBanner({ visible, onUpdate, onDismiss }: Props) {
  if (!visible) return null
  return (
    <aside className="pwa-update" role="status" aria-live="polite">
      <div><strong>Neue Version verfügbar</strong><span>Aktualisiere Training Profi, sobald es für dich passt.</span></div>
      <button type="button" className="secondary-button" onClick={onUpdate}><RefreshCw size={17} /> Aktualisieren</button>
      <button type="button" className="icon-button" aria-label="Update-Hinweis schließen" onClick={onDismiss}><X size={18} /></button>
    </aside>
  )
}
