import React, { useState } from 'react'
import { Plus, Edit2, Trash2, Check, X, Save } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { fmtPct, pnlColor } from '../utils/helpers'
import Modal from '../components/Modal'

const STATUS_CONFIG = { 'Actif': { color: 'text-emerald-400', bg: 'bg-emerald-900/20 border-emerald-700/40', emoji: '🔥' }, 'Surveillance': { color: 'text-amber-400', bg: 'bg-amber-900/20 border-amber-700/40', emoji: '👁' }, 'Fading': { color: 'text-red-400', bg: 'bg-red-900/20 border-red-700/40', emoji: '📉' } }
const GEO_RISK = { Low: 'text-emerald-400 bg-emerald-900/30', Medium: 'text-yellow-400 bg-yellow-900/30', High: 'text-orange-400 bg-orange-900/30', Critical: 'text-red-400 bg-red-900/30' }

function ThemeCard({ theme, onUpdate, onDelete, portfolioPositions, watchlistItems }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(theme)
  const [newEvent, setNewEvent] = useState('')
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSave = () => { onUpdate(form); setEditing(false) }
  const addEvent = () => {
    if (!newEvent.trim()) return
    const ev = { date: new Date().toISOString().split('T')[0], text: newEvent }
    set('events', [...(form.events || []), ev]); setNewEvent('')
  }

  const sc = STATUS_CONFIG[theme.status] || STATUS_CONFIG['Surveillance']
  const linked = portfolioPositions.filter(p => p.theme === theme.name)
  const watchLinked = watchlistItems.filter(w => w.theme === theme.name)

  return (
    <div className={`bg-slate-800 rounded-xl border p-5 ${sc.bg}`}>
      {editing ? (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs text-slate-400 block mb-1">Nom</label><input value={form.name} onChange={e => set('name', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
            <div><label className="text-xs text-slate-400 block mb-1">Icône</label><input value={form.icon} onChange={e => set('icon', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
            <div><label className="text-xs text-slate-400 block mb-1">Statut</label>
              <select value={form.status} onChange={e => set('status', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:border-amber-500">
                <option>Actif</option><option>Surveillance</option><option>Fading</option>
              </select>
            </div>
            <div><label className="text-xs text-slate-400 block mb-1">Conviction (1-5)</label><input type="number" min={1} max={5} value={form.conviction} onChange={e => set('conviction', parseInt(e.target.value))} className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
          </div>
          <div><label className="text-xs text-slate-400 block mb-1">Thèse</label><textarea value={form.thesis} onChange={e => set('thesis', e.target.value)} rows={3} className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1.5 text-white text-sm resize-none focus:outline-none focus:border-amber-500" /></div>
          <div><label className="text-xs text-slate-400 block mb-1">Risque clé</label><input value={form.keyRisk} onChange={e => set('keyRisk', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
          {/* Events */}
          <div><label className="text-xs text-slate-400 block mb-1">Ajouter un événement</label>
            <div className="flex gap-2">
              <input value={newEvent} onChange={e => setNewEvent(e.target.value)} className="flex-1 bg-slate-700 border border-slate-600 rounded px-2 py-1.5 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="Annonce de contrat, rapport..." onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addEvent())} />
              <button type="button" onClick={addEvent} className="px-3 py-1.5 bg-slate-600 hover:bg-slate-500 text-white rounded text-sm transition-colors"><Plus size={14} /></button>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setEditing(false)} className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded text-sm transition-colors">Annuler</button>
            <button onClick={handleSave} className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded text-sm transition-colors">Sauvegarder</button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">{theme.icon}</span>
              <div>
                <h3 className="text-white font-bold">{theme.name}</h3>
                <span className={`text-xs font-semibold ${sc.color}`}>{sc.emoji} {theme.status}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-amber-400 text-sm">{'★'.repeat(theme.conviction)}</span>
              <button onClick={() => { setForm(theme); setEditing(true) }} className="p-1.5 hover:bg-slate-700 rounded text-slate-400 hover:text-amber-400 transition-colors"><Edit2 size={14} /></button>
              <button onClick={() => { if (confirm(`Supprimer le thème "${theme.name}" ?`)) onDelete(theme.id) }} className="p-1.5 hover:bg-slate-700 rounded text-slate-400 hover:text-red-400 transition-colors"><Trash2 size={14} /></button>
            </div>
          </div>
          {theme.thesis && <p className="text-slate-300 text-sm leading-relaxed mb-3">{theme.thesis}</p>}
          {theme.keyRisk && (
            <div className="bg-red-900/20 border border-red-700/30 rounded-lg px-3 py-2 text-xs text-red-300 mb-3">
              <span className="font-semibold">Risque clé:</span> {theme.keyRisk}
            </div>
          )}
          {linked.length > 0 && (
            <div className="mb-3">
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1.5">En Portefeuille</p>
              <div className="flex flex-wrap gap-2">
                {linked.map(p => {
                  const pnlPct = p.pru ? ((p.currentPrice - p.pru) / p.pru) * 100 : 0
                  return <span key={p.id} className="text-xs bg-slate-700 rounded px-2 py-1">{p.ticker} <span className={pnlColor(pnlPct)}>{pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(1)}%</span></span>
                })}
              </div>
            </div>
          )}
          {watchLinked.length > 0 && (
            <div className="mb-3">
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1.5">En Watchlist</p>
              <div className="flex flex-wrap gap-2">
                {watchLinked.map(w => <span key={w.id} className="text-xs bg-slate-700/60 rounded px-2 py-1 text-slate-300">{w.ticker}</span>)}
              </div>
            </div>
          )}
          {(theme.events || []).length > 0 && (
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider mb-1.5">Événements</p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {[...(theme.events || [])].reverse().map((ev, i) => (
                  <div key={i} className="text-xs flex gap-2">
                    <span className="text-slate-500 shrink-0">{ev.date}</span>
                    <span className="text-slate-300">{ev.text}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default function Macro() {
  const { state, dispatch } = useApp()
  const [addThemeOpen, setAddThemeOpen] = useState(false)
  const [newTheme, setNewTheme] = useState({ name: '', icon: '📊', status: 'Actif', thesis: '', keyRisk: '', conviction: 3 })
  const [macroEdit, setMacroEdit] = useState(false)
  const [macroForm, setMacroForm] = useState(state.macro)
  const setMF = (k, v) => setMacroForm(f => ({ ...f, [k]: v }))

  const { themes, macro, portfolio, watchlist } = state

  return (
    <div className="space-y-6">
      {/* Macro Context Panel */}
      <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-bold">Contexte Macro Global</h3>
          {!macroEdit ? (
            <button onClick={() => { setMacroForm(macro); setMacroEdit(true) }} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs transition-colors"><Edit2 size={12} /> Modifier</button>
          ) : (
            <div className="flex gap-2">
              <button onClick={() => { dispatch({ type: 'UPDATE_MACRO', payload: macroForm }); setMacroEdit(false) }} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs transition-colors"><Save size={12} /> Sauvegarder</button>
              <button onClick={() => setMacroEdit(false)} className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs transition-colors">Annuler</button>
            </div>
          )}
        </div>

        {macroEdit ? (
          <div className="space-y-4">
            <div><label className="text-xs text-slate-400 block mb-1">Contexte macro (notes libres)</label>
              <textarea value={macroForm.context} onChange={e => setMF('context', e.target.value)} rows={3} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-amber-500" placeholder="Situation macro actuelle, tensions géopolitiques, positionnement..." />
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[{ key: 'fedRate', label: 'Fed Rate (%)', placeholder: '5.25' }, { key: 'ecbRate', label: 'ECB Rate (%)', placeholder: '4.00' }, { key: 'brentCrude', label: 'Brent ($)', placeholder: '85.00' }, { key: 'eurUsd', label: 'EUR/USD', placeholder: '1.0850' }].map(({ key, label, placeholder }) => (
                <div key={key}><label className="text-xs text-slate-400 block mb-1">{label}</label>
                  <input value={macroForm[key]} onChange={e => setMF(key, e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder={placeholder} />
                </div>
              ))}
            </div>
            <div><label className="text-xs text-slate-400 block mb-1">Risque Géopolitique</label>
              <div className="flex gap-3">
                {['Low', 'Medium', 'High', 'Critical'].map(r => (
                  <label key={r} className={`flex items-center gap-1.5 cursor-pointer px-3 py-1.5 rounded-lg border transition-colors text-sm ${macroForm.geopoliticalRisk === r ? `${GEO_RISK[r]} border-current` : 'border-slate-600 text-slate-400'}`}>
                    <input type="radio" name="geo" value={r} checked={macroForm.geopoliticalRisk === r} onChange={() => setMF('geopoliticalRisk', r)} className="hidden" />
                    {r}
                  </label>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div>
            {macro.context && <p className="text-slate-300 text-sm leading-relaxed mb-4">{macro.context}</p>}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
              {[{ label: 'Fed Rate', value: macro.fedRate ? `${macro.fedRate}%` : '—' }, { label: 'ECB Rate', value: macro.ecbRate ? `${macro.ecbRate}%` : '—' }, { label: 'Brent', value: macro.brentCrude ? `$${macro.brentCrude}` : '—' }, { label: 'EUR/USD', value: macro.eurUsd || '—' }].map(({ label, value }) => (
                <div key={label} className="bg-slate-700/50 rounded-lg p-3 text-center">
                  <p className="text-slate-400 text-xs">{label}</p>
                  <p className="text-white font-bold">{value}</p>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-slate-400 text-sm">Risque géopolitique:</span>
              <span className={`text-sm font-bold px-3 py-1 rounded-full ${GEO_RISK[macro.geopoliticalRisk] || 'text-slate-400'}`}>{macro.geopoliticalRisk || '—'}</span>
              {macro.lastUpdated && <span className="text-slate-500 text-xs ml-auto">Maj: {new Date(macro.lastUpdated).toLocaleDateString('fr-FR')}</span>}
            </div>
          </div>
        )}
      </div>

      {/* Themes */}
      <div className="flex items-center justify-between">
        <h3 className="text-white font-bold text-lg">Thèmes Actifs</h3>
        <button onClick={() => setAddThemeOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg text-sm transition-colors">
          <Plus size={15} /> Nouveau Thème
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {themes.map(t => (
          <ThemeCard key={t.id} theme={t} onUpdate={updates => dispatch({ type: 'UPDATE_THEME', payload: updates })} onDelete={id => dispatch({ type: 'DELETE_THEME', payload: id })} portfolioPositions={portfolio} watchlistItems={watchlist} />
        ))}
      </div>

      {addThemeOpen && (
        <Modal title="Nouveau Thème" onClose={() => setAddThemeOpen(false)}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs text-slate-400 block mb-1">Nom</label><input value={newTheme.name} onChange={e => setNewTheme(f => ({ ...f, name: e.target.value }))} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
              <div><label className="text-xs text-slate-400 block mb-1">Icône (emoji)</label><input value={newTheme.icon} onChange={e => setNewTheme(f => ({ ...f, icon: e.target.value }))} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
            </div>
            <div><label className="text-xs text-slate-400 block mb-1">Thèse</label><textarea value={newTheme.thesis} onChange={e => setNewTheme(f => ({ ...f, thesis: e.target.value }))} rows={3} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-amber-500" /></div>
            <div><label className="text-xs text-slate-400 block mb-1">Risque clé</label><input value={newTheme.keyRisk} onChange={e => setNewTheme(f => ({ ...f, keyRisk: e.target.value }))} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
            <div className="flex justify-end gap-2 pt-2 border-t border-slate-700">
              <button onClick={() => setAddThemeOpen(false)} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm">Annuler</button>
              <button onClick={() => { if (!newTheme.name) return; dispatch({ type: 'ADD_THEME', payload: newTheme }); setAddThemeOpen(false) }} className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg text-sm">Créer</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  )
}
