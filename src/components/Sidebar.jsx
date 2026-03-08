import React from 'react'
import { LayoutDashboard, Table2, Eye, BarChart3, BookOpen, Globe, ShieldAlert, Calculator, ChevronLeft, ChevronRight, Sparkles, Menu } from 'lucide-react'

const modules = [
  { id: 'dashboard', label: 'Tableau de Bord', icon: LayoutDashboard },
  { id: 'portfolio', label: 'Portefeuille', icon: Table2 },
  { id: 'watchlist', label: 'Watchlist', icon: Eye },
  { id: 'analysis', label: 'Analyse Fondamentale', icon: BarChart3 },
  { id: 'decisions', label: 'Carnet de Décisions', icon: BookOpen },
  { id: 'learning', label: "Hub d'Apprentissage", icon: Sparkles },
  { id: 'macro', label: 'Macro & Thèmes', icon: Globe },
  { id: 'bias', label: 'Vérificateur de Biais', icon: ShieldAlert },
  { id: 'tax', label: 'Fiscalité & Perf.', icon: Calculator },
]

export default function Sidebar({ activeModule, setActiveModule, collapsed, setCollapsed }) {
  return (
    <>
      {/* Mobile overlay */}
      {!collapsed && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setCollapsed(true)} />}
      
      <aside className={`fixed top-0 left-0 h-full bg-slate-900 border-r border-slate-700/50 z-40 flex flex-col transition-all duration-300 ${collapsed ? '-translate-x-full lg:translate-x-0 lg:w-16' : 'w-64 translate-x-0'}`}>
        {/* Logo */}
        <div className="flex items-center gap-3 p-4 border-b border-slate-700/50 h-16 shrink-0">
          {!collapsed && (
            <>
              <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg flex items-center justify-center text-slate-900 font-black text-sm shrink-0">IP</div>
              <div>
                <div className="text-white font-bold text-sm leading-tight">InvestPro</div>
                <div className="text-slate-400 text-xs">Plateforme d'Investissement</div>
              </div>
            </>
          )}
          {collapsed && <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-amber-600 rounded-lg flex items-center justify-center text-slate-900 font-black text-sm mx-auto">IP</div>}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-2">
          {modules.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { setActiveModule(id); if (window.innerWidth < 1024) setCollapsed(true) }}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all duration-150 relative group
                ${activeModule === id
                  ? 'bg-amber-500/10 text-amber-400 border-r-2 border-amber-400'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
                } ${collapsed ? 'justify-center' : ''}`}
              title={collapsed ? label : ''}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
              {collapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-slate-700 text-white text-xs rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50">{label}</div>
              )}
            </button>
          ))}
        </nav>

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden lg:flex items-center justify-center h-12 border-t border-slate-700/50 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </aside>
    </>
  )
}
