import { memo, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import {
  moreNavigation,
  primaryNavigation,
  secondaryNavigation,
  settingsNavigation,
  type PageKey,
} from './navigationItems'

export type { PageKey } from './navigationItems'

type Props = {
  activePage: PageKey
  onChange: (page: PageKey) => void
  onPrefetch?: (page: PageKey) => void
}

const mobileKeys: PageKey[] = ['dashboard', 'plan', 'training', 'nutrition']
const mobileItems = primaryNavigation.filter(item => mobileKeys.includes(item.key))

export const BottomNav = memo(function BottomNav({ activePage, onChange, onPrefetch }: Props) {
  const [moreOpen, setMoreOpen] = useState(false)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const MoreIcon = moreNavigation.icon

  const navigate = (page: PageKey) => {
    onChange(page)
    setMoreOpen(false)
  }

  useEffect(() => {
    if (!moreOpen) return
    closeButtonRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMoreOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [moreOpen])

  return (
    <>
      <nav className="bottom-nav" aria-label="Hauptnavigation">
        {mobileItems.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            className={activePage === key ? 'nav-item active' : 'nav-item'}
            aria-current={activePage === key ? 'page' : undefined}
            onPointerEnter={() => onPrefetch?.(key)}
            onFocus={() => onPrefetch?.(key)}
            onClick={() => navigate(key)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
        <button
          type="button"
          className={moreOpen || !mobileItems.some(item => item.key === activePage) ? 'nav-item active' : 'nav-item'}
          aria-expanded={moreOpen}
          aria-controls="more-navigation"
          onClick={() => setMoreOpen(true)}
        >
          <MoreIcon size={20} />
          <span>Mehr</span>
        </button>
      </nav>

      {moreOpen && (
        <div className="more-menu-backdrop" role="presentation" onClick={() => setMoreOpen(false)}>
          <section id="more-navigation" className="more-menu" role="dialog" aria-modal="true" aria-label="Weitere Bereiche" onClick={event => event.stopPropagation()}>
            <header>
              <div>
                <p className="eyebrow">Navigation</p>
                <h2>Weitere Bereiche</h2>
              </div>
              <button ref={closeButtonRef} type="button" className="icon-button" aria-label="Menü schließen" onClick={() => setMoreOpen(false)}>
                <X size={20} />
              </button>
            </header>
            <div className="more-menu-grid">
              {[...primaryNavigation.filter(item => !mobileKeys.includes(item.key)), ...secondaryNavigation].map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  type="button"
                  className={activePage === key ? 'more-menu-item active' : 'more-menu-item'}
                  onPointerEnter={() => onPrefetch?.(key)}
                  onFocus={() => onPrefetch?.(key)}
                  onClick={() => navigate(key)}
                >
                  <Icon size={21} />
                  <span>{label}</span>
                </button>
              ))}
              <button type="button" className={activePage === settingsNavigation.key ? 'more-menu-item active' : 'more-menu-item'} onClick={() => navigate(settingsNavigation.key)}>
                <settingsNavigation.icon size={21} />
                <span>{settingsNavigation.label}</span>
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  )
})
