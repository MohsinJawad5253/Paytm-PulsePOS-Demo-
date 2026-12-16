import React, { useState, useEffect } from 'react'
import { MonitorSmartphone, LayoutDashboard } from 'lucide-react'
import ScenarioBar from './components/ScenarioBar.jsx'
import PosTerminal from './components/PosTerminal.jsx'
import DashboardPanel from './components/DashboardPanel.jsx'
import AboutModal from './components/AboutModal.jsx'
import DemoGuide from './components/DemoGuide.jsx'
import Onboarding from './components/Onboarding.jsx'
import { ONBOARDING_KEY } from './data/config.js'

export default function App() {
  const [showAbout, setShowAbout] = useState(false)
  const [showDemo, setShowDemo] = useState(false)
  const [showOnboarding, setShowOnboarding] = useState(false)
  const [mobileView, setMobileView] = useState('pos')

  // Guided tour highlights elements that live on one phone tab or the other.
  useEffect(() => {
    const onView = (event) => setMobileView(event.detail === 'dash' ? 'dash' : 'pos')
    window.addEventListener('pulsepos-mobile-view', onView)
    return () => window.removeEventListener('pulsepos-mobile-view', onView)
  }, [])

  // Auto-launch the guided walkthrough for first-time visitors only.
  useEffect(() => {
    let seen = true
    try {
      seen = !!localStorage.getItem(ONBOARDING_KEY)
    } catch {
      seen = true // if storage is unavailable, don't force onboarding on every load
    }
    if (!seen) {
      const t = setTimeout(() => setShowOnboarding(true), 500)
      return () => clearTimeout(t)
    }
  }, [])

  const closeOnboarding = () => {
    setShowOnboarding(false)
    try {
      localStorage.setItem(ONBOARDING_KEY, '1')
    } catch {
      // ignore — worst case onboarding reappears next load
    }
  }

  return (
    <div className="min-h-screen bg-brand-slate pb-20 lg:pb-0">
      <ScenarioBar
        onShowAbout={() => setShowAbout(true)}
        onShowDemo={() => setShowDemo(true)}
        onShowOnboarding={() => setShowOnboarding(true)}
      />

      <main className="max-w-7xl mx-auto px-3 py-4 sm:px-4 sm:py-6 grid grid-cols-1 lg:grid-cols-[55fr_45fr] gap-4 sm:gap-5 items-start">
        <div className={`${mobileView === 'dash' ? 'hidden' : 'block'} lg:block`}>
          <PosTerminal />
        </div>
        <div className={`${mobileView === 'pos' ? 'hidden' : 'block'} lg:block`}>
          <DashboardPanel />
        </div>
      </main>

      <footer className="text-center text-[11px] text-slate-400 px-4 pb-6 leading-relaxed">
        Paytm PulsePOS · Prototype for internal hackathon demo purposes only — not affiliated with or endorsed by Paytm / One97 Communications.
      </footer>

      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-2">
          <button
            type="button"
            onClick={() => setMobileView('pos')}
            className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${mobileView === 'pos' ? 'text-brand-cyan' : 'text-slate-400'}`}
          >
            <MonitorSmartphone size={18} />
            Checkout
          </button>
          <button
            type="button"
            onClick={() => setMobileView('dash')}
            className={`flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${mobileView === 'dash' ? 'text-brand-cyan' : 'text-slate-400'}`}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </button>
        </div>
      </nav>

      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}
      {showDemo && <DemoGuide onClose={() => setShowDemo(false)} />}
      {showOnboarding && <Onboarding onFinish={closeOnboarding} />}
    </div>
  )
}
