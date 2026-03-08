import React, { useState, useEffect, useCallback } from 'react'
import { Search, Bell, Download, Upload, Clock, Menu, X } from 'lucide-react'
import { AppProvider, useApp } from './context/AppContext'
import Sidebar from './components/Sidebar'
import Modal from './components/Modal'
import Dashboard from './modules/Dashboard'
import Portfolio from './modules/Portfolio'
import Watchlist from './modules/Watchlist'
import Analysis from './modules/Analysis'
import Decisions from './modules/Decisions'
import Learning from './modules/Learning'
import Macro from './modules/Macro'
import BiasChecker from './modules/BiasChecker'
import Tax from './modules/Tax'

const MODULE_TITLES = {
  dashboard: 'Tableau de Bord',
  portfolio: 'Portefeuille',
  watchlist: 'Watchlist & Zones',
  analysis: 'Analyse Fondamentale',
  decisions: 'Carnet de Décisions',
  learning: "Hub d'Apprentissage",
  macro: 'Macro & Thèmes',
  bias: 'Vérificateur de Biais',
  tax: 'Fiscalité & Performance',
}

function AddPositionQuick({ onClose, setActiveModule }) {
  return (
    <Modal title="Ajouter une Position" onClose={onClose}>
      <p className="text-slate-300 text-sm mb-4">Rendez-vous dans l'onglet Portefeuille pour ajouter une position complète.</p>
      <button onClick={() => { setActiveModule('portfolio'); onClose() }} className="w-full px-4 py-3 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg transition-colors">
        Aller au Portefeuille
      </button>
    </Modal>
  )
}

