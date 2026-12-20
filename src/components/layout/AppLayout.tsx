import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router'
import { Header } from './Header'
import { Sidebar } from './Sidebar'
import { TomasAssistant } from './TomasAssistant'

export function AppLayout() {
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setIsMobileNavOpen(false)
  }, [pathname])

  return (
    <div className="flex h-screen min-h-[480px] flex-col overflow-hidden bg-gaci-background">
      <Header onMenuClick={() => setIsMobileNavOpen(true)} />

      <div className="flex min-h-0 flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {isMobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            onClick={() => setIsMobileNavOpen(false)}
            className="absolute inset-0 h-full w-full cursor-default bg-brand-black/40 backdrop-blur-[2px]"
            aria-label="Cerrar navegación"
          />
          <div className="absolute inset-y-0 left-0 animate-[sidebar-in_180ms_ease-out] motion-reduce:animate-none">
            <Sidebar mobile onClose={() => setIsMobileNavOpen(false)} />
          </div>
        </div>
      )}

      {pathname !== '/' && <TomasAssistant />}
    </div>
  )
}
