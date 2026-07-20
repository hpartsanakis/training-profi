import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType } from 'react'
import { BottomNav, type PageKey } from '@/components/navigation/BottomNav'
import { DesktopSidebar } from '@/components/navigation/DesktopSidebar'
import { PageLoader } from '@/components/system/PageLoader'
import { PwaUpdateBanner } from '@/components/system/PwaUpdateBanner'
import { getCloudSession, supabaseConfigured, type CloudSession } from '@/shared/services/supabase'
import { cloudHasData, pushAllToCloud, smartSync } from '@/shared/services/cloud'
import { activateWaitingWorker, registerPwa } from '@/shared/services/pwa'
import { useAppStore } from '@/store/useAppStore'

function lazyNamed<T extends ComponentType<Record<string, never>>>(loader: () => Promise<Record<string, T>>, name: string) {
  return lazy(async () => ({ default: (await loader())[name] }))
}

const Dashboard = lazy(() => import('@/features/dashboard/Dashboard').then(module => ({ default: module.Dashboard })))
const Goals = lazyNamed(() => import('@/features/goals/Goals'), 'Goals')
const Analytics = lazyNamed(() => import('@/features/analytics/Analytics'), 'Analytics')
const MuscleAtlas = lazyNamed(() => import('@/features/atlas/MuscleAtlas'), 'MuscleAtlas')
const PlanManager = lazy(() => import('@/features/plans/PlanManager').then(module => ({ default: module.PlanManager })))
const Health = lazyNamed(() => import('@/features/health/Health'), 'Health')
const Training = lazyNamed(() => import('@/features/training/Training'), 'Training')
const SettingsPage = lazy(() => import('@/features/settings/Settings').then(module => ({ default: module.SettingsPage })))
const Notifications = lazyNamed(() => import('@/features/settings/Notifications'), 'Notifications')
const AuthPage = lazy(() => import('@/features/auth/Auth').then(module => ({ default: module.AuthPage })))
const ExerciseLibrary = lazyNamed(() => import('@/features/exercises/ExerciseLibrary'), 'ExerciseLibrary')
const TrainingCalendar = lazy(() => import('@/features/calendar/Calendar').then(module => ({ default: module.TrainingCalendar })))
const DataImport = lazyNamed(() => import('@/features/data-import/DataImport'), 'DataImport')
const Coach = lazyNamed(() => import('@/features/coach/Coach'), 'Coach')
const Nutrition = lazyNamed(() => import('@/features/nutrition/Nutrition'), 'Nutrition')
const Wearables = lazyNamed(() => import('@/features/wearables/Wearables'), 'Wearables')
const HeartAnalysis = lazyNamed(() => import('@/features/heart/HeartAnalysis'), 'HeartAnalysis')
const ActivityCenter = lazyNamed(() => import('@/features/activity/ActivityCenter'), 'ActivityCenter')
const SleepAnalysis = lazyNamed(() => import('@/features/sleep/SleepAnalysis'), 'SleepAnalysis')
const RecoveryCenter = lazyNamed(() => import('@/features/recovery/RecoveryCenter'), 'RecoveryCenter')

const pageLoaders: Partial<Record<PageKey, () => Promise<unknown>>> = {
  dashboard: () => import('@/features/dashboard/Dashboard'),
  plan: () => import('@/features/plans/PlanManager'),
  training: () => import('@/features/training/Training'),
  library: () => import('@/features/exercises/ExerciseLibrary'),
  atlas: () => import('@/features/atlas/MuscleAtlas'),
  analytics: () => import('@/features/analytics/Analytics'),
  coach: () => import('@/features/coach/Coach'),
  nutrition: () => import('@/features/nutrition/Nutrition'),
  goals: () => import('@/features/goals/Goals'),
  calendar: () => import('@/features/calendar/Calendar'),
  health: () => import('@/features/health/Health'),
  data: () => import('@/features/data-import/DataImport'),
  wearables: () => import('@/features/wearables/Wearables'),
  heart: () => import('@/features/heart/HeartAnalysis'),
  activity: () => import('@/features/activity/ActivityCenter'),
  sleep: () => import('@/features/sleep/SleepAnalysis'),
  recovery: () => import('@/features/recovery/RecoveryCenter'),
  settings: () => Promise.all([import('@/features/settings/Notifications'), import('@/features/settings/Settings')]),
}