function NotificationsPanel({ onClose }) {
  const { state } = useApp()
  const today = new Date()
  const in7 = new Date(today.getTime() + 7 * 86400000)

  const upcoming = [
    ...state.portfolio.flatMap(p => (p.catalysts || []).filter(c => { try { const d = new Date(c.date); return d >= today && d <= in7 } catch { return false } }).map(c => ({ type: 'catalyst', ticker: p.ticker, text: c.text, date: c.date }))),
    ...state.watchlist.filter(w => { try { const d = new Date(w.catalystDate); return d >= today && d <= in7 } catch { return false } }).map(w => ({ type: 'watchlist', ticker: w.ticker, text: w.catalystDescription || 'Catalyseur', date: w.catalystDate })),
  ]

  const concentration = state.portfolio.filter(p => { const tv = state.portfolio.reduce((s, x) => s + x.shares * x.currentPrice, 0); return tv > 0 && (p.shares * p.currentPrice / tv) * 100 > 15 })

  const zones = state.watchlist.filter(w => {
    if (!w.currentPrice || !w.targetEntry) return false
    return w.currentPrice <= w.targetEntry
  })

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-2xl p-4 w-80 max-h-96 overflow-y-auto">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-white font-bold text-sm">Notifications</h3>
        <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={15} /></button>
      </div>
      {upcoming.length === 0 && concentration.length === 0 && zones.length === 0 ? (
        <p className="text-slate-500 text-sm">Aucune notification pour le moment.</p>
      ) : (
        <div className="space-y-2">
          {upcoming.map((n, i) => <div key={i} className="bg-red-900/20 border border-red-700/30 rounded-lg p-2 text-xs"><p className="text-red-400 font-semibold">⏰ Catalyseur J-{Math.ceil((new Date(n.date) - today) / 86400000)}</p><p className="text-white mt-0.5">{n.ticker}: {n.text}</p></div>)}
          {concentration.map(p => <div key={p.id} className="bg-amber-900/20 border border-amber-700/30 rounded-lg p-2 text-xs"><p className="text-amber-400 font-semibold">⚠ Concentration élevée</p><p className="text-white mt-0.5">{p.ticker}: &gt;15% du portefeuille</p></div>)}
          {zones.map(w => <div key={w.id} className="bg-emerald-900/20 border border-emerald-700/30 rounded-lg p-2 text-xs"><p className="text-emerald-400 font-semibold">🟢 Zone d'entrée atteinte</p><p className="text-white mt-0.5">{w.ticker} @ {w.currentPrice}€</p></div>)}
        </div>
      )}
    </div>
  )
}

function SearchOverlay({ onClose, setActiveModule }) {
  const { state } = useApp()
  const [query, setQuery] = useState('')

  const results = query.length >= 1 ? [
    ...state.portfolio.filter(p => p.ticker.includes(query.toUpperCase()) || (p.name || '').toLowerCase().includes(query.toLowerCase())).map(p => ({ type: 'portfolio', ticker: p.ticker, label: p.name || p.ticker, sub: `Portefeuille — ${p.account}` })),
    ...state.watchlist.filter(w => w.ticker.includes(query.toUpperCase()) || (w.name || '').toLowerCase().includes(query.toLowerCase())).map(w => ({ type: 'watchlist', ticker: w.ticker, label: w.name || w.ticker, sub: 'Watchlist' })),
    ...state.decisions.filter(d => d.ticker.includes(query.toUpperCase())).slice(0, 3).map(d => ({ type: 'decision', ticker: d.ticker, label: `${d.action} ${d.ticker}`, sub: `Décision — ${d.date}` })),
  ].slice(0, 8) : []

  const goto = (type) => {
    const map = { portfolio: 'portfolio', watchlist: 'watchlist', decision: 'decisions' }
    setActiveModule(map[type] || 'portfolio')
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-start justify-center pt-20 px-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="bg-slate-800 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 p-4 border-b border-slate-700">
          <Search size={18} className="text-slate-400" />
          <input autoFocus value={query} onChange={e => setQuery(e.target.value)} className="flex-1 bg-transparent text-white text-lg focus:outline-none placeholder-slate-500" placeholder="Rechercher ticker, nom, décision..." />
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X size={18} /></button>
        </div>
        {results.length > 0 && (
          <div className="p-2">
            {results.map((r, i) => (
              <button key={i} onClick={() => goto(r.type)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-700 transition-colors text-left">
                <span className="text-white font-bold text-sm w-16 shrink-0">{r.ticker}</span>
                <span className="text-slate-300 text-sm flex-1">{r.label}</span>
                <span className="text-xs text-slate-500">{r.sub}</span>
              </button>
            ))}
          </div>
        )}
        {query && results.length === 0 && <p className="p-4 text-slate-500 text-sm">Aucun résultat pour "{query}"</p>}
      </div>
    </div>
  )
}

function AppContent() {
  const { state, lastSaved, exportJSON, importJSON, totalValue } = useApp()
  const [activeModule, setActiveModule] = useState('dashboard')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [addPositionOpen, setAddPositionOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return
      if (e.metaKey || e.ctrlKey) return
      if (e.key === 'n' || e.key === 'N') setAddPositionOpen(true)
      if (e.key === 'w' || e.key === 'W') setActiveModule('watchlist')
      if (e.key === 'd' || e.key === 'D') setActiveModule('decisions')
      if (e.key === 'b' || e.key === 'B') setActiveModule('bias')
      if (e.key === '/') { e.preventDefault(); setSearchOpen(true) }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [])

  // Notification count
  const notifCount = (() => {
    const today = new Date(); const in7 = new Date(today.getTime() + 7 * 86400000)
    const catalysts = state.portfolio.flatMap(p => (p.catalysts || []).filter(c => { try { const d = new Date(c.date); return d >= today && d <= in7 } catch { return false } }))
    const tv = totalValue
    const concentration = tv > 0 ? state.portfolio.filter(p => (p.shares * p.currentPrice / tv) * 100 > 15) : []
    const zones = state.watchlist.filter(w => w.currentPrice && w.targetEntry && w.currentPrice <= w.targetEntry)
    return catalysts.length + concentration.length + zones.length
  })()

  const handleImport = (e) => {
    const file = e.target.files?.[0]
    if (file) importJSON(file)
    e.target.value = ''
  }

  return (
    <div className="min-h-screen bg-navy-900 flex">
      {/* Sidebar */}
      <Sidebar activeModule={activeModule} setActiveModule={setActiveModule} collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />

      {/* Main */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarCollapsed ? 'lg:ml-16' : 'lg:ml-64'}`}>
        {/* Topbar */}
        <header className="sticky top-0 z-20 bg-slate-900/95 backdrop-blur border-b border-slate-700/50 h-14 flex items-center px-4 gap-3 shrink-0">
          <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="lg:hidden p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
            <Menu size={18} />
          </button>
          <div>
            <h1 className="text-white font-bold text-sm leading-tight">{MODULE_TITLES[activeModule]}</h1>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <button onClick={() => setSearchOpen(true)} className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-400 text-xs rounded-lg transition-colors">
              <Search size={13} /> Rechercher... <span className="text-slate-600 ml-1">/</span>
            </button>
            <div className="relative">
              <button onClick={() => setNotifOpen(!notifOpen)} className="relative p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                <Bell size={16} />
                {notifCount > 0 && <span className="absolute top-1 right-1 bg-amber-500 text-slate-900 text-xs font-black rounded-full w-4 h-4 flex items-center justify-center leading-none">{notifCount}</span>}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-10">
                  <NotificationsPanel onClose={() => setNotifOpen(false)} setActiveModule={setActiveModule} />
                </div>
              )}
            </div>
            <button onClick={exportJSON} title="Exporter JSON" className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-amber-400 transition-colors"><Download size={16} /></button>
            <label title="Importer JSON" className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-amber-400 transition-colors cursor-pointer">
              <Upload size={16} /><input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
            {lastSaved && (
              <div className="hidden md:flex items-center gap-1 text-slate-500 text-xs">
                <Clock size={11} />{lastSaved.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </div>
            )}
          </div>
        </header>

        {/* Module content */}
        <main className="flex-1 p-4 md:p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            {activeModule === 'dashboard' && <Dashboard setActiveModule={setActiveModule} setAddPositionOpen={setAddPositionOpen} />}
            {activeModule === 'portfolio' && <Portfolio setActiveModule={setActiveModule} />}
            {activeModule === 'watchlist' && <Watchlist setActiveModule={setActiveModule} />}
            {activeModule === 'analysis' && <Analysis />}
            {activeModule === 'decisions' && <Decisions />}
            {activeModule === 'learning' && <Learning />}
            {activeModule === 'macro' && <Macro />}
            {activeModule === 'bias' && <BiasChecker setActiveModule={setActiveModule} />}
            {activeModule === 'tax' && <Tax />}
          </div>
        </main>

        {/* Keyboard shortcuts hint */}
        <div className="hidden md:flex items-center gap-4 px-6 py-2 border-t border-slate-800 text-slate-600 text-xs">
          {[['N', 'Nouvelle position'], ['W', 'Watchlist'], ['D', 'Décisions'], ['B', 'Biais'], ['/', 'Recherche']].map(([k, l]) => (
            <span key={k}><kbd className="bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded text-slate-400">{k}</kbd> {l}</span>
          ))}
        </div>
      </div>

      {/* Overlays */}
      {addPositionOpen && <AddPositionQuick onClose={() => setAddPositionOpen(false)} setActiveModule={setActiveModule} />}
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} setActiveModule={setActiveModule} />}
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
