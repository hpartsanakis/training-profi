import { memo, useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Dumbbell } from 'lucide-react'
import {
  primaryNavigation,
  secondaryNavigation,
  settingsNavigation,
  type PageKey,
} from './navigationItems'

type Props = {
  activePage: PageKey
  onChange: (page: PageKey) => void
  onPrefetch?: (page: PageKey) => void
}

export const DesktopSidebar = memo(function DesktopSidebar({ activePage, onChange, onPrefetch }: Props) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('training-profi-sidebar-collapsed') === 'true')
  const items = [...primaryNavigation, ...secondaryNavigation]
  const SettingsIcon = settingsNavigation.icon

  useEffect(() => {
    localStorage.setItem('training-profi-sidebar-collapsed', String(collapsed))
  }, [collapsed])

  return (
    <aside className={collapsed ? 'desktop-sidebar collapsed' : 'desktop-sidebar'} aria-label="Seitennavigation">
      <div className="sidebar-brand">
        <span className="sidebar-logo"><Dumbbell size={24} /></span>
        <strong>Training<br /><em>Profi</em></strong>
      </div>

      <button
        type="button"
        className="sidebar-collapse"
        aria-label={collapsed ? 'Seitenleiste ausklappen' : 'Seitenleiste einklappen'}
        onClick={() => setCollapsed(value => !value)}
      >
        {collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}
      </button>

      <nav className="sidebar-nav">
        {items.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            title={collapsed ? label : undefined}
            className={activePage === key ? 'sidebar-item active' : 'sidebar-item'}
            aria-current={activePage === key ? 'page' : undefined}
            onMouseEnter={() => onPrefetch?.(key)}
            onFocus={() => onPrefetch?.(key)}
            onClick={() => onChange(key)}
          >
            <Icon size={20} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <button
        type="button"
        title={collapsed ? settingsNavigation.label : undefined}
        className={activePage === settingsNavigation.key ? 'sidebar-item sidebar-settings active' : 'sidebar-item sidebar-settings'}
        aria-current={activePage === settingsNavigation.key ? 'page' : undefined}
        onMouseEnter={() => onPrefetch?.(settingsNavigation.key)}
        onFocus={() => onPrefetch?.(settingsNavigation.key)}
        onClick={() => onChange(settingsNavigation.key)}
      >
        <SettingsIcon size={20} />
        <span>{settingsNavigation.label}</span>
      </button>
    </aside>
  )
})