export default function App() {
  const [active, setActive] = useState<PageKey>('dashboard')
  const { data, refresh } = useAppStore()
  const [session, setSession] = useState<CloudSession | null>(getCloudSession)
  const [cloudStatus, setCloudStatus] = useState('')
  const [updateRegistration, setUpdateRegistration] = useState<ServiceWorkerRegistration | null>(null)
  const [updateVisible, setUpdateVisible] = useState(false)

  const prefetchPage = useCallback((page: PageKey) => {
    void pageLoaders[page]?.()
  }, [])

  const navigate = useCallback((page: PageKey) => {
    setActive(page)
    window.requestAnimationFrame(() => {
      document.getElementById('main-content')?.focus({ preventScroll: true })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    })
  }, [])

  useEffect(() => {
    void registerPwa(registration => {
      setUpdateRegistration(registration)
      setUpdateVisible(true)
    }).catch(error => console.warn('PWA registration failed', error))
  }, [])

  useEffect(() => {
    const reload = () => window.location.reload()
    navigator.serviceWorker?.addEventListener('controllerchange', reload)
    return () => navigator.serviceWorker?.removeEventListener('controllerchange', reload)
  }, [])

  useEffect(() => {
    if (!session) return
    let cancelled = false
    const initialSync = async () => {
      try {
        setCloudStatus('Synchronisierung läuft …')
        if (await cloudHasData(session)) await smartSync(session)
        else await pushAllToCloud(session)
        if (!cancelled) { refresh(); setCloudStatus('Cloud aktuell') }
      } catch {
        if (!cancelled) setCloudStatus('Cloud-Sync ausstehend')
      }
    }
    void initialSync()
    const timer = window.setInterval(() => {
      void pushAllToCloud(session).then(() => setCloudStatus('Cloud aktuell')).catch(() => setCloudStatus('Cloud-Sync ausstehend'))
    }, 60_000)
    return () => { cancelled = true; window.clearInterval(timer) }
  }, [session, refresh])

  if (supabaseConfigured && !session) {
    return <Suspense fallback={<PageLoader />}><AuthPage onAuthenticated={setSession} /></Suspense>
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Zum Inhalt springen</a>
      <DesktopSidebar activePage={active} onChange={navigate} onPrefetch={prefetchPage} />
      <main id="main-content" className="app-content" tabIndex={-1}>
        {session && <div className="cloud-strip" role="status">● {cloudStatus || 'Cloud verbunden'} · {session.user.email}</div>}
        <Suspense fallback={<PageLoader />}>
          {active === 'dashboard' && <Dashboard completedDays={data.completedDays} onOpenPlan={() => navigate('plan')} onStartTraining={() => navigate('training')} onNavigate={navigate} />}
          {active === 'plan' && <PlanManager onBack={() => navigate('dashboard')} />}
          {active === 'training' && <Training />}
          {active === 'library' && <ExerciseLibrary />}
          {active === 'atlas' && <MuscleAtlas />}
          {active === 'analytics' && <Analytics />}
          {active === 'coach' && <Coach />}
          {active === 'nutrition' && <Nutrition />}
          {active === 'goals' && <Goals />}
          {active === 'calendar' && <TrainingCalendar />}
          {active === 'health' && <Health />}
          {active === 'data' && <DataImport />}
          {active === 'wearables' && <Wearables />}
          {active === 'heart' && <HeartAnalysis />}
          {active === 'activity' && <ActivityCenter />}
          {active === 'sleep' && <SleepAnalysis />}
          {active === 'recovery' && <RecoveryCenter />}
          {active === 'settings' && <><Notifications /><SettingsPage session={session} onSessionChange={setSession} onDataChanged={refresh} /></>}
        </Suspense>
      </main>
      <BottomNav activePage={active} onChange={navigate} onPrefetch={prefetchPage} />
      <PwaUpdateBanner visible={updateVisible} onDismiss={() => setUpdateVisible(false)} onUpdate={() => activateWaitingWorker(updateRegistration)} />
    </div>
  )
}
