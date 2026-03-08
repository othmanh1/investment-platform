import React, { useState } from 'react'
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { TrendingUp, TrendingDown, Plus, RefreshCw, BookOpen, ShieldAlert, Bell, Edit3, Check } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { fmt, fmtEur, fmtPct, pnlColor, THEME_COLORS } from '../utils/helpers'

const ACCOUNT_COLORS = { PEA: '#3b82f6', CTO: '#f59e0b' }

export default function Dashboard({ setActiveModule, setAddPositionOpen }) {
  const { state, dispatch, totalValue, totalCost, totalPnL } = useApp()
  const [editCtx, setEditCtx] = useState(false)
  const [ctxVal, setCtxVal] = useState(state.marketContext || '')

  const { portfolio, themes, macro } = state
  const totalPnLPct = totalCost > 0 ? (totalPnL / totalCost) * 100 : 0

  // Theme allocation
  const themeData = Object.entries(
    portfolio.reduce((acc, p) => {
      const val = p.shares * p.currentPrice || 0
      acc[p.theme || 'Autre'] = (acc[p.theme || 'Autre'] || 0) + val
      return acc
    }, {})
  ).map(([name, value]) => ({ name, value })).filter(d => d.value > 0)

  // Account allocation
  const accountData = Object.entries(
    portfolio.reduce((acc, p) => {
      const val = p.shares * p.currentPrice || 0
      acc[p.account || 'CTO'] = (acc[p.account || 'CTO'] || 0) + val
      return acc
    }, {})
  ).map(([name, value]) => ({ name, value })).filter(d => d.value > 0)

  // Top/Bottom performers
  const withPnl = portfolio
    .filter(p => p.currentPrice && p.pru)
    .map(p => ({ ...p, pnlPct: ((p.currentPrice - p.pru) / p.pru) * 100 }))
    .sort((a, b) => b.pnlPct - a.pnlPct)

  const top3 = withPnl.slice(0, 3)
  const bot3 = [...withPnl].reverse().slice(0, 3)

  // Upcoming catalysts (next 30 days)
  const today = new Date(); const in30 = new Date(today.getTime() + 30 * 86400000)
  const upcomingCatalysts = [
    ...portfolio.flatMap(p => (p.catalysts || []).map(c => ({ ...c, ticker: p.ticker, from: 'portfolio' }))),
    ...state.watchlist.flatMap(w => w.catalystDate ? [{ date: w.catalystDate, text: w.catalystDescription || 'Catalyseur', ticker: w.ticker, from: 'watchlist' }] : []),
  ].filter(c => { try { const d = new Date(c.date); return d >= today && d <= in30 } catch { return false } })
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 8)

  // Concentration alert
  const alerts = portfolio.filter(p => {
    const w = totalValue > 0 ? (p.shares * p.currentPrice / totalValue) * 100 : 0
    return w > 15 || (p.conviction < 3 && w > 5)
  })

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null
    return (
      <div className="bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm">
        <p className="text-white font-medium">{payload[0].name}</p>
        <p className="text-amber-400">{fmtEur(payload[0].value)} ({totalValue > 0 ? fmt((payload[0].value / totalValue) * 100, 1) : 0}%)</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Valeur Totale</p>
          <p className="text-2xl font-bold text-white">{fmtEur(totalValue)}</p>
          <p className="text-slate-500 text-xs mt-1">{portfolio.length} positions</p>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">P&L Latent</p>
          <p className={`text-2xl font-bold ${pnlColor(totalPnL)}`}>{totalPnL >= 0 ? '+' : ''}{fmtEur(totalPnL)}</p>
          <p className={`text-sm ${pnlColor(totalPnLPct)}`}>{fmtPct(totalPnLPct)}</p>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Coût Total</p>
          <p className="text-2xl font-bold text-white">{fmtEur(totalCost)}</p>
          <p className="text-slate-500 text-xs mt-1">Prix de revient</p>
        </div>
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <p className="text-slate-400 text-xs uppercase tracking-wider mb-1">Positions</p>
          <p className="text-2xl font-bold text-white">{portfolio.length}</p>
          <div className="flex gap-2 mt-1">
            <span className="text-xs text-blue-400">{portfolio.filter(p => p.account === 'PEA').length} PEA</span>
            <span className="text-xs text-amber-400">{portfolio.filter(p => p.account === 'CTO').length} CTO</span>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: 'Ajouter Position', icon: Plus, action: () => setAddPositionOpen(true), color: 'bg-amber-500 hover:bg-amber-400 text-slate-900' },
          { label: 'Journal de Décision', icon: BookOpen, action: () => setActiveModule('decisions'), color: 'bg-slate-700 hover:bg-slate-600 text-white' },
          { label: 'Vérif. de Biais', icon: ShieldAlert, action: () => setActiveModule('bias'), color: 'bg-slate-700 hover:bg-slate-600 text-white' },
          { label: 'Analyser un Titre', icon: TrendingUp, action: () => setActiveModule('analysis'), color: 'bg-slate-700 hover:bg-slate-600 text-white' },
        ].map(({ label, icon: Icon, action, color }) => (
          <button key={label} onClick={action} className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${color}`}>
            <Icon size={15} />{label}
          </button>
        ))}
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="bg-amber-900/20 border border-amber-700/50 rounded-xl p-4">
          <div className="flex items-center gap-2 text-amber-400 font-semibold mb-2"><Bell size={16} /> Alertes de Concentration</div>
          <div className="space-y-1">
            {alerts.map(p => {
              const w = totalValue > 0 ? (p.shares * p.currentPrice / totalValue) * 100 : 0
              return (
                <div key={p.id} className="text-sm text-amber-200">
                  {p.ticker}: {fmt(w, 1)}% du portefeuille
                  {w > 15 ? ' — risque de concentration (>15%)' : ' — conviction faible (<3) avec poids >5%'}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">Allocation par Thème</h3>
          {themeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={themeData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={false}>
                  {themeData.map((entry) => <Cell key={entry.name} fill={THEME_COLORS[entry.name] || '#64748b'} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend formatter={(v) => <span className="text-xs text-slate-300">{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-500 text-sm">Ajoutez des positions pour voir la répartition</div>
          )}
        </div>

        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wider">PEA vs CTO</h3>
          {accountData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={accountData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${fmt((value / totalValue) * 100, 0)}%`} labelLine={false}>
                  {accountData.map((entry) => <Cell key={entry.name} fill={ACCOUNT_COLORS[entry.name] || '#64748b'} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-52 flex items-center justify-center text-slate-500 text-sm">Ajoutez des positions pour voir la répartition</div>
          )}
        </div>
      </div>

      {/* Top/Bottom performers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><TrendingUp size={16} className="text-emerald-400" /> Top 3 Performers</h3>
          {top3.length > 0 ? (
            <div className="space-y-2">
              {top3.map(p => (
                <div key={p.id} className="flex items-center justify-between">
                  <div>
                    <span className="text-white font-semibold text-sm">{p.ticker}</span>
                    <span className="text-slate-400 text-xs ml-2">{p.name}</span>
                  </div>
                  <span className="text-emerald-400 font-bold text-sm">{fmtPct(p.pnlPct)}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-slate-500 text-sm">Aucune position</p>}
        </div>

        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
          <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><TrendingDown size={16} className="text-red-400" /> Bottom 3</h3>
          {bot3.length > 0 ? (
            <div className="space-y-2">
              {bot3.map(p => (
                <div key={p.id} className="flex items-center justify-between">
                  <div>
                    <span className="text-white font-semibold text-sm">{p.ticker}</span>
                    <span className="text-slate-400 text-xs ml-2">{p.name}</span>
                  </div>
                  <span className="text-red-400 font-bold text-sm">{fmtPct(p.pnlPct)}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-slate-500 text-sm">Aucune position</p>}
        </div>
      </div>

      {/* Upcoming catalysts */}
      <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
        <h3 className="text-white font-semibold mb-3 flex items-center gap-2"><Bell size={16} className="text-amber-400" /> Catalyseurs — 30 Prochains Jours</h3>
        {upcomingCatalysts.length > 0 ? (
          <div className="space-y-2">
            {upcomingCatalysts.map((c, i) => {
              const daysLeft = Math.ceil((new Date(c.date) - today) / 86400000)
              return (
                <div key={i} className="flex items-center gap-3 text-sm">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded ${daysLeft <= 7 ? 'bg-red-900/40 text-red-400' : 'bg-amber-900/30 text-amber-400'}`}>J-{daysLeft}</span>
                  <span className="text-white font-semibold">{c.ticker}</span>
                  <span className="text-slate-300">{c.text}</span>
                  <span className="text-slate-500 ml-auto text-xs">{c.date}</span>
                </div>
              )
            })}
          </div>
        ) : (
          <p className="text-slate-500 text-sm">Aucun catalyseur dans les 30 prochains jours. Ajoutez des catalyseurs dans vos positions.</p>
        )}
      </div>

      {/* Active themes summary */}
      <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
        <h3 className="text-white font-semibold mb-3">Thèmes Actifs</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {themes.filter(t => t.status === 'Actif').slice(0, 6).map(t => (
            <div key={t.id} className="bg-slate-700/40 rounded-lg p-3">
              <div className="flex items-center gap-2 mb-1">
                <span>{t.icon}</span>
                <span className="text-white font-semibold text-sm">{t.name}</span>
                <span className="ml-auto text-xs text-amber-400">{'★'.repeat(t.conviction)}</span>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed line-clamp-2">{t.thesis}</p>
            </div>
          ))}
        </div>
        {themes.filter(t => t.status === 'Actif').length === 0 && (
          <p className="text-slate-500 text-sm">Configurez vos thèmes dans "Macro & Thèmes"</p>
        )}
      </div>

      {/* Market context */}
      <div className="bg-slate-800 rounded-xl p-4 border border-slate-700">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-white font-semibold text-sm">Contexte de Marché</h3>
          {!editCtx ? (
            <button onClick={() => { setEditCtx(true); setCtxVal(state.marketContext || '') }} className="text-slate-400 hover:text-amber-400 transition-colors"><Edit3 size={15} /></button>
          ) : (
            <button onClick={() => { dispatch({ type: 'SET_MARKET_CONTEXT', payload: ctxVal }); setEditCtx(false) }} className="text-emerald-400 hover:text-emerald-300 transition-colors"><Check size={15} /></button>
          )}
        </div>
        {editCtx ? (
          <textarea value={ctxVal} onChange={e => setCtxVal(e.target.value)} rows={3}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white resize-none focus:outline-none focus:border-amber-500"
            placeholder="Ex: Crise de Hormuz active — surveiller les noms énergie. Fed pivot attendu Q3..." />
        ) : (
          <p className="text-slate-300 text-sm leading-relaxed">{state.marketContext || <span className="text-slate-500 italic">Cliquez pour noter le contexte macro actuel...</span>}</p>
        )}
      </div>
    </div>
  )
}
