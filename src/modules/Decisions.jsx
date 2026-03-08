import React, { useState, useMemo } from 'react'
import { Plus, Edit2, Trash2, Download, TrendingUp, AlertTriangle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { useApp } from '../context/AppContext'
import { fmt, fmtEur, exportCSV } from '../utils/helpers'
import Modal from '../components/Modal'

const ACTIONS = ['Achat', 'Vente', 'Renforcement', 'Allégement', 'Hold conscient']
const EMOTIONS = ['Conviction', 'FOMO', 'Peur', 'Calme', 'Urgence']
const SOURCES = ['Analyse propre', 'Recommandation', 'Actualité macro', 'Les trois']
const THESIS_STATUS = ['Intact', 'En évolution', 'Brisée']
const OUTCOMES = ['En cours', 'Bon call', 'Erreur', 'Trop tôt', 'Trop tard']

const emptyDecision = { date: new Date().toISOString().split('T')[0], ticker: '', action: 'Achat', price: '', quantity: '', total: '', rationale: '', thesisStatus: 'Intact', emotion: 'Conviction', source: 'Analyse propre', outcome: 'En cours', learningNote: '' }

function DecisionForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState({ ...emptyDecision, ...initial })
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const computedTotal = form.price && form.quantity ? parseFloat(form.price) * parseFloat(form.quantity) : ''
  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.ticker || !form.rationale) { alert('Ticker et justification obligatoires'); return }
    onSave({ ...form, price: parseFloat(form.price) || 0, quantity: parseFloat(form.quantity) || 0, total: parseFloat(form.total) || computedTotal || 0 })
    onClose()
  }
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div><label className="text-xs text-slate-400 block mb-1">Date</label><input type="date" value={form.date} onChange={e => set('date', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
        <div><label className="text-xs text-slate-400 block mb-1">Ticker *</label><input value={form.ticker} onChange={e => set('ticker', e.target.value.toUpperCase())} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm uppercase focus:outline-none focus:border-amber-500" placeholder="AAPL" required /></div>
        <div><label className="text-xs text-slate-400 block mb-1">Action</label>
          <select value={form.action} onChange={e => set('action', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">{ACTIONS.map(a => <option key={a}>{a}</option>)}</select>
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Émotion</label>
          <select value={form.emotion} onChange={e => set('emotion', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">{EMOTIONS.map(e => <option key={e}>{e}</option>)}</select>
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Prix (€)</label><input type="number" step="0.001" value={form.price} onChange={e => set('price', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
        <div><label className="text-xs text-slate-400 block mb-1">Quantité</label><input type="number" step="0.001" value={form.quantity} onChange={e => set('quantity', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" /></div>
        <div><label className="text-xs text-slate-400 block mb-1">Montant Total (€)</label>
          <input type="number" value={form.total || computedTotal} onChange={e => set('total', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="Auto-calculé" />
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Statut Thèse</label>
          <select value={form.thesisStatus} onChange={e => set('thesisStatus', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">{THESIS_STATUS.map(s => <option key={s}>{s}</option>)}</select>
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Source</label>
          <select value={form.source} onChange={e => set('source', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">{SOURCES.map(s => <option key={s}>{s}</option>)}</select>
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Résultat</label>
          <select value={form.outcome} onChange={e => set('outcome', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">{OUTCOMES.map(o => <option key={o}>{o}</option>)}</select>
        </div>
      </div>
      <div><label className="text-xs text-slate-400 block mb-1">Justification * (obligatoire)</label>
        <textarea value={form.rationale} onChange={e => set('rationale', e.target.value)} rows={3} required className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-amber-500" placeholder="Pourquoi cette décision maintenant ? Qu'est-ce qui a changé ?" />
      </div>
      <div><label className="text-xs text-slate-400 block mb-1">Leçon tirée</label>
        <textarea value={form.learningNote} onChange={e => set('learningNote', e.target.value)} rows={2} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-amber-500" placeholder="(À remplir après coup) Qu'est-ce que j'ai appris ?" />
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-700">
        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm">Annuler</button>
        <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg text-sm">Sauvegarder</button>
      </div>
    </form>
  )
}

export default function Decisions() {
  const { state, dispatch } = useApp()
  const [addOpen, setAddOpen] = useState(false)
  const [editDec, setEditDec] = useState(null)
  const [sortField, setSortField] = useState('date')
  const [sortDir, setSortDir] = useState('desc')
  const [filterTicker, setFilterTicker] = useState('')
  const [filterAction, setFilterAction] = useState('Tous')

  const decisions = state.decisions

  const filtered = useMemo(() => {
    let rows = [...decisions]
    if (filterTicker) rows = rows.filter(d => d.ticker.includes(filterTicker.toUpperCase()))
    if (filterAction !== 'Tous') rows = rows.filter(d => d.action === filterAction)
    rows.sort((a, b) => {
      let va = a[sortField], vb = b[sortField]
      if (typeof va === 'string') return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
      return sortDir === 'asc' ? (va || 0) - (vb || 0) : (vb || 0) - (va || 0)
    })
    return rows
  }, [decisions, filterTicker, filterAction, sortField, sortDir])

  // Pattern analysis
  const patterns = useMemo(() => {
    const total = decisions.length
    if (!total) return null
    const fomoCount = decisions.filter(d => d.emotion === 'FOMO').length
    const extReco = decisions.filter(d => d.source === 'Recommandation').length
    const errors = decisions.filter(d => d.outcome === 'Erreur').length
    const wins = decisions.filter(d => d.outcome === 'Bon call').length
    const tooEarly = decisions.filter(d => d.outcome === 'Trop tôt').length

    // Monthly count
    const monthly = decisions.reduce((acc, d) => {
      const month = d.date ? d.date.substring(0, 7) : 'Unknown'
      acc[month] = (acc[month] || 0) + 1
      return acc
    }, {})
    const monthlyData = Object.entries(monthly).sort().slice(-12).map(([month, count]) => ({ month: month.replace('-', '/'), count }))

    return { fomoCount, extReco, errors, wins, tooEarly, total, monthlyData }
  }, [decisions])

  const emotionColor = { Conviction: 'text-emerald-400', FOMO: 'text-red-400', Peur: 'text-orange-400', Calme: 'text-blue-400', Urgence: 'text-amber-400' }
  const outcomeColor = { 'Bon call': 'text-emerald-400', 'Erreur': 'text-red-400', 'Trop tôt': 'text-orange-400', 'En cours': 'text-slate-400', 'Trop tard': 'text-amber-400' }
  const actionColor = { 'Achat': 'text-emerald-400 bg-emerald-900/30', 'Vente': 'text-red-400 bg-red-900/30', 'Renforcement': 'text-blue-400 bg-blue-900/30', 'Allégement': 'text-orange-400 bg-orange-900/30', 'Hold conscient': 'text-slate-300 bg-slate-700' }

  return (
    <div className="space-y-6">
      {/* Actions row */}
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => setAddOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg text-sm transition-colors">
          <Plus size={15} /> Nouvelle Décision
        </button>
        <button onClick={() => exportCSV(filtered.map(d => ({ Date: d.date, Ticker: d.ticker, Action: d.action, Prix: d.price, Qté: d.quantity, Total: d.total, Émotion: d.emotion, Thèse: d.thesisStatus, Source: d.source, Résultat: d.outcome, Justification: d.rationale, Leçon: d.learningNote })), 'decisions.csv')} className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors">
          <Download size={14} /> CSV
        </button>
        <input value={filterTicker} onChange={e => setFilterTicker(e.target.value)} className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500" placeholder="Filtrer par ticker..." />
        <select value={filterAction} onChange={e => setFilterAction(e.target.value)} className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500">
          <option>Tous</option>{ACTIONS.map(a => <option key={a}>{a}</option>)}
        </select>
      </div>

      {/* Pattern analysis */}
      {patterns && (
        <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2"><TrendingUp size={16} className="text-amber-400" /> Analyse des Patterns</h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-5">
            {[
              { label: 'Total Décisions', value: patterns.total, color: 'text-white' },
              { label: 'Entrées FOMO', value: patterns.fomoCount, color: patterns.fomoCount > 3 ? 'text-red-400' : 'text-slate-300' },
              { label: 'Recommandations ext.', value: patterns.extReco, color: 'text-slate-300' },
              { label: 'Bons calls', value: patterns.wins, color: 'text-emerald-400' },
              { label: 'Erreurs reconnues', value: patterns.errors, color: 'text-red-400' },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-slate-700/50 rounded-lg p-3 text-center">
                <p className={`text-2xl font-black ${color}`}>{value}</p>
                <p className="text-slate-400 text-xs mt-1">{label}</p>
              </div>
            ))}
          </div>
          {patterns.fomoCount > 2 && (
            <div className="bg-red-900/20 border border-red-700/30 rounded-lg p-3 mb-4 flex items-start gap-2">
              <AlertTriangle size={16} className="text-red-400 shrink-0 mt-0.5" />
              <p className="text-red-300 text-sm">{patterns.fomoCount} décisions FOMO détectées. Ces entrées précipitées nuisent généralement à la performance. Activez le vérificateur de biais avant chaque trade.</p>
            </div>
          )}
          {patterns.monthlyData.length > 1 && (
            <div>
              <p className="text-slate-400 text-xs mb-2 uppercase tracking-wider">Fréquence mensuelle des décisions</p>
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={patterns.monthlyData}>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
                  <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {/* Decision table */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-900/50">
              <tr>{['Date', 'Ticker', 'Action', 'Prix', 'Total', 'Thèse', 'Émotion', 'Source', 'Résultat', ''].map(h => (
                <th key={h} className="text-left px-3 py-3 text-xs text-slate-400 font-semibold uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}</tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {filtered.length === 0 ? (
                <tr><td colSpan={10} className="text-center py-10 text-slate-500">Aucune décision enregistrée. <button onClick={() => setAddOpen(true)} className="text-amber-400 hover:text-amber-300 underline">Ajouter</button></td></tr>
              ) : filtered.map(d => (
                <tr key={d.id} className="hover:bg-slate-700/30 transition-colors group">
                  <td className="px-3 py-3 text-xs text-slate-400">{d.date}</td>
                  <td className="px-3 py-3 text-sm font-bold text-white">{d.ticker}</td>
                  <td className="px-3 py-3"><span className={`text-xs font-semibold px-2 py-0.5 rounded ${actionColor[d.action] || 'text-slate-400 bg-slate-700'}`}>{d.action}</span></td>
                  <td className="px-3 py-3 text-sm text-slate-200">{d.price ? `${fmt(d.price)}€` : '—'}</td>
                  <td className="px-3 py-3 text-sm text-white">{d.total ? fmtEur(d.total) : '—'}</td>
                  <td className="px-3 py-3"><span className={`text-xs ${d.thesisStatus === 'Intact' ? 'text-emerald-400' : d.thesisStatus === 'Brisée' ? 'text-red-400' : 'text-yellow-400'}`}>{d.thesisStatus}</span></td>
                  <td className={`px-3 py-3 text-xs font-semibold ${emotionColor[d.emotion] || 'text-slate-400'}`}>{d.emotion}</td>
                  <td className="px-3 py-3 text-xs text-slate-400 max-w-[100px] truncate">{d.source}</td>
                  <td className={`px-3 py-3 text-xs font-semibold ${outcomeColor[d.outcome] || 'text-slate-400'}`}>{d.outcome}</td>
                  <td className="px-3 py-3">
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setEditDec(d)} className="p-1.5 hover:bg-slate-600 rounded text-slate-400 hover:text-amber-400"><Edit2 size={12} /></button>
                      <button onClick={() => { if (confirm('Supprimer ?')) dispatch({ type: 'DELETE_DECISION', payload: d.id }) }} className="p-1.5 hover:bg-slate-600 rounded text-slate-400 hover:text-red-400"><Trash2 size={12} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {addOpen && <Modal title="Nouvelle Décision" onClose={() => setAddOpen(false)} wide><DecisionForm initial={emptyDecision} onSave={p => dispatch({ type: 'ADD_DECISION', payload: p })} onClose={() => setAddOpen(false)} /></Modal>}
      {editDec && <Modal title={`Modifier — ${editDec.ticker}`} onClose={() => setEditDec(null)} wide><DecisionForm initial={editDec} onSave={p => dispatch({ type: 'UPDATE_DECISION', payload: { ...editDec, ...p } })} onClose={() => setEditDec(null)} /></Modal>}
    </div>
  )
}
