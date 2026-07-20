import {
  BookOpen,
  Brain,
  CalendarDays,
  Database,
  Dumbbell,
  HeartPulse,
  Home,
  MoreHorizontal,
  Settings,
  Target,
  Utensils,
  type LucideIcon,
} from 'lucide-react'

export type PageKey =
  | 'dashboard'
  | 'plan'
  | 'training'
  | 'library'
  | 'atlas'
  | 'analytics'
  | 'goals'
  | 'calendar'
  | 'health'
  | 'data'
  | 'coach'
  | 'nutrition'
  | 'wearables'
  | 'heart'
  | 'activity'
  | 'sleep'
  | 'recovery'
  | 'settings'

export type NavigationItem = {
  key: PageKey
  label: string
  icon: LucideIcon
}

export const primaryNavigation: NavigationItem[] = [
  { key: 'dashboard', label: 'Start', icon: Home },
  { key: 'plan', label: 'Plan', icon: CalendarDays },
  { key: 'training', label: 'Training', icon: Dumbbell },
  { key: 'library', label: 'Übungen', icon: BookOpen },
  { key: 'nutrition', label: 'Ernährung', icon: Utensils },
]

export const secondaryNavigation: NavigationItem[] = [
  { key: 'coach', label: 'Coach', icon: Brain },
  { key: 'goals', label: 'Ziele', icon: Target },
  { key: 'calendar', label: 'Kalender', icon: CalendarDays },
  { key: 'health', label: 'Gesundheit', icon: HeartPulse },
  { key: 'data', label: 'Daten & Backup', icon: Database },
]

export const settingsNavigation: NavigationItem = {
  key: 'settings',
  label: 'Einstellungen',
  icon: Settings,
}

export const moreNavigation: NavigationItem = {
  key: 'settings',
  label: 'Mehr',
  icon: MoreHorizontal,
}
