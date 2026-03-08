import React, { useState, useMemo } from 'react'
import { Plus, Trash2, Edit2, ArrowRight, Download } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { fmt, fmtPct, zoneInfo, THEMES_LIST, exportCSV } from '../utils/helpers'
import Modal from '../components/Modal'

const emptyItem = {
  ticker: '', name: '', theme: 'Autre', accountEligibility: 'Les deux',
  currentPrice: '', targetEntry: '', strongBuyPrice: '',
  catalystDate: '', catalystDescription: '',
  thesis: '', conviction: 3, priority: 'Medium',
}

function WatchlistForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState({ ...emptyItem, ...initial })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.ticker) { alert('Ticker obligatoire'); return }
    onSave({ ...form, currentPrice: parseFloat(form.currentPrice) || 0, targetEntry: parseFloat(form.targetEntry) || 0, strongBuyPrice: parseFloat(form.strongBuyPrice) || 0 })
    onClose()
  }
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div><label className="text-xs text-slate-400 block mb-1">Ticker *</label><input value={form.ticker} onChange={e => set('ticker', e.target.value.toUpperCase())} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="MSFT" required /></div>
        <div><label className="text-xs text-slate-400 block mb-1">Nom</label><input value={form.name} onChange={e => set('name', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
        <div><label className="text-xs text-slate-400 block mb-1">Thème</label>
          <select value={form.theme} onChange={e => set('theme', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">{THEMES_LIST.map(t => <option key={t}>{t}</option>)}</select>
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Éligibilité</label>
          <select value={form.accountEligibility} onChange={e => set('accountEligibility', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">
            <option>PEA</option><option>CTO</option><option>Les deux</option>
          </select>
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Prix Actuel (€)</label><input type="number" step="0.001" value={form.currentPrice} onChange={e => set('currentPrice', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
        <div><label className="text-xs text-slate-400 block mb-1">Zone d'Entrée (€)</label><input type="number" step="0.001" value={form.targetEntry} onChange={e => set('targetEntry', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
        <div><label className="text-xs text-slate-400 block mb-1">Strong Buy (€)</label><input type="number" step="0.001" value={form.strongBuyPrice} onChange={e => set('strongBuyPrice', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
        <div><label className="text-xs text-slate-400 block mb-1">Date Catalyseur</label><input type="date" value={form.catalystDate} onChange={e => set('catalystDate', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
        <div><label className="text-xs text-slate-400 block mb-1">Description Catalyseur</label><input value={form.catalystDescription} onChange={e => set('catalystDescription', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="Résultats T2 2025..." /></div>
        <div><label className="text-xs text-slate-400 block mb-1">Priorité</label>
          <select value={form.priority} onChange={e => set('priority', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">
            <option value="High">Haute</option><option value="Medium">Moyenne</option><option value="Low">Basse</option>
          </select>
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Conviction (1-5)</label>
          <input type="number" min={1} max={5} value={form.conviction} onChange={e => set('conviction', parseInt(e.target.value))} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" />
        </div>
      </div>
      <div><label className="text-xs text-slate-400 block mb-1">Résumé de thèse</label>
        <textarea value={form.thesis} onChange={e => set('thesis', e.target.value)} rows={3} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-amber-500" placeholder="Pourquoi ce titre mérite attention..." />
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-700">
        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm">Annuler</button>
        <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg text-sm">Sauvegarder</button>
      </div>
    </form>
  )
}

export default function Watchlist({ setActiveModule }) {
  const { state, dispatch } = useApp()
  const [addOpen, setAddOpen] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [filterTheme, setFilterTheme] = useState('Tous')
  const [filterAccount, setFilterAccount] = useState('Tous')
  const [filterZone, setFilterZone] = useState('Tous')

  const priorityOrder = { High: 0, Medium: 1, Low: 2 }
  const zoneOrder = { 'Strong Buy': 0, "Zone d'entrée": 1, 'Surveillance': 2, 'Hors zone': 3, '—': 4 }

  const sorted = useMemo(() => {
    let rows = [...state.watchlist]
    if (filterTheme !== 'Tous') rows = rows.filter(w => w.theme === filterTheme)
    if (filterAccount !== 'Tous') rows = rows.filter(w => w.accountEligibility === filterAccount || w.accountEligibility === 'Les deux')
    if (filterZone !== 'Tous') rows = rows.filter(w => zoneInfo(w.currentPrice, w.targetEntry, w.strongBuyPrice).label === filterZone)
    rows.sort((a, b) => {
      const pa = priorityOrder[a.priority] ?? 1, pb = priorityOrder[b.priority] ?? 1
      if (pa !== pb) return pa - pb
      const za = zoneOrder[zoneInfo(a.currentPrice, a.targetEntry, a.strongBuyPrice).label] ?? 4
      const zb = zoneOrder[zoneInfo(b.currentPrice, b.targetEntry, b.strongBuyPrice).label] ?? 4
      return za - zb
    })
    return rows
  }, [state.watchlist, filterTheme, filterAccount, filterZone])

  const moveToPortfolio = (item) => {
    dispatch({ type: 'ADD_POSITION', payload: { ticker: item.ticker, name: item.name, theme: item.theme, account: item.accountEligibility === 'PEA' ? 'PEA' : 'CTO', shares: 0, pru: item.currentPrice || 0, currentPrice: item.currentPrice || 0, conviction: item.conviction, thesis: item.thesis, catalysts: item.catalystDescription ? [{ text: item.catalystDescription, date: item.catalystDate }] : [], notes: '' } })
    dispatch({ type: 'DELETE_WATCHLIST', payload: item.id })
  }

  const uniqueThemes = [...new Set(state.watchlist.map(w => w.theme).filter(Boolean))]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => setAddOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg text-sm transition-colors">
          <Plus size={15} /> Ajouter à la Watchlist
        </button>
        <button onClick={() => exportCSV(sorted.map(w => ({ Ticker: w.ticker, Nom: w.name, Thème: w.theme, Compte: w.accountEligibility, 'Prix Actuel': w.currentPrice, 'Zone Entrée': w.targetEntry, 'Strong Buy': w.strongBuyPrice, Zone: zoneInfo(w.currentPrice, w.targetEntry, w.strongBuyPrice).label, Priorité: w.priority, Conviction: w.conviction })), 'watchlist.csv')} className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors">
          <Download size={14} /> CSV
        </button>
        <div className="flex items-center gap-2 ml-auto flex-wrap">
          <select value={filterTheme} onChange={e => setFilterTheme(e.target.value)} className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500">
            <option>Tous</option>{uniqueThemes.map(t => <option key={t}>{t}</option>)}
          </select>
          <select value={filterAccount} onChange={e => setFilterAccount(e.target.value)} className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500">
            <option>Tous</option><option>PEA</option><option>CTO</option>
          </select>
          <select value={filterZone} onChange={e => setFilterZone(e.target.value)} className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500">
            <option>Tous</option><option>Strong Buy</option><option value="Zone d'entrée">Zone d'entrée</option><option>Surveillance</option><option>Hors zone</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        {sorted.length === 0 ? (
          <div className="bg-slate-800 rounded-xl p-8 text-center border border-slate-700">
            <p className="text-slate-400">Watchlist vide. <button onClick={() => setAddOpen(true)} className="text-amber-400 hover:text-amber-300 underline">Ajouter un titre</button></p>
          </div>
        ) : sorted.map(w => {
          const zone = zoneInfo(w.currentPrice, w.targetEntry, w.strongBuyPrice)
          const daysToEntry = w.catalystDate ? Math.ceil((new Date(w.catalystDate) - new Date()) / 86400000) : null
          const priorityColors = { High: 'text-red-400 bg-red-900/30', Medium: 'text-amber-400 bg-amber-900/30', Low: 'text-slate-400 bg-slate-700' }
          return (
            <div key={w.id} className={`bg-slate-800 rounded-xl p-4 border transition-colors ${zone.bg} border-slate-700 hover:border-slate-600`}>
              <div className="flex flex-wrap items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-white font-bold text-lg">{w.ticker}</span>
                    {w.name && <span className="text-slate-300 text-sm">{w.name}</span>}
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded ${priorityColors[w.priority] || 'text-slate-400 bg-slate-700'}`}>{w.priority === 'High' ? 'Haute' : w.priority === 'Medium' ? 'Moyenne' : 'Basse'}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${zone.bg} ${zone.color}`}>{zone.emoji} {zone.label}</span>
                    {w.accountEligibility && <span className={`text-xs px-2 py-0.5 rounded ${w.accountEligibility === 'PEA' ? 'bg-blue-900/30 text-blue-400' : w.accountEligibility === 'CTO' ? 'bg-amber-900/30 text-amber-400' : 'bg-slate-700 text-slate-300'}`}>{w.accountEligibility}</span>}
                  </div>
                  {w.thesis && <p className="text-slate-300 text-sm mt-2 leading-relaxed">{w.thesis}</p>}
                </div>
                <div className="grid grid-cols-3 gap-3 text-center shrink-0">
                  <div className="bg-slate-700/50 rounded-lg p-2 min-w-[70px]">
                    <p className="text-slate-400 text-xs">Actuel</p>
                    <p className="text-white font-bold text-sm">{w.currentPrice ? `${fmt(w.currentPrice)}€` : '—'}</p>
                  </div>
                  <div className="bg-slate-700/50 rounded-lg p-2 min-w-[70px]">
                    <p className="text-slate-400 text-xs">Entrée</p>
                    <p className="text-white font-bold text-sm">{w.targetEntry ? `${fmt(w.targetEntry)}€` : '—'}</p>
                  </div>
                  <div className="bg-slate-700/50 rounded-lg p-2 min-w-[70px]">
                    <p className="text-slate-400 text-xs">Distance</p>
                    <p className={`font-bold text-sm ${zone.color}`}>{zone.dist !== undefined ? fmtPct(zone.dist) : '—'}</p>
                  </div>
                </div>
              </div>
              {(w.catalystDate || w.strongBuyPrice) && (
                <div className="flex flex-wrap items-center gap-3 mt-3 pt-3 border-t border-slate-700/50 text-xs text-slate-400">
                  {w.strongBuyPrice && <span>Strong Buy: <span className="text-emerald-400 font-semibold">{fmt(w.strongBuyPrice)}€</span></span>}
                  {w.catalystDate && <span>Catalyseur: <span className="text-amber-400">{w.catalystDescription || 'Événement'}</span> — {w.catalystDate}{daysToEntry !== null && <span className={`ml-1 ${daysToDate <= 7 ? 'text-red-400' : 'text-amber-400'}`}>(J{daysToEntry >= 0 ? `-${daysToEntry}` : `+${Math.abs(daysToEntry)}`})</span>}</span>}
                  <span className="text-slate-400">Thème: {w.theme}</span>
                  {'★'.repeat(w.conviction || 0).split('').map((s, i) => <span key={i} className="text-amber-400">★</span>)}
                </div>
              )}
              <div className="flex gap-2 mt-3">
                <button onClick={() => moveToPortfolio(w)} className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold transition-colors">
                  <ArrowRight size={12} /> Déplacer en Portefeuille
                </button>
                <button onClick={() => setEditItem(w)} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs transition-colors">
                  <Edit2 size={12} /> Modifier
                </button>
                <button onClick={() => { if (confirm(`Supprimer ${w.ticker} ?`)) dispatch({ type: 'DELETE_WATCHLIST', payload: w.id }) }} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-red-900/40 text-slate-400 hover:text-red-400 rounded-lg text-xs transition-colors">
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {addOpen && <Modal title="Ajouter à la Watchlist" onClose={() => setAddOpen(false)} wide><WatchlistForm initial={emptyItem} onSave={p => dispatch({ type: 'ADD_WATCHLIST', payload: p })} onClose={() => setAddOpen(false)} /></Modal>}
      {editItem && <Modal title={`Modifier ${editItem.ticker}`} onClose={() => setEditItem(null)} wide><WatchlistForm initial={editItem} onSave={p => dispatch({ type: 'UPDATE_WATCHLIST', payload: { ...editItem, ...p } })} onClose={() => setEditItem(null)} /></Modal>}
    </div>
  )
}
