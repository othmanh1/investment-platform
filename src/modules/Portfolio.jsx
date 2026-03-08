import React, { useState, useMemo } from 'react'
import { Plus, Edit2, Trash2, ChevronUp, ChevronDown, Star, AlertTriangle, ChevronRight, Download, X, Check } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { fmt, fmtEur, fmtPct, pnlColor, THEMES_LIST, ACCOUNT_TYPES, exportCSV } from '../utils/helpers'
import Modal from '../components/Modal'

const emptyPosition = {
  ticker: '', name: '', theme: 'Autre', account: 'CTO', shares: '', pru: '', currentPrice: '',
  conviction: 3, notes: '', thesis: '', catalysts: [], killThesis: '', horizon: 'Long',
}

function Stars({ value, onChange }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map(i => (
        <button key={i} onClick={() => onChange && onChange(i)} className={`transition-colors ${i <= value ? 'text-amber-400' : 'text-slate-600'} ${onChange ? 'hover:text-amber-300' : ''}`}>
          <Star size={14} fill={i <= value ? 'currentColor' : 'none'} />
        </button>
      ))}
    </div>
  )
}

function PositionForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState({ ...emptyPosition, ...initial })
  const [catalystText, setCatalystText] = useState('')
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.ticker || !form.shares || !form.pru) { alert('Ticker, quantité et PRU sont obligatoires'); return }
    onSave({ ...form, shares: parseFloat(form.shares), pru: parseFloat(form.pru), currentPrice: parseFloat(form.currentPrice) || parseFloat(form.pru), lastUpdated: new Date().toISOString() })
    onClose()
  }

  const addCatalyst = () => {
    if (catalystText.trim()) { set('catalysts', [...(form.catalysts || []), { text: catalystText, date: '' }]); setCatalystText('') }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div><label className="text-xs text-slate-400 block mb-1">Ticker *</label>
          <input value={form.ticker} onChange={e => set('ticker', e.target.value.toUpperCase())} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500 uppercase" placeholder="AAPL" required />
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Nom</label>
          <input value={form.name} onChange={e => set('name', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="Apple Inc." />
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Compte *</label>
          <select value={form.account} onChange={e => set('account', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">
            {ACCOUNT_TYPES.map(a => <option key={a}>{a}</option>)}
          </select>
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Thème</label>
          <select value={form.theme} onChange={e => set('theme', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500">
            {THEMES_LIST.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Quantité *</label>
          <input type="number" step="0.001" value={form.shares} onChange={e => set('shares', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="100" required />
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">PRU (€) *</label>
          <input type="number" step="0.001" value={form.pru} onChange={e => set('pru', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="150.00" required />
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Prix Actuel (€)</label>
          <input type="number" step="0.001" value={form.currentPrice} onChange={e => set('currentPrice', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="Laisser vide = PRU" />
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Conviction</label>
          <div className="pt-1"><Stars value={form.conviction} onChange={v => set('conviction', v)} /></div>
        </div>
      </div>

      <div><label className="text-xs text-slate-400 block mb-1">Thèse d'investissement</label>
        <textarea value={form.thesis} onChange={e => set('thesis', e.target.value)} rows={2} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-amber-500" placeholder="Pourquoi cette action..." />
      </div>
      <div><label className="text-xs text-slate-400 block mb-1">Ce qui tuerait la thèse</label>
        <input value={form.killThesis} onChange={e => set('killThesis', e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="Ex: perte d'un contrat majeur, changement réglementaire..." />
      </div>
      <div><label className="text-xs text-slate-400 block mb-1">Notes</label>
        <textarea value={form.notes} onChange={e => set('notes', e.target.value)} rows={2} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm resize-none focus:outline-none focus:border-amber-500" />
      </div>
      <div><label className="text-xs text-slate-400 block mb-1">Catalyseurs</label>
        <div className="flex gap-2 mb-2">
          <input value={catalystText} onChange={e => setCatalystText(e.target.value)} className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="Résultats T3 2025..." onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCatalyst())} />
          <button type="button" onClick={addCatalyst} className="px-3 py-2 bg-slate-600 hover:bg-slate-500 text-white rounded-lg text-sm transition-colors"><Plus size={14} /></button>
        </div>
        {(form.catalysts || []).map((c, i) => (
          <div key={i} className="flex items-center justify-between bg-slate-700/50 rounded px-2 py-1 text-xs text-slate-300 mb-1">
            <span>{c.text}</span>
            <button type="button" onClick={() => set('catalysts', form.catalysts.filter((_, j) => j !== i))} className="text-red-400 hover:text-red-300"><X size={12} /></button>
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-2 pt-2 border-t border-slate-700">
        <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors">Annuler</button>
        <button type="submit" className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg text-sm transition-colors">Sauvegarder</button>
      </div>
    </form>
  )
}

function PRUCalculator({ position, onClose }) {
  const [addShares, setAddShares] = useState('')
  const [addPrice, setAddPrice] = useState('')
  const result = useMemo(() => {
    const s = parseFloat(addShares) || 0; const p = parseFloat(addPrice) || 0
    if (!s || !p) return null
    const totalShares = position.shares + s
    const totalCost = position.shares * position.pru + s * p
    return { shares: totalShares, newPru: totalCost / totalShares, totalCost }
  }, [addShares, addPrice, position])

  return (
    <div className="space-y-4">
      <div className="bg-slate-700/40 rounded-lg p-3 text-sm">
        <p className="text-slate-400">Position actuelle : <span className="text-white font-semibold">{position.shares} actions @ {fmt(position.pru)}€</span></p>
        <p className="text-slate-400 mt-1">Valeur : <span className="text-white">{fmtEur(position.shares * position.pru)}</span></p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div><label className="text-xs text-slate-400 block mb-1">Actions à acheter</label>
          <input type="number" value={addShares} onChange={e => setAddShares(e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="50" />
        </div>
        <div><label className="text-xs text-slate-400 block mb-1">Prix d'achat (€)</label>
          <input type="number" step="0.001" value={addPrice} onChange={e => setAddPrice(e.target.value)} className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-amber-500" placeholder="120.00" />
        </div>
      </div>
      {result && (
        <div className="bg-amber-900/20 border border-amber-700/50 rounded-lg p-3 space-y-1 text-sm">
          <p className="text-amber-400 font-semibold">Résultat du renforcement :</p>
          <p className="text-white">Nouveau total : <strong>{result.shares} actions</strong></p>
          <p className="text-white">Nouveau PRU : <strong>{fmt(result.newPru)}€</strong> <span className="text-slate-400">(actuel: {fmt(position.pru)}€)</span></p>
          <p className="text-white">Coût total : <strong>{fmtEur(result.totalCost)}</strong></p>
        </div>
      )}
      <div className="flex justify-end"><button onClick={onClose} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors">Fermer</button></div>
    </div>
  )
}

function PositionDetail({ position, onClose, setActiveModule }) {
  const { state } = useApp()
  const analyses = state.analyses.filter(a => a.ticker === position.ticker)
  const decisions = state.decisions.filter(d => d.ticker === position.ticker)
  const pnlPct = position.pru ? ((position.currentPrice - position.pru) / position.pru) * 100 : 0
  return (
    <div className="space-y-4 text-sm">
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-700/50 rounded-lg p-3 text-center">
          <p className="text-slate-400 text-xs">Valeur</p>
          <p className="text-white font-bold">{fmtEur(position.shares * position.currentPrice)}</p>
        </div>
        <div className="bg-slate-700/50 rounded-lg p-3 text-center">
          <p className="text-slate-400 text-xs">P&L</p>
          <p className={`font-bold ${pnlColor(pnlPct)}`}>{fmtPct(pnlPct)}</p>
        </div>
        <div className="bg-slate-700/50 rounded-lg p-3 text-center">
          <p className="text-slate-400 text-xs">Conviction</p>
          <Stars value={position.conviction} />
        </div>
      </div>
      {position.thesis && <div><p className="text-slate-400 text-xs mb-1 font-semibold uppercase">Thèse</p><p className="text-slate-200 leading-relaxed">{position.thesis}</p></div>}
      {position.killThesis && <div className="bg-red-900/20 border border-red-700/30 rounded-lg p-3"><p className="text-red-400 font-semibold text-xs mb-1">⚠ Ce qui tuerait la thèse</p><p className="text-slate-200">{position.killThesis}</p></div>}
      {(position.catalysts || []).length > 0 && <div><p className="text-slate-400 text-xs mb-1 font-semibold uppercase">Catalyseurs</p>{position.catalysts.map((c, i) => <div key={i} className="text-slate-200 bg-slate-700/40 rounded px-2 py-1 mb-1">{c.text}</div>)}</div>}
      {analyses.length > 0 && <div><p className="text-slate-400 text-xs mb-1 font-semibold uppercase">Analyses Fondamentales ({analyses.length})</p>{analyses.slice(0,3).map(a => <div key={a.id} className="bg-slate-700/40 rounded-lg p-2 mb-1"><span className="text-slate-400 text-xs">{new Date(a.date).toLocaleDateString('fr-FR')}</span> — Score: <span className="text-amber-400 font-bold">{a.fundamentalScore}/20</span> — CANSLIM: <span className="text-amber-400">{a.canslimScore}/7</span></div>)}</div>}
      {decisions.length > 0 && <div><p className="text-slate-400 text-xs mb-1 font-semibold uppercase">Décisions ({decisions.length})</p>{decisions.slice(0,5).map(d => <div key={d.id} className="flex items-center justify-between bg-slate-700/40 rounded px-2 py-1 mb-1 text-xs"><span className="text-slate-400">{d.date}</span><span className="text-white font-semibold">{d.action}</span><span className="text-slate-300">{fmtEur(d.total)}</span><span className={d.emotion === 'Conviction' ? 'text-emerald-400' : d.emotion === 'FOMO' ? 'text-red-400' : 'text-slate-400'}>{d.emotion}</span></div>)}</div>}
      <div className="flex justify-end"><button onClick={onClose} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors">Fermer</button></div>
    </div>
  )
}

export default function Portfolio({ setActiveModule }) {
  const { state, dispatch, totalValue } = useApp()
  const [addOpen, setAddOpen] = useState(false)
  const [editPos, setEditPos] = useState(null)
  const [detailPos, setDetailPos] = useState(null)
  const [pruCalcPos, setPruCalcPos] = useState(null)
  const [sortField, setSortField] = useState('ticker')
  const [sortDir, setSortDir] = useState('asc')
  const [filterAccount, setFilterAccount] = useState('Tous')
  const [filterTheme, setFilterTheme] = useState('Tous')
  const [inlineEdit, setInlineEdit] = useState({})
  const [inlineVal, setInlineVal] = useState({})

  const portfolio = state.portfolio

  const handleSort = (field) => { if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc'); else { setSortField(field); setSortDir('asc') } }

  const filtered = useMemo(() => {
    let rows = [...portfolio]
    if (filterAccount !== 'Tous') rows = rows.filter(p => p.account === filterAccount)
    if (filterTheme !== 'Tous') rows = rows.filter(p => p.theme === filterTheme)
    rows.sort((a, b) => {
      let va, vb
      if (sortField === 'pnlPct') { va = a.pru ? ((a.currentPrice - a.pru) / a.pru) * 100 : 0; vb = b.pru ? ((b.currentPrice - b.pru) / b.pru) * 100 : 0 }
      else if (sortField === 'value') { va = a.shares * a.currentPrice || 0; vb = b.shares * b.currentPrice || 0 }
      else if (sortField === 'weight') { va = totalValue > 0 ? (a.shares * a.currentPrice / totalValue) : 0; vb = totalValue > 0 ? (b.shares * b.currentPrice / totalValue) : 0 }
      else { va = a[sortField]; vb = b[sortField] }
      if (typeof va === 'string') return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va)
      return sortDir === 'asc' ? (va || 0) - (vb || 0) : (vb || 0) - (va || 0)
    })
    return rows
  }, [portfolio, filterAccount, filterTheme, sortField, sortDir, totalValue])

  const SortHeader = ({ field, label }) => (
    <th className="text-left px-3 py-3 text-xs text-slate-400 font-semibold uppercase tracking-wider cursor-pointer hover:text-white select-none" onClick={() => handleSort(field)}>
      <div className="flex items-center gap-1">{label}{sortField === field && (sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />)}</div>
    </th>
  )

  const startInlineEdit = (id, field, val) => { setInlineEdit({ id, field }); setInlineVal(v => ({ ...v, [`${id}_${field}`]: val })) }
  const commitInlineEdit = (id, field) => {
    const val = inlineVal[`${id}_${field}`]
    const parsed = parseFloat(val)
    if (!isNaN(parsed)) dispatch({ type: 'UPDATE_POSITION', payload: { id, [field]: parsed, lastUpdated: new Date().toISOString() } })
    setInlineEdit({})
  }

  const handleExportCSV = () => {
    exportCSV(filtered.map(p => ({
      Ticker: p.ticker, Nom: p.name, Thème: p.theme, Compte: p.account,
      Quantité: p.shares, PRU: p.pru, 'Prix Actuel': p.currentPrice,
      'Valeur (€)': fmt(p.shares * p.currentPrice, 0),
      'P&L (€)': fmt((p.currentPrice - p.pru) * p.shares, 0),
      'P&L (%)': fmt(p.pru ? ((p.currentPrice - p.pru) / p.pru) * 100 : 0, 2),
      Conviction: p.conviction,
    })), 'portefeuille.csv')
  }

  const uniqueThemes = [...new Set(portfolio.map(p => p.theme).filter(Boolean))]

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center gap-3">
        <button onClick={() => setAddOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold rounded-lg text-sm transition-colors">
          <Plus size={15} /> Ajouter Position
        </button>
        <button onClick={handleExportCSV} className="flex items-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm transition-colors">
          <Download size={14} /> CSV
        </button>
        <div className="flex items-center gap-2 ml-auto">
          <select value={filterAccount} onChange={e => setFilterAccount(e.target.value)} className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500">
            <option>Tous</option><option>PEA</option><option>CTO</option>
          </select>
          <select value={filterTheme} onChange={e => setFilterTheme(e.target.value)} className="bg-slate-700 border border-slate-600 text-white text-sm rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500">
            <option>Tous</option>{uniqueThemes.map(t => <option key={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-900/50">
              <tr>
                <SortHeader field="ticker" label="Ticker" />
                <SortHeader field="account" label="Compte" />
                <SortHeader field="theme" label="Thème" />
                <SortHeader field="shares" label="Qté" />
                <SortHeader field="pru" label="PRU" />
                <SortHeader field="currentPrice" label="Prix" />
                <SortHeader field="value" label="Valeur" />
                <SortHeader field="pnlPct" label="P&L %" />
                <SortHeader field="weight" label="Poids" />
                <SortHeader field="conviction" label="Conv." />
                <th className="px-3 py-3 text-xs text-slate-400 font-semibold uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/50">
              {filtered.length === 0 ? (
                <tr><td colSpan={11} className="text-center py-12 text-slate-500">Aucune position. <button onClick={() => setAddOpen(true)} className="text-amber-400 hover:text-amber-300 underline">Ajouter une position</button></td></tr>
              ) : filtered.map(p => {
                const pnlPct = p.pru ? ((p.currentPrice - p.pru) / p.pru) * 100 : 0
                const pnlEur = (p.currentPrice - p.pru) * p.shares
                const weight = totalValue > 0 ? (p.shares * p.currentPrice / totalValue) * 100 : 0
                const alert = weight > 15 || (p.conviction < 3 && weight > 5)
                return (
                  <tr key={p.id} className={`hover:bg-slate-700/30 transition-colors ${Math.abs(pnlPct) < 2 ? 'bg-yellow-900/5' : ''}`}>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        {alert && <AlertTriangle size={12} className="text-amber-400 shrink-0" />}
                        <div>
                          <button onClick={() => setDetailPos(p)} className="text-white font-bold text-sm hover:text-amber-400 transition-colors">{p.ticker}</button>
                          {p.name && <p className="text-slate-400 text-xs truncate max-w-[100px]">{p.name}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded ${p.account === 'PEA' ? 'bg-blue-900/40 text-blue-400' : 'bg-amber-900/30 text-amber-400'}`}>{p.account}</span>
                    </td>
                    <td className="px-3 py-3 text-xs text-slate-300 max-w-[100px] truncate">{p.theme}</td>
                    <td className="px-3 py-3 text-sm text-slate-200">{fmt(p.shares, p.shares % 1 ? 3 : 0)}</td>
                    <td className="px-3 py-3 text-sm text-slate-200">{fmt(p.pru)}€</td>
                    <td className="px-3 py-3">
                      {inlineEdit.id === p.id && inlineEdit.field === 'currentPrice' ? (
                        <input autoFocus type="number" step="0.001" value={inlineVal[`${p.id}_currentPrice`] || ''} onChange={e => setInlineVal(v => ({ ...v, [`${p.id}_currentPrice`]: e.target.value }))}
                          onBlur={() => commitInlineEdit(p.id, 'currentPrice')} onKeyDown={e => { if (e.key === 'Enter') commitInlineEdit(p.id, 'currentPrice'); if (e.key === 'Escape') setInlineEdit({}) }}
                          className="w-20 bg-slate-600 border border-amber-500 rounded px-2 py-1 text-white text-sm focus:outline-none" />
                      ) : (
                        <button onClick={() => startInlineEdit(p.id, 'currentPrice', p.currentPrice)} className="text-sm text-white hover:text-amber-400 transition-colors flex items-center gap-1">
                          {fmt(p.currentPrice)}€ <Edit2 size={11} className="text-slate-500" />
                        </button>
                      )}
                    </td>
                    <td className="px-3 py-3 text-sm text-white font-semibold">{fmtEur(p.shares * p.currentPrice)}</td>
                    <td className={`px-3 py-3 text-sm font-bold ${pnlColor(pnlPct)}`}>
                      <div>{fmtPct(pnlPct)}</div>
                      <div className="text-xs font-normal">{pnlEur >= 0 ? '+' : ''}{fmtEur(pnlEur)}</div>
                    </td>
                    <td className="px-3 py-3 text-sm text-slate-300">{fmt(weight, 1)}%</td>
                    <td className="px-3 py-3"><Stars value={p.conviction} /></td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => setEditPos(p)} className="p-1.5 hover:bg-slate-600 rounded transition-colors text-slate-400 hover:text-amber-400" title="Modifier"><Edit2 size={13} /></button>
                        <button onClick={() => setPruCalcPos(p)} className="p-1.5 hover:bg-slate-600 rounded transition-colors text-slate-400 hover:text-blue-400" title="Calc. PRU"><ChevronRight size={13} /></button>
                        <button onClick={() => { if (confirm(`Supprimer ${p.ticker} ?`)) dispatch({ type: 'DELETE_POSITION', payload: p.id }) }} className="p-1.5 hover:bg-slate-600 rounded transition-colors text-slate-400 hover:text-red-400" title="Supprimer"><Trash2 size={13} /></button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary row */}
      {filtered.length > 0 && (
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700 flex flex-wrap gap-6 text-sm">
          <div><span className="text-slate-400">Positions affichées:</span> <span className="text-white font-semibold">{filtered.length}</span></div>
          <div><span className="text-slate-400">Valeur totale:</span> <span className="text-white font-semibold">{fmtEur(filtered.reduce((s, p) => s + p.shares * p.currentPrice, 0))}</span></div>
          <div><span className="text-slate-400">P&L total:</span> <span className={`font-semibold ${pnlColor(filtered.reduce((s, p) => s + (p.currentPrice - p.pru) * p.shares, 0))}`}>{fmtEur(filtered.reduce((s, p) => s + (p.currentPrice - p.pru) * p.shares, 0))}</span></div>
        </div>
      )}

      {/* Modals */}
      {addOpen && (
        <Modal title="Ajouter une Position" onClose={() => setAddOpen(false)} wide>
          <PositionForm initial={emptyPosition} onSave={payload => dispatch({ type: 'ADD_POSITION', payload })} onClose={() => setAddOpen(false)} />
        </Modal>
      )}
      {editPos && (
        <Modal title={`Modifier ${editPos.ticker}`} onClose={() => setEditPos(null)} wide>
          <PositionForm initial={editPos} onSave={payload => dispatch({ type: 'UPDATE_POSITION', payload })} onClose={() => setEditPos(null)} />
        </Modal>
      )}
      {detailPos && (
        <Modal title={`${detailPos.ticker} — ${detailPos.name || ''}`} onClose={() => setDetailPos(null)} wide>
          <PositionDetail position={detailPos} onClose={() => setDetailPos(null)} setActiveModule={setActiveModule} />
        </Modal>
      )}
      {pruCalcPos && (
        <Modal title={`Calculateur PRU — ${pruCalcPos.ticker}`} onClose={() => setPruCalcPos(null)}>
          <PRUCalculator position={pruCalcPos} onClose={() => setPruCalcPos(null)} />
        </Modal>
      )}
    </div>
  )
}
